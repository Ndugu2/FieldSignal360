import json
from pathlib import Path
import sys
import unittest
from unittest.mock import MagicMock, patch

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "analytics"))
sys.path.insert(0, str(ROOT_DIR / "ai-service"))

from price_forecast import compute_forecasts  # noqa: E402
import mongo_bridge  # noqa: E402


class TestPriceForecast(unittest.TestCase):
    def test_computes_ugx_forecasts(self):
        sample_path = ROOT_DIR / "analytics" / "sample_market_prices.json"
        rows = json.loads(sample_path.read_text(encoding="utf-8"))
        results = compute_forecasts(rows)
        self.assertGreaterEqual(len(results), 4)
        maize = next(r for r in results if r["crop"] == "Maize")
        self.assertEqual(maize["hub"], "Jinja")
        self.assertGreater(maize["next_month_forecast_ugx"], maize["latest_price_ugx"])


class TestMongoBridgeIntegration(unittest.TestCase):
    def test_falls_back_to_local_json_when_mongo_unavailable(self):
        sample_path = ROOT_DIR / "analytics" / "sample_market_prices.json"
        with patch.object(mongo_bridge, "get_mongo_client", return_value=(None, "pymongo-not-installed")):
            rows, source = mongo_bridge.load_market_price_history(sample_path)
        self.assertEqual(source, "local-json-fallback")
        self.assertGreaterEqual(len(rows), 12)
        self.assertIn("month", rows[0])

    def test_uses_mongodb_rs0_when_connected(self):
        sample_path = ROOT_DIR / "analytics" / "sample_market_prices.json"
        fake_rows = [
            {"crop": "Maize", "category": "Cereals and grains", "district": "Jinja", "month": "2026-10", "price_ugx": 1300},
            {"crop": "Maize", "category": "Cereals and grains", "district": "Jinja", "month": "2026-11", "price_ugx": 1400},
            {"crop": "Maize", "category": "Cereals and grains", "district": "Jinja", "month": "2026-12", "price_ugx": 1500},
        ]
        fake_client = MagicMock()
        fake_lab = MagicMock()
        fake_lab.fetch_market_price_history.return_value = fake_rows

        with (
            patch.object(mongo_bridge, "get_mongo_client", return_value=(fake_client, "mongodb-rs0")),
            patch.object(mongo_bridge, "_load_lab_module", return_value=fake_lab),
        ):
            rows, source = mongo_bridge.load_market_price_history(sample_path)

        self.assertEqual(source, "mongodb-rs0")
        self.assertEqual(len(rows), 3)
        forecasts = compute_forecasts(rows)
        self.assertEqual(forecasts[0]["latest_price_ugx"], 1500)
        fake_client.close.assert_called_once()


if __name__ == "__main__":
    unittest.main()
