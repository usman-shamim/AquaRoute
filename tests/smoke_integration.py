"""Reproducible local integration smoke check for the FastAPI/SQLite API.

Starts uvicorn against a temporary SQLite database, verifies CORS preflight for
the Vite dev server origin, submits the canonical synthetic demo-request.json,
polls poll_url, asserts the returned envelope matches demo-result.json
(including provenance), and confirms an unsupported request is rejected.
"""

from __future__ import annotations

import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEMO_REQUEST = json.loads((ROOT / "fixtures" / "demo-request.json").read_text())
DEMO_RESULT = json.loads((ROOT / "fixtures" / "demo-result.json").read_text())
ORIGIN = "http://localhost:5173"


def free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def request_json(
    method: str,
    url: str,
    *,
    body: dict | None = None,
    headers: dict[str, str] | None = None,
) -> tuple[int, dict[str, str], dict | None]:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req_headers = dict(headers or {})
    if data is not None:
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            resp_headers = {k.lower(): v for k, v in resp.headers.items()}
            raw = resp.read().decode("utf-8")
            is_json = "application/json" in resp_headers.get("content-type", "")
            return resp.status, resp_headers, json.loads(raw) if raw and is_json else None
    except urllib.error.HTTPError as exc:
        resp_headers = {k.lower(): v for k, v in exc.headers.items()}
        raw = exc.read().decode("utf-8")
        is_json = "application/json" in resp_headers.get("content-type", "")
        return exc.code, resp_headers, json.loads(raw) if raw and is_json else None


def wait_for_server(base_url: str, timeout_s: float = 10.0) -> None:
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            status, _, _ = request_json("GET", f"{base_url}/openapi.json")
            if status == 200:
                return
        except Exception:
            pass
        time.sleep(0.1)
    raise RuntimeError(f"API server did not become ready at {base_url}")


def main() -> int:
    port = free_port()
    base_url = f"http://127.0.0.1:{port}"
    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = Path(tmpdir) / "smoke.sqlite3"
        env = os.environ.copy()
        env["AQUAROUTE_DB"] = str(db_path)
        proc = subprocess.Popen(
            [
                sys.executable,
                "-m",
                "uvicorn",
                "services.api.app:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
            ],
            cwd=str(ROOT),
            env=env,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
        )
        try:
            wait_for_server(base_url)

            # 1. Verify CORS preflight for local Vite dev origin
            status, headers, _ = request_json(
                "OPTIONS",
                f"{base_url}/v1/runs",
                headers={
                    "Origin": ORIGIN,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type,idempotency-key",
                },
            )
            assert status == 200, f"CORS preflight failed: HTTP {status}"
            assert headers.get("access-control-allow-origin") == ORIGIN

            # 2. Submit canonical synthetic demo request
            status, headers, accepted = request_json(
                "POST",
                f"{base_url}/v1/runs",
                body=DEMO_REQUEST,
                headers={"Origin": ORIGIN, "Idempotency-Key": "smoke-demo-001"},
            )
            assert status == 202, f"Expected 202 from POST /v1/runs, got {status}"
            assert accepted is not None and accepted["status"] == "succeeded"
            poll_url = accepted["poll_url"]

            # 3. Poll for full immutable result and assert parity with demo-result.json
            status, _, envelope = request_json("GET", f"{base_url}{poll_url}", headers={"Origin": ORIGIN})
            assert status == 200, f"Expected 200 from GET {poll_url}, got {status}"
            assert envelope is not None
            assert envelope["run_id"] == accepted["run_id"]
            for field in ("status", "model_version", "dataset_version", "source_kind", "area_id", "result", "warnings"):
                assert envelope[field] == DEMO_RESULT[field], f"Mismatch on {field}: {envelope[field]} != {DEMO_RESULT[field]}"

            # 4. Unknown capacity cannot be represented by the frozen result schema.
            bad_req = json.loads(json.dumps(DEMO_REQUEST))
            bad_req["water"]["capacity_m3s"] = None
            status, _, err = request_json(
                "POST",
                f"{base_url}/v1/runs",
                body=bad_req,
                headers={"Origin": ORIGIN, "Idempotency-Key": "smoke-bad-001"},
            )
            assert status == 422, f"Expected 422 for unsupported fixture, got {status}"
            assert err is not None and err["detail"]["code"] == "UNSUPPORTED_SCENARIO"

            print(f"PASS   Local API smoke check: POST /v1/runs -> GET {poll_url} matched demo-result.json (run_id={accepted['run_id']})")
            return 0
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=5)


if __name__ == "__main__":
    raise SystemExit(main())
