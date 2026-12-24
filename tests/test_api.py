import json

from fastapi.testclient import TestClient
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parents[1]))
from services.api.app import app

client = TestClient(app)


def request_fixture():
    return json.loads((__import__('pathlib').Path(__file__).parents[1] / 'fixtures/demo-request.json').read_text())


def test_replay_conflict_and_immutable_result(tmp_path, monkeypatch):
    from db import store
    monkeypatch.setattr(store, "DB_PATH", tmp_path / "runs.sqlite3")
    body = request_fixture()
    first = client.post('/v1/runs', json=body, headers={'Idempotency-Key': 'k1'})
    assert first.status_code == 202
    assert client.post('/v1/runs', json=body, headers={'Idempotency-Key': 'k1'}).json() == first.json()
    changed = {**body, 'inspection_limit': 2}
    assert client.post('/v1/runs', json=changed, headers={'Idempotency-Key': 'k1'}).status_code == 409
    response = client.get(first.json()['poll_url']).json()
    assert response['result']['water']['end_ponding_m3'] == 220
    assert client.get(first.json()['poll_url']).json() == response


def test_unsupported_fixture_is_refused(tmp_path, monkeypatch):
    from db import store
    monkeypatch.setattr(store, "DB_PATH", tmp_path / "runs.sqlite3")
    body = request_fixture()
    body['water']['capacity_m3s'] = 0.06
    response = client.post('/v1/runs', json=body, headers={'Idempotency-Key': 'k2'})
    assert response.status_code == 422
    assert response.json()['detail']['code'] == 'UNSUPPORTED_FIXTURE'
