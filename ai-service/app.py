"""
FieldSignal 360 — Decoupled Python AI Service (stdlib HTTP server).

Provides lightweight local endpoints for health checks and market price
forecasts without requiring heavy third-party packages to get started.
Can be upgraded cleanly to FastAPI / Google AI / OpenAI when ready.

Run:
    python ai-service/app.py
"""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
from pathlib import Path
import sys

ROOT_DIR = Path(__file__).resolve().parent.parent
ANALYTICS_DIR = ROOT_DIR / "analytics"
sys.path.insert(0, str(ANALYTICS_DIR))

from price_forecast import compute_forecasts  # noqa: E402


class AIServiceHandler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/health":
            self._send_json(200, {"status": "ok", "service": "fieldsignal360-ai-service"})
            return

        if self.path == "/forecasts":
            sample_path = ANALYTICS_DIR / "sample_market_prices.json"
            rows = json.loads(sample_path.read_text(encoding="utf-8"))
            self._send_json(200, {"success": True, "forecasts": compute_forecasts(rows)})
            return

        self._send_json(404, {"error": "Not found", "endpoints": ["/health", "/forecasts"]})


def main() -> None:
    port = int(os.environ.get("AI_SERVICE_PORT", "8001"))
    server = HTTPServer(("0.0.0.0", port), AIServiceHandler)
    print(f"FieldSignal 360 AI service listening on http://localhost:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
