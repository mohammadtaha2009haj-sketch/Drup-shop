import unittest
from unittest.mock import patch

from scripts import torob_price_monitor as monitor


class PriceParserTests(unittest.TestCase):
    def test_rial_converts_to_toman(self):
        self.assertEqual(monitor.currency_to_toman("79000000", "IRR"), 7900000)

    def test_toman_is_not_divided(self):
        self.assertEqual(monitor.currency_to_toman("7900000", "IRT"), 7900000)

    def test_unknown_currency_is_rejected(self):
        self.assertIsNone(monitor.currency_to_toman("7900000", "USD"))

    def test_zero_or_invalid_price_is_rejected(self):
        self.assertIsNone(monitor.currency_to_toman("0", "IRR"))
        self.assertIsNone(monitor.currency_to_toman("not-a-price", "IRT"))

    def test_torob_uses_lowest_explicit_offer(self):
        found = []
        monitor.collect_torob_offer_prices({
            "@type": "Product",
            "offers": [
                {"@type": "Offer", "price": "8000000", "priceCurrency": "IRT"},
                {"@type": "Offer", "price": "79000000", "priceCurrency": "IRR"},
            ],
        }, found)
        self.assertEqual(min(found), 7900000)

    def test_missing_basalam_reference_is_skipped(self):
        item = {"id": "test-monitor", "basalam_url": None}
        with patch.object(monitor, "get_basalam_reference_price_toman") as getter:
            result = monitor.run_source(
                item, "basalam", "basalam_url", "last_basalam_price",
                "apply_basalam_price_update", getter,
            )
        getter.assert_not_called()
        self.assertTrue(result)

    def test_active_source_failure_is_reported(self):
        item = {"id": "test-monitor", "torob_url": "https://torob.com/p/test"}
        with patch.object(monitor, "get_torob_reference_price_toman",
                          side_effect=RuntimeError("source unavailable")), \
             patch.object(monitor, "save_error") as save_error:
            result = monitor.run_source(
                item, "torob", "torob_url", "last_torob_price",
                "apply_torob_price_update", monitor.get_torob_reference_price_toman,
            )
        self.assertFalse(result)
        save_error.assert_called_once()

if __name__ == "__main__":
    unittest.main()
