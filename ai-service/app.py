"""
FieldSignal 360 — Decoupled Python AI Service (stdlib HTTP server).

Integrates with:
  - analytics/price_forecast.py for Eastern Uganda UGX crop forecasts
  - mongodb-replica-lab (optional) via mongo_bridge.py for live market price
    history, farm telemetry, and forecast run audit logging

Falls back gracefully to analytics/sample_market_prices.json when PyMongo is
not installed or the MongoDB replica set is offline.

Run:
    python ai-service/app.py
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
from pathlib import Path
import sys
from urllib.parse import urlparse

AI_SERVICE_DIR = Path(__file__).resolve().parent
ROOT_DIR = AI_SERVICE_DIR.parent
ANALYTICS_DIR = ROOT_DIR / "analytics"
sys.path.insert(0, str(ROOT_DIR))
sys.path.insert(0, str(AI_SERVICE_DIR))

from analytics.price_forecast import compute_forecasts  # noqa: E402
from mongo_bridge import (  # noqa: E402
    get_mongo_status,
    load_farm_telemetry,
    load_market_price_history,
    persist_forecast_run,
)


class AIServiceHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        route = urlparse(self.path).path

        if route == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "service": "fieldsignal360-ai-service",
                    "mongodb": get_mongo_status(),
                },
            )
            return

        if route == "/forecasts":
            sample_path = ANALYTICS_DIR / "sample_market_prices.json"
            rows, source = load_market_price_history(sample_path)
            forecasts = compute_forecasts(rows)
            run_id = persist_forecast_run(forecasts, source) if source == "mongodb-rs0" else None
            self._send_json(
                200,
                {
                    "success": True,
                    "source": source,
                    "audit_run_id": run_id,
                    "forecasts": forecasts,
                },
            )
            return

        if route == "/telemetry":
            telemetry, source = load_farm_telemetry()
            self._send_json(
                200,
                {
                    "success": True,
                    "source": source,
                    "telemetry": telemetry,
                },
            )
            return

        self._send_json(
            404,
            {"error": "Not found", "endpoints": ["/health", "/forecasts", "/telemetry"]},
        )


def main() -> None:
    host = os.environ.get("AI_SERVICE_HOST", "127.0.0.1")
    port = int(os.environ.get("AI_SERVICE_PORT", "8001"))
    server = HTTPServer((host, port), AIServiceHandler)
    print(f"FieldSignal 360 AI service listening on http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
