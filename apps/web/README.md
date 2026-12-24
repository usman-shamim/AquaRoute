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

## Verification commands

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
