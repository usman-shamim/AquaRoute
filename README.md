# AquaRoute

A synthetic scenario demonstrator for exploring rainfall and independently assumed road disruptions. Results are not observations, forecasts, safety assessments, or operational recommendations. Read [the product and safety scope](docs/AQUAROUTE.md) and [the five-minute demo](docs/DEMO.md).

## Quick start

Requires Python 3.11+, `uv`, Node.js, and npm. No API key is required; the app uses its offline fixture mode by default.

```sh
uv sync
npm --prefix apps/web ci
```

Start the API in terminal 1 (the database is temporary and isolated):

```sh
AQUAROUTE_DB="/tmp/aquaroute-demo-$$.sqlite3" uv run uvicorn services.api.app:app --host 127.0.0.1 --port 8000
```

Start the UI in terminal 2, from the repository root:

```sh
(cd apps/web && VITE_API_MODE=api VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --host 127.0.0.1 --port 5173 --strictPort)
```

Open <http://127.0.0.1:5173/>. Without the API-mode variables, the UI stays in offline fixture mode; submitting a non-fixture scenario then is not a computed run. The Google basemap is optional and requires `VITE_GOOGLE_MAPS_API_KEY` (and, for hosted map styling, `VITE_GOOGLE_MAPS_MAP_ID`). Without a key, use the built-in schematic graph. Synthetic or unreviewed roads are not rendered as geographic road features.

Checks:

```sh
python3 tests/check_examples.py
uv run pytest
(cd apps/web && npm test && npm run typecheck)
```
