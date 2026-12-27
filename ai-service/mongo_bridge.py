"""
Optional MongoDB Replica Set adapter for FieldSignal 360 AI Service.

Connects to the sibling `mongodb-replica-lab` replica set (`rs0`) via PyMongo
when configured and reachable, and falls back gracefully to local JSON sample
data when `pymongo` is not installed or Docker containers are stopped.
"""

from __future__ import annotations

import importlib.util
import json
import os
from pathlib import Path
import sys
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
WORKSPACE_DIR = ROOT_DIR.parent
MONGO_LAB_DIR = WORKSPACE_DIR / "mongodb-replica-lab"

if MONGO_LAB_DIR.exists() and str(MONGO_LAB_DIR) not in sys.path:
    sys.path.insert(0, str(MONGO_LAB_DIR))


def _load_lab_module() -> Any:
    if not (MONGO_LAB_DIR / "app" / "replica_client.py").exists():
        return None
    try:
        from app import replica_client

        return replica_client
    except Exception:
        return None


def is_pymongo_installed() -> bool:
    return importlib.util.find_spec("pymongo") is not None


def get_mongo_db_name() -> str:
    return os.environ.get("MONGO_DB", "fieldsignal_nosql")


def _build_uri(lab_mod: Any) -> str:
    env_uri = os.environ.get("MONGO_URI", "").strip()
    if env_uri:
        return env_uri
    direct = os.environ.get("MONGO_DIRECT_CONNECTION", "true").lower() in ("1", "true", "yes")
    return lab_mod.build_mongo_uri(direct=direct)


def get_mongo_client(*, timeout_ms: int = 1200) -> tuple[Any | None, str]:
    if not is_pymongo_installed():
        return None, "pymongo-not-installed"
    lab_mod = _load_lab_module()
    if lab_mod is None:
        return None, "replica-lab-not-found"
    uri = _build_uri(lab_mod)
    client: Any | None = None
    try:
        client = lab_mod.create_client(uri, server_selection_timeout_ms=timeout_ms)
        client.admin.command("ping")
        return client, "mongodb-rs0"
    except Exception:
        if client is not None:
            try:
                client.close()
            except Exception:
                pass
        return None, "mongodb-unreachable"


def get_mongo_status() -> dict[str, Any]:
    client, status = get_mongo_client()
    if client is not None:
        try:
            client.close()
        except Exception:
            pass
    return {
        "configured": bool(os.environ.get("MONGO_URI") or MONGO_LAB_DIR.exists()),
        "pymongoInstalled": is_pymongo_installed(),
        "connected": client is not None,
        "database": get_mongo_db_name(),
        "mode": status,
    }


def load_market_price_history(fallback_path: Path) -> tuple[list[dict[str, Any]], str]:
    """Return (monthly_price_rows, source) from MongoDB rs0 or local JSON fallback."""
    client, _ = get_mongo_client()
    lab_mod = _load_lab_module()
    if client is not None and lab_mod is not None:
        try:
            rows = lab_mod.fetch_market_price_history(client, get_mongo_db_name(), retries=2)
            if rows:
                return rows, "mongodb-rs0"
        except Exception:
            pass
        finally:
            try:
                client.close()
            except Exception:
                pass

    return json.loads(fallback_path.read_text(encoding="utf-8")), "local-json-fallback"


def load_farm_telemetry() -> tuple[list[dict[str, Any]], str]:
    """Return (telemetry_rows, source) from MongoDB rs0 when available."""
    client, status = get_mongo_client()
    lab_mod = _load_lab_module()
    if client is not None and lab_mod is not None:
        try:
            rows = lab_mod.fetch_farm_telemetry(client, get_mongo_db_name(), retries=2)
            return rows, "mongodb-rs0"
        except Exception:
            pass
        finally:
            try:
                client.close()
            except Exception:
                pass
    return [], status


def persist_forecast_run(forecasts: list[dict[str, Any]], source: str) -> str | None:
    """Log forecast run to MongoDB rs0 when connected; no-op otherwise."""
    client, _ = get_mongo_client()
    lab_mod = _load_lab_module()
    if client is None or lab_mod is None:
        return None
    try:
        return lab_mod.record_forecast_run(client, get_mongo_db_name(), forecasts, source)
    except Exception:
        return None
    finally:
        try:
            client.close()
        except Exception:
            pass
