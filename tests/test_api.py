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


def test_synthetic_scenarios_and_gates(tmp_path, monkeypatch):
    from db import store
    monkeypatch.setattr(store, 'DB_PATH', tmp_path / 'runs.sqlite3')
    body = request_fixture()
    body['storm']['total_mm'] = 60
    body['mobility']['closed_edge_ids'] = ['bd']

    def execute(key, request):
        response = client.post('/v1/runs', json=request, headers={'Idempotency-Key': key})
        assert response.status_code == 202, response.text
        return client.get(response.json()['poll_url']).json()

    first = execute('first', body)
    repeat = execute('repeat', body)
    assert {k: v for k, v in first.items() if k != 'run_id'} == {k: v for k, v in repeat.items() if k != 'run_id'}
    water = first['result']['water']
    assert abs(water['runoff_m3'] - 480) < 1e-8
    assert abs(water['runoff_m3'] - water['drained_m3'] - water['captured_m3'] - water['end_ponding_m3'] - water['spill_m3']) < 1e-8
    assert abs(water['balance_error_m3']) < 1e-8
    pair = first['result']['mobility']['pairs'][0]
    assert (pair['base_s'], pair['scenario_s'], pair['extra_s']) == (900, 1200, 300)
    assert pair['scenario_edge_ids'] == ['ac', 'cd']
    assert first['source_kind'] == 'synthetic' and first['manifest']['uncertainty']['calibrated'] is False
    body['mobility']['closed_edge_ids'] = []
    open_result = execute('open', body)
    assert open_result['result']['water'] == water
    assert open_result['result']['mobility']['pairs'][0]['extra_s'] == 0
    for capacity in (0.06, 0.08):
        intervention = {**body, 'water': {**body['water'], 'capacity_m3s': capacity}}
        result = execute(f'capacity-{capacity}', intervention)
        assert result['result']['water']['drained_m3'] > water['drained_m3']
        assert result['result']['mobility']['pairs'][0]['extra_s'] == 0
    for key, change in [('unknown-capacity', {'capacity_m3s': None}), ('capture', {'capture_m3': 1})]:
        invalid = {**body, 'water': {**body['water'], **change}}
        response = client.post('/v1/runs', json=invalid, headers={'Idempotency-Key': key})
        assert response.status_code == 422
        assert response.json()['detail']['code'] == 'UNSUPPORTED_SCENARIO'
    body['mobility']['closed_edge_ids'] = ['not-an-edge']
    assert client.post('/v1/runs', json=body, headers={'Idempotency-Key': 'bad-edge'}).status_code == 422
