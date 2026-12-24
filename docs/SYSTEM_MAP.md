# AquaRoute System Map (ICM)

Compact index of currently implemented components. Authoritative contracts live in the linked docs; do not duplicate them here.

All current results are **synthetic** (`source_kind: "synthetic"`). There are no observed Karachi data claims in this repository.

## Implemented Components

| Component | Path | Entry Point | Role | Dependencies |
| --- | --- | --- | --- | --- |
| **Web UI** | `apps/web/` | `src/main.tsx` → `src/App.tsx` | Scenario form, schematic graph, results, fixture comparison, provenance; no browser-side model math | React 19, Vite 6, Tailwind 4, Vitest 3 |
| **API Client** | `apps/web/src/api/client.ts` | `createAquaRouteClient()` | Supports offline `fixture` mode (default) and `api` mode (`POST /v1/runs` + `GET /v1/runs/{run_id}`) | `fetch`, `VITE_API_MODE`, `VITE_API_BASE_URL` |
| **FastAPI Service** | `services/api/app.py` | `services.api.app:app` (`uvicorn`) | Validates `RunRequest`, checks idempotency, serves canonical fixtures or invokes `services.worker.scenario.run` | FastAPI, Pydantic 2, Uvicorn, `db.store` |
| **Scenario Worker** | `services/worker/scenario.py` | `run(data)` | Computes synthetic `toy-01` / `fixture-1` / `toy-ad` scenarios (`model_version: "toy-engines-1"`) | `engines.water`, `engines.mobility.engine`, `fixtures/toy-graph.json` |
| **Water Engine** | `engines/water/__init__.py` | `simulate(...)` | Deterministic 60 s-step uniform-rainfall mass-balance model | Python stdlib |
| **Mobility Engine** | `engines/mobility/engine.py` | `analyze(...)` | Deterministic shortest-path detour and lost-access calculation with explicit closures | Python stdlib |
| **SQLite Store** | `db/store.py` | `by_key()`, `by_id()`, `create()` | Persists idempotency keys, requests, and immutable run results | Python `sqlite3`, `AQUAROUTE_DB` env var |

## Contracts & Reference Docs

- Product scope, safety boundaries, and stages: [PRD.md](PRD.md), [AQUAROUTE.md](AQUAROUTE.md)
- API endpoints, errors, provenance, and null-as-unknown: [API_CONTRACTS.md](API_CONTRACTS.md)
- JSON Schemas: `schemas/run-request.schema.json`, `schemas/run-result.schema.json`, `schemas/geo-feature-collection.schema.json`
- Scientific assumptions and gaps: [SCIENTIFIC_METHOD.md](SCIENTIFIC_METHOD.md)
- Data/evidence prerequisites: [DATA_SOURCES.md](DATA_SOURCES.md)
- Canonical fixtures: `fixtures/demo-request.json`, `fixtures/demo-result.json`, `fixtures/alternative-request.json`, `fixtures/alternative-result.json`, `fixtures/toy-graph.json`
- Validation gates and backlog: [VALIDATION.md](VALIDATION.md), [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)

## Verified Browser Reproduction (Computed Synthetic Scenario)

Verified in Chromium via `chrome-devtools-axi` against local FastAPI/SQLite (no fixture replay):

1. Start the API with a scratch SQLite DB:
   ```sh
   AQUAROUTE_DB=/tmp/aquaroute-verify.sqlite3 uv run uvicorn services.api.app:app --host 127.0.0.1 --port 8000
   ```
2. Start the web UI in API mode:
   ```sh
   ( cd apps/web && VITE_API_MODE=api VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --host 127.0.0.1 --port 5173 --strictPort )
   ```
3. Open `http://127.0.0.1:5173/`, change **Total depth (mm)** from `50` to `75` (keeping **Duration** `60` min, **Runoff coeff** `0.8`, **Drainage capacity** `0.05` m³/s, **Capture** `0` m³, and explicit closure `bd`), and click **Load / Submit Scenario**.
4. Confirm network flow and payload parity:
   - `OPTIONS http://127.0.0.1:8000/v1/runs` → `200`
   - `POST http://127.0.0.1:8000/v1/runs` → `202`
   - `GET http://127.0.0.1:8000/v1/runs/{run_id}` → `200`
   - Displayed and API values match:
     - `model_version`: `toy-engines-1`, `dataset_version`: `fixture-1`, `source_kind`: `synthetic`, `status`: `succeeded`
     - Water: runoff `600 m³`, drained `180 m³`, peak ponding `420 m³`, end ponding `420 m³`, captured `0 m³`, spill `0 m³`, balance error `0 m³`
     - Mobility: closed edge `bd`, lost pairs `0`, vehicle hours `null` (`Unavailable (null)`), OD `ad` base `900 s`, scenario `1200 s`, detour `300 s`
     - Inspections: `[]` (`No inspection items in this result.`)
   - Browser console: zero errors.

## Test Commands

```sh
python3 tests/check_examples.py
uv run pytest
( cd apps/web && npm test )
( cd apps/web && npm run typecheck )
```
