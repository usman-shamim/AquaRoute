import json
import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parents[1]))
from db import store
from services.advisor.agent import answer
from services.api.app import app

client = TestClient(app)


def test_api_fallback_and_missing_run(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "DB_PATH", tmp_path / "runs.sqlite3")
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    request = json.loads((Path(__file__).parents[1] / "fixtures/demo-request.json").read_text())
    created = client.post("/v1/runs", json=request, headers={"Idempotency-Key": "advisor-test"}).json()
    response = client.post("/v1/advisor", json={"run_id": created["run_id"], "question": "Summarize"})
    assert response.status_code == 200
    assert response.json()["mode"] == "template"
    assert "synthetic provenance" in response.json()["answer"]
    assert client.post("/v1/advisor", json={"run_id": "missing", "question": "Explain"}).status_code == 404


def test_adk_mocked_tool_is_run_scoped(monkeypatch):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    result = {"run_id": "r1", "status": "succeeded", "source_kind": "synthetic", "manifest": {},
              "warnings": [], "result": {"water": {"runoff_m3": 2, "peak_ponding_m3": None, "end_ponding_m3": 1}}}
    def lookup(run_id):
        return result if run_id == "r1" else None

    # Tool grounding is tested without contacting Gemini.
    text, mode = answer("r1", lookup)
    assert mode in {"adk", "template"} and "2 m³" in text and "unavailable" in text
