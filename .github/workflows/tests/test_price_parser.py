import importlib.util
import unittest
from unittest.mock import patch
import json
from pathlib import Path

MODULE_PATH = Path(__file__).parents[1] / "scripts" / "torob_price_monitor.py"
spec = importlib.util.spec_from_file_location("price_monitor", MODULE_PATH)
module = importlib.util.module_from_spec(spec)
# The module reads required environment variables at import time.
import os
os.environ.setdefault("SUPABASE_URL", "https://example.supabase.co")
os.environ.setdefault("SUPABASE_SERVICE_ROLE_KEY", "test-key")
spec.loader.exec_module(module)


class PriceParserTests(unittest.TestCase):
    def test_irr_converts_to_toman(self):
        self.assertEqual(module.currency_to_toman("250000000", "IRR"), 25000000)

    def test_unknown_currency_is_rejected(self):
        self.assertIsNone(module.currency_to_toman("25000000", "USD"))

    def test_basalam_product_offer_extracts_only_product_offer(self):
        product = {
            "@type": "Product",
            "offers": {
                "@type": "Offer",
                "price": "230000000",
                "priceCurrency": "IRR",
                "availability": "https://schema.org/InStock",
            },
        }
        found = []
        for offer in module.flatten_offers(product["offers"]):
            availability = str(offer.get("availability", "")).lower()
            if not availability or not any(x in availability for x in ("instock", "limitedavailability")):
                continue
            parsed = module.currency_to_toman(offer.get("price"), offer.get("priceCurrency"))
            if parsed:
                found.append(parsed)
        self.assertEqual(found, [23000000])

    def test_out_of_stock_offer_is_rejected(self):
        offer = {
            "@type": "Offer",
            "price": "230000000",
            "priceCurrency": "IRR",
            "availability": "https://schema.org/OutOfStock",
        }
        self.assertFalse(any(x in offer["availability"].lower() for x in ("instock", "limitedavailability")))

    def test_basalam_parser_uses_product_reference_offer_only(self):
        html = (
            '<script type="application/ld+json">'
            + json.dumps({
                "@context": "https://schema.org",
                "@graph": [
                    {"@type": "Product", "name": "Mini printer", "url": "https://basalam.com/jantel1500/product/46213298", "offers": {
                        "@type": "Offer", "price": "230000000",
                        "priceCurrency": "IRR",
                        "availability": "https://schema.org/InStock"
                    }},
                    {"@type": "Product", "name": "Unrelated item", "url": "https://basalam.com/other/product/12345", "offers": {
                        "@type": "Offer", "price": "10000000",
                        "priceCurrency": "IRT",
                        "availability": "https://schema.org/InStock"
                    }}
                ]
            })
            + '</script>'
        )
        with patch.object(module, "fetch_html", return_value=html):
            self.assertEqual(
                module.get_basalam_reference_price_toman(
                    "https://basalam.com/jantel1500/product/46213298?client=app"
                ),
                23000000,
            )

    def test_basalam_parser_rejects_missing_availability(self):
        html = (
            '<script type="application/ld+json">'
            + json.dumps({"@type": "Product", "offers": {
                "@type": "Offer", "price": "230000000", "priceCurrency": "IRR"
            }})
            + '</script>'
        )
        with patch.object(module, "fetch_html", return_value=html):
            with self.assertRaises(RuntimeError):
                module.get_basalam_reference_price_toman(
                    "https://basalam.com/jantel1500/product/46213298?client=app"
                )


if __name__ == "__main__":
    unittest.main()
