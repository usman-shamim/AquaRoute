# Five-minute synthetic scenario demo

## Start the app

From the repository root, install dependencies once:

```sh
uv sync
npm --prefix apps/web ci
```

Terminal 1 — API with a fresh temporary SQLite path (no API key):

```sh
AQUAROUTE_DB="/tmp/aquaroute-demo-$$.sqlite3" uv run uvicorn services.api.app:app --host 127.0.0.1 --port 8000
```

Terminal 2 — UI in API mode:

```sh
(cd apps/web && VITE_API_MODE=api VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --host 127.0.0.1 --port 5173 --strictPort)
```

Open <http://127.0.0.1:5173/>. This demo does not need Google Maps credentials. The schematic graph works offline; the optional Google basemap needs `VITE_GOOGLE_MAPS_API_KEY` and can also use `VITE_GOOGLE_MAPS_MAP_ID`. Synthetic and unreviewed roads must remain off the geographic map; use the schematic graph for this synthetic network.

## Timed walkthrough

**0:00–1:00 — Establish the boundary.** Point out the synthetic label and explain that the model computes a toy scenario, not a real storm forecast or road-safety decision.

**1:00–2:00 — Set the storm.** In Storm input, enter **75 mm** total depth and **60 minutes** duration. Leave runoff coefficient **0.8**, drainage capacity **0.05 m³/s**, and capture **0 m³**.

**2:00–3:00 — Set the road disruption.** Under Independent road closure assumptions, select **bd**. This is an explicit independent assumption, not a closure inferred from rainfall.

**3:00–4:00 — Compute.** Submit with **Load / Submit Scenario**. The API accepts the request, computes the deterministic synthetic result, then the UI reads the completed run. Show the result provenance: `source_kind: synthetic`, model version, dataset version, run ID/status, and the water and mobility panels. Treat every displayed quantity as toy-model output, not a real-world measurement.

**4:00–5:00 — Compare and state limits.** The UI's fixture comparison is the checked-in matched comparison (`demo-001`/`demo-002`), not a comparison against this newly computed 75 mm run. It is available as reference context only. The toy network has no observed flood-depth-to-road-exposure mapping; `bd` closure is independent. Null means unknown/unavailable, not zero. No operational, accuracy, safety, or construction claims follow from this demo.

## What this proves

A custom 75 mm / 60 min request can be submitted to the local Python API and computed with the explicit `bd` closure; this is not merely fixture replay. The checked-in comparison remains fixture-only. No pilot or Karachi observation is represented. Geographic map layers must be reviewed before display; the synthetic toy graph belongs only in the schematic view.
