import json
import sqlite3
import uuid

import psycopg
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, model_validator

from db import store
from services.worker.scenario import run as run_scenario
from services.advisor.agent import answer as advisor_answer

ROOT = Path(__file__).resolve().parents[2]
FIXTURES = ROOT / "fixtures"
DEMO = json.loads((FIXTURES / "demo-request.json").read_text())
ALT = json.loads((FIXTURES / "alternative-request.json").read_text())
RESULTS = {
    json.dumps(DEMO, sort_keys=True): json.loads((FIXTURES / "demo-result.json").read_text()),
    json.dumps(ALT, sort_keys=True): json.loads((FIXTURES / "alternative-result.json").read_text()),
}


def canonical_request(data: dict) -> str:
    return json.dumps(data, sort_keys=True)


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Storm(StrictModel):
    kind: str
    total_mm: float = Field(ge=0, allow_inf_nan=False)
    duration_min: int = Field(gt=0)


class Water(StrictModel):
    runoff_coefficient: float = Field(ge=0, le=1, allow_inf_nan=False)
    capacity_m3s: float | None = Field(ge=0, allow_inf_nan=False)
    capture_m3: float = Field(ge=0, allow_inf_nan=False)


class Mobility(StrictModel):
    od_set_id: str
    closed_edge_ids: list[str]


class RunRequest(StrictModel):
    area_id: str
    dataset_version: str
    storm: Storm
    water: Water
    mobility: Mobility
    inspection_limit: int = Field(gt=0)

    @model_validator(mode="after")
    def uniform_only(self):
        if self.storm.kind != "uniform":
            raise ValueError("Only uniform fixture storms are supported")
        return self


FIXTURE_RESULTS = {
    canonical_request(RunRequest.model_validate(fixture).model_dump()): result
    for fixture, result in ((DEMO, json.loads((FIXTURES / "demo-result.json").read_text())), (ALT, json.loads((FIXTURES / "alternative-result.json").read_text())))
}

app = FastAPI(title="AquaRoute local fixture API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Idempotency-Key"],
)


def error(status: int, code: str, message: str, field: str | None = None):
    detail = {"error": {"code": code, "message": message, "retryable": False}}
    if field:
        detail["error"]["field"] = field
    raise HTTPException(status_code=status, detail=detail["error"])


@app.post("/v1/runs", status_code=202)
def create_run(request: RunRequest, idempotency_key: str = Header(alias="Idempotency-Key", min_length=1)):
    data = request.model_dump()
    encoded = canonical_request(data)
    prior = store.by_key(idempotency_key)
    if prior:
        if canonical_request(prior[0]) != encoded:
            error(409, "IDEMPOTENCY_CONFLICT", "Key was used with a different request")
        return {"run_id": prior[1]["run_id"], "status": prior[1]["status"], "poll_url": f"/v1/runs/{prior[1]['run_id']}"}
    template = FIXTURE_RESULTS.get(encoded)
    if template is None:
        try:
            template = run_scenario(data)
        except ValueError as exc:
            error(422, "UNSUPPORTED_SCENARIO", str(exc))
    run_id = str(uuid.uuid4())
    result = dict(template, run_id=run_id, status="succeeded")
    try:
        store.create(run_id, idempotency_key, data, result)
    except (sqlite3.IntegrityError, psycopg.IntegrityError):
        # Another request may have committed this idempotency key after the initial lookup.
        prior = store.by_key(idempotency_key)
        if prior is None:
            raise
        if canonical_request(prior[0]) != encoded:
            error(409, "IDEMPOTENCY_CONFLICT", "Key was used with a different request")
        return {"run_id": prior[1]["run_id"], "status": prior[1]["status"], "poll_url": f"/v1/runs/{prior[1]['run_id']}"}
    return {"run_id": run_id, "status": "succeeded", "poll_url": f"/v1/runs/{run_id}"}


class AdvisorRequest(StrictModel):
    run_id: str = Field(min_length=1, max_length=128)
    question: str = Field(min_length=1, max_length=2000)


@app.post("/v1/advisor")
def advise(request: AdvisorRequest):
    try:
        answer, mode = advisor_answer(request.run_id, request.question, store.by_id)
    except LookupError as exc:
        error(404, "RUN_UNAVAILABLE", str(exc), "run_id")
    return {"answer": answer, "evidence": [request.run_id], "missing_inputs": [], "mode": mode}


@app.get("/v1/runs/{run_id}")
def get_run(run_id: str):
    result = store.by_id(run_id)
    if result is None:
        error(404, "NOT_FOUND", "Run not found")
    return result
