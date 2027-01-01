import json
import os
import re
import sys
from datetime import datetime, timezone
from html import unescape
from urllib.request import Request, urlopen

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)
HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
}


def supabase_request(path, method="GET", body=None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    request = Request(
        f"{SUPABASE_URL}/rest/v1/{path}",
        data=data,
        headers={**HEADERS, "Prefer": "return=representation"},
        method=method,
    )
    with urlopen(request, timeout=30) as response:
        raw = response.read().decode("utf-8")
        return json.loads(raw) if raw else None


def fetch_html(url):
    request = Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.7",
        },
    )
    with urlopen(request, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Source page returned HTTP {response.status}")
        return response.read().decode("utf-8", "replace")


def iter_json_ld(html):
    blocks = re.findall(
        r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )
    for block in blocks:
        try:
            yield json.loads(unescape(block).strip())
        except (json.JSONDecodeError, TypeError):
            continue


def currency_to_toman(amount, currency):
    try:
        amount = float(str(amount).replace(",", "").strip())
    except (TypeError, ValueError):
        return None
    currency = str(currency or "").upper().strip()
    if amount <= 0:
        return None
    if currency in ("IRR", "RIAL"):
        amount /= 10
    elif currency not in ("IRT", "TOMAN", "TMN"):
        return None
    if amount < 1000:
        return None
    return int(round(amount))


def collect_torob_offer_prices(node, found):
    """Torob adapter: collect explicit-currency Offer prices from its JSON-LD."""
    if isinstance(node, dict):
        raw_type = node.get("@type", "")
        types = raw_type if isinstance(raw_type, list) else [raw_type]
        if any(t in ("Offer", "AggregateOffer") for t in types):
            currency = node.get("priceCurrency")
            for key in ("lowPrice", "price"):
                value = node.get(key)
                parsed = currency_to_toman(value, currency)
                if parsed:
                    found.append(parsed)
        for value in node.values():
            if isinstance(value, (dict, list)):
                collect_torob_offer_prices(value, found)
    elif isinstance(node, list):
        for value in node:
            collect_torob_offer_prices(value, found)


def get_torob_reference_price_toman(url):
    html = fetch_html(url)
    prices = []
    for node in iter_json_ld(html):
        collect_torob_offer_prices(node, prices)
    if not prices:
        raise RuntimeError(
            "No Torob JSON-LD offer with an explicit supported currency was found; "
            "shop price was not changed."
        )
    return min(prices)


def is_product_node(node):
    raw_type = node.get("@type", "") if isinstance(node, dict) else ""
    types = raw_type if isinstance(raw_type, list) else [raw_type]
    return any(str(t).lower() == "product" for t in types)


def flatten_offers(value):
    if isinstance(value, list):
        for item in value:
            yield from flatten_offers(item)
    elif isinstance(value, dict):
        raw_type = value.get("@type", "")
        types = raw_type if isinstance(raw_type, list) else [raw_type]
        if any(str(t).lower() in ("offer", "aggregateoffer") for t in types):
            yield value


def get_basalam_reference_price_toman(url):
    """Read only the Product/Offer attached to the supplied Basalam product URL.

    This intentionally does not search Basalam or compare other sellers. It fails
    closed when structured product price, currency, or availability is ambiguous.
    """
    if not re.match(r"^https://basalam\.com/[^/]+/product/\d+(?:[/?#]|$)", url):
        raise RuntimeError("Basalam URL is not a recognized product reference URL")

    html = fetch_html(url)
    product_nodes = []

    def walk(node):
        if isinstance(node, dict):
            if is_product_node(node):
                product_nodes.append(node)
            for value in node.values():
                if isinstance(value, (dict, list)):
                    walk(value)
        elif isinstance(node, list):
            for value in node:
                walk(value)

    for node in iter_json_ld(html):
        walk(node)

    product_id = re.search(r"/product/(\d+)", url).group(1)
    matching_products = [
        product for product in product_nodes
        if product_id in str(product.get("url", ""))
        or product_id in str(product.get("@id", ""))
    ]
    if len(matching_products) == 1:
        product_nodes = matching_products
    elif len(product_nodes) == 1:
        pass
    else:
        raise RuntimeError(
            "Basalam page has multiple Product records and none uniquely matches "
            "the reference product ID; refusing to guess."
        )

    prices = []
    for product in product_nodes:
        for offer in flatten_offers(product.get("offers")):
            availability = str(offer.get("availability", "")).lower()
            if not availability or not any(
                state in availability
                for state in ("instock", "limitedavailability")
            ):
                continue
            parsed = currency_to_toman(
                offer.get("price", offer.get("lowPrice")),
                offer.get("priceCurrency"),
            )
            if parsed:
                prices.append(parsed)

    if not prices:
        raise RuntimeError(
            "Basalam did not expose a Product offer with explicit supported currency "
            "and acceptable availability in JSON-LD. No price was changed."
        )
    return min(prices)


def save_error(monitor_id, source, exc):
    message = f"{source}: {str(exc)}"[:1000]
    now = datetime.now(timezone.utc).isoformat()
    try:
        supabase_request(
            f"price_monitors?id=eq.{monitor_id}",
            method="PATCH",
            body={"last_checked_at": now, "last_error": message, "updated_at": now},
        )
    except Exception as log_exc:
        print(f"Could not save {source} error status: {log_exc}", file=sys.stderr)
    print(f"Monitor {monitor_id} ({source}) failed: {message}", file=sys.stderr)


def run_source(monitor, source, url_field, price_field, rpc_name, price_getter):
    """Run one configured source; return False only when an active source fails."""
    url = monitor.get(url_field)
    if not url:
        print(json.dumps({
            "monitor_id": monitor.get("id"),
            "source": source,
            "status": "skipped",
            "reason": f"{url_field} is empty",
        }, ensure_ascii=False))
        return True

    monitor_id = monitor["id"]
    try:
        source_price = price_getter(url)
        result = supabase_request(
            f"rpc/{rpc_name}",
            method="POST",
            body={"p_monitor_id": monitor_id, f"p_{source}_price": source_price},
        )
        print(json.dumps({
            "monitor_id": monitor_id,
            "source": source,
            "reference_price_toman": source_price,
            "previous_reference_price_toman": monitor.get(price_field),
            "result": result,
        }, ensure_ascii=False))
        return True
    except Exception as exc:
        save_error(monitor_id, source, exc)
        return False


def main():
    monitors = supabase_request(
        "price_monitors?select=id,product_id,torob_url,last_torob_price,"
        "basalam_url,last_basalam_price&enabled=eq.true"
    ) or []

    if not monitors:
        print("No enabled price monitors.")
        return

    failures = []
    for monitor in monitors:
        monitor_id = monitor.get("id")
        for source, url_field, price_field, rpc_name, getter in (
            (
                "torob", "torob_url", "last_torob_price",
                "apply_torob_price_update", get_torob_reference_price_toman,
            ),
            (
                "basalam", "basalam_url", "last_basalam_price",
                "apply_basalam_price_update", get_basalam_reference_price_toman,
            ),
        ):
            succeeded = run_source(
                monitor, source, url_field, price_field, rpc_name, getter,
            )
            if not succeeded:
                failures.append(f"monitor {monitor_id}: {source}")

    if failures:
        print(
            "Price monitor finished with source failures: " + ", ".join(failures),
            file=sys.stderr,
        )
        raise SystemExit(1)


if __name__ == "__main__":
    main()
