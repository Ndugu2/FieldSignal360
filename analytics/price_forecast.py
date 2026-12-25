"""
Decoupled FieldSignal 360 Price Forecast Utility (Python 3 stdlib only).

Reads monthly market prices from JSON and outputs a next-month moving-average
forecast and demand signal snapshot without touching the Next.js runtime.

Usage:
    python analytics/price_forecast.py
"""

from collections import defaultdict
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
INPUT_PATH = BASE_DIR / "sample_market_prices.json"
OUTPUT_PATH = BASE_DIR / "forecast_output.json"


def compute_forecasts(rows: list[dict]) -> list[dict]:
    grouped: dict[str, list[dict]] = defaultdict(list)
    for row in rows:
        grouped[row["crop"]].append(row)

    results = []
    for crop, records in sorted(grouped.items()):
        ordered = sorted(records, key=lambda r: r["month"])
        prices = [r["price_ugx"] for r in ordered]
        recent = prices[-3:]
        latest = prices[-1]
        previous = prices[-2] if len(prices) >= 2 else latest
        pct_change = round(((latest - previous) / previous) * 100, 1) if previous else 0.0
        ma_3 = round(sum(recent) / len(recent))
        momentum = round(recent[-1] - recent[0]) / max(len(recent) - 1, 1)
        next_month_est = round(latest + momentum)

        demand = "High" if pct_change >= 3.5 else "Steady" if pct_change >= 0 else "Soft"

        results.append(
            {
                "crop": crop,
                "category": ordered[-1]["category"],
                "hub": ordered[-1]["district"],
                "latest_month": ordered[-1]["month"],
                "latest_price_ugx": latest,
                "moving_avg_3m_ugx": ma_3,
                "next_month_forecast_ugx": next_month_est,
                "mom_change_pct": pct_change,
                "demand_signal": demand,
            }
        )

    return results


def main() -> None:
    rows = json.loads(INPUT_PATH.read_text(encoding="utf-8"))
    forecasts = compute_forecasts(rows)
    OUTPUT_PATH.write_text(json.dumps(forecasts, indent=2), encoding="utf-8")
    print(f"Wrote {len(forecasts)} crop forecasts to {OUTPUT_PATH.name}")
    for item in forecasts:
        print(
            f"  - {item['crop']} ({item['hub']}): UGX {item['latest_price_ugx']:,}/kg "
            f"-> Forecast UGX {item['next_month_forecast_ugx']:,}/kg ({item['demand_signal']})"
        )


if __name__ == "__main__":
    main()
