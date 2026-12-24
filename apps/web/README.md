# AquaRoute Web UI (`apps/web`)

Synthetic-first React + Vite + TypeScript + Tailwind frontend for AquaRoute.
It consumes the frozen v1 schemas and canonical synthetic fixtures through a typed client seam (`src/api/client.ts`) and performs **no** browser-side water, geospatial, mobility, or ranking calculations.

## Startup instructions

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment variables (optional)

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_MODE` | `fixture` | Set to `api` to send requests to a running Python `/v1` backend. |
| `VITE_API_BASE_URL` | *(empty)* | Base URL for the `/v1` API when `VITE_API_MODE=api`. |
| `VITE_GOOGLE_MAPS_API_KEY` | *(unset)* | Optional hosted map key. When unset, the UI displays an explicit missing-key notice and renders the offline synthetic schematic instead. |
| `VITE_GOOGLE_MAPS_MAP_ID` | *(unset)* | Optional Google Maps vector Map ID for custom styling. |

## Optional Google Maps & deck.gl setup

Copy `.env.example` to `.env.local` (never commit `.env.local` or real keys):

```bash
cp .env.example .env.local
```

Recommended Google Cloud key restrictions for `VITE_GOOGLE_MAPS_API_KEY`:
- **Application restriction**: HTTP referrers (websites) — allow only your local dev origins (e.g., `http://localhost:5173/*`, `http://127.0.0.1:5173/*`) and deployed origin(s).
- **API restriction**: restrict the key to **Maps JavaScript API** only.
- **Overlay gating**: `PilotGoogleMap` only passes layers to deck.gl `GeoJsonLayer` when `reviewed === true`, `sourceKind !== 'synthetic'`, `crs === 'EPSG:4326'`, and features contain valid WGS84 coordinates. Synthetic toy nodes (`A`–`D`) are never plotted on the Karachi basemap.
- **Fallback**: When no key is configured, or if loading fails, the offline schematic and keyboard-accessible edge table remain active.

## Local API mode (end-to-end)

Start the FastAPI/SQLite API from the repository root:

```bash
uv sync
uv run uvicorn services.api.app:app --host 127.0.0.1 --port 8000
```

Then start the UI in API mode:

```bash
cd apps/web
VITE_API_MODE=api VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev
```

In API mode, `submitRun` sends `POST /v1/runs` with `Idempotency-Key` and polls the returned `poll_url` (`GET /v1/runs/{run_id}`) for the completed immutable result envelope. The API enables CORS for local Vite dev/preview origins (`localhost`/`127.0.0.1` ports `5173` and `4173`).

## Verification commands

From the repository root:

```bash
uv run pytest
python3 tests/check_examples.py
uv run python tests/smoke_integration.py
```

From `apps/web`:

```bash
npm run typecheck
npm test
npm run build
```

## Contract boundaries

- All fixture values are read verbatim from `src/fixtures/` (canonical copies of `/fixtures/*.json`).
- Abstract graph node labels (`A`, `B`, `C`, `D`) are not geographic coordinates.
- `null` metrics display as `Unavailable (null)` and are never substituted with zero.
- Road exposure and independent road-closure stress-test assumptions are displayed separately.
- Offline fixture mode serves only `demo-001` and `demo-002`; editing inputs marks the view stale and submitting an uncached scenario shows an actionable message instead of computing in the browser.

## Design attribution

The dashboard uses a CSS implementation of the ChaiCode look and a Stat Card-inspired metric layout based on the [ChaiUI Stat card documentation](https://ui.chaicode.com/docs/components/stat-card) and [registry](https://ui.chaicode.com/r/stat-card.json). No registry source was copied or installed: the registry requires shadcn utilities and an explicit standalone license could not be verified at the site license URL.
