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


def completed(run_id="r1", runoff=2):
    return {"run_id": run_id, "status": "succeeded", "source_kind": "synthetic", "manifest": {},
            "warnings": [], "result": {"water": {"runoff_m3": runoff, "peak_ponding_m3": None, "end_ponding_m3": 1}}}


def test_question_forwarded_and_tool_is_run_scoped(monkeypatch):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    result = completed()
    captured = {}

    def provider(run_id, question, fallback, selected):
        captured.update(run_id=run_id, question=question, selected=selected)
        assert selected == result
        return "Grounded response"

    text, mode = answer("r1", "Why is peak ponding unavailable?", lambda _: result, provider)
    assert (text, mode) == ("Grounded response", "adk")
    assert captured["question"] == "Why is peak ponding unavailable?"
    assert captured["run_id"] == "r1"


def test_provider_failure_uses_deterministic_template(monkeypatch):
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    text, mode = answer("r1", "Explain", lambda _: completed(), lambda *args: (_ for _ in ()).throw(RuntimeError()))
    assert mode == "template"
    assert "2 m³" in text and "unavailable" in text


def test_missing_run_and_no_key(monkeypatch):
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    try:
        answer("missing", "Explain", lambda _: None)
    except LookupError as exc:
        assert str(exc) == "Run not found"
    else:
        raise AssertionError("missing run must fail")
    text, mode = answer("r1", "Explain", lambda _: completed())
    assert mode == "template"
    assert "2 m³" in text


def test_real_local_scenario_with_temporary_sqlite(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "DB_PATH", tmp_path / "fresh.sqlite3")
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    request = json.loads((Path(__file__).parents[1] / "fixtures/demo-request.json").read_text())
    from services.api.app import create_run
    from services.api.app import RunRequest
    created = create_run(RunRequest.model_validate(request), "fresh-advisor-check")
    text, mode = answer(created["run_id"], "Report the water results", store.by_id)
    assert mode == "template"
    assert created["status"] == "succeeded"
    assert created["run_id"] in text
