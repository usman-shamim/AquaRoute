# AquaRoute starter

Read [the specification](docs/AQUAROUTE.md). Canonical fixtures are under `fixtures/`; the API intentionally accepts only those exact synthetic requests and does not calculate or infer new model results.

## Local API (offline)

Requires Python 3.11+ and `uv`.

```sh
uv sync
uv run uvicorn services.api.app:app --reload
```

`POST /v1/runs` requires an `Idempotency-Key` header. Poll the returned `poll_url` for the immutable completed fixture result. Set `AQUAROUTE_DB=/path/to/local.sqlite3` to choose the SQLite file. Interactive API docs: `http://127.0.0.1:8000/docs`.

Run API and starter checks:

```sh
uv run pytest
python3 tests/check_examples.py
```

Fixture mode rejects every request that does not exactly match a canonical request fixture. This is a synthetic demonstration, not an operational or safety assessment.
