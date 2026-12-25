import json
from pathlib import Path
import sys
import unittest

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from analytics.price_forecast import compute_forecasts


class TestPriceForecast(unittest.TestCase):
    def test_computes_ugx_forecasts(self):
        sample_path = ROOT_DIR / "analytics" / "sample_market_prices.json"
        rows = json.loads(sample_path.read_text(encoding="utf-8"))
        results = compute_forecasts(rows)
        self.assertGreaterEqual(len(results), 4)
        maize = next(r for r in results if r["crop"] == "Maize")
        self.assertEqual(maize["hub"], "Jinja")
        self.assertGreater(maize["next_month_forecast_ugx"], maize["latest_price_ugx"])


if __name__ == "__main__":
    unittest.main()
