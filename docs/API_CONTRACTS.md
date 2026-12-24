# API and shared contracts

`/v1` preserves the routes and fixture semantics specified in [`AQUAROUTE.md`](AQUAROUTE.md) §6. Existing `fixtures/demo-*.json` and `alternative-*.json` remain canonical compatibility examples; no renamed fields or changed meanings. This document clarifies units, boundaries and provenance. Potential ambiguity for implementation review: §6 says area bounds without specifying bbox CRS; require EPSG:4326 longitude/latitude. `/advisor` may explain only completed stored results; scenario execution remains an explicit user action. `source_kind` is required in outputs (existing fixture uses `synthetic`).

## Shared schema files

- `schemas/run-request.schema.json`: JSON Schema 2020-12 request constraints; permits the current uniform fixture shape.
- `schemas/run-result.schema.json`: completed run/result envelope with explicit units and provenance fields.
- `schemas/geo-feature-collection.schema.json`: lightweight GeoJSON collection boundary.

Existing examples are compatible; result schema documents additive manifest metadata as optional to keep the starter golden example valid. Use strict validation for newly produced API data; allow additive response fields for forward compatibility.

## Conventions

JSON numeric values are finite. Rain depth `mm`; duration `min` for the uniform fixture and `s` for intervals; area `m2`; capacity `m3/s`; volume `m3`; distance `m`; travel time `s`; coefficients dimensionless `[0,1]`. GeoJSON coordinates are `[longitude, latitude]` in EPSG:4326; metric calculations are EPSG:32642. Timestamps are UTC RFC 3339. Null is unavailable, never zero. Every computed result identifies source kind (`synthetic`, `observation`, `forecast`, `reanalysis`, `scenario`), dataset/model version, assumptions, warnings and uncertainty/limitations. Synthetic graph node labels are not coordinates.

## Numerical and human-review boundary

Water balances, terrain calculations, routing, rankings and deltas come only from deterministic Python functions, with tests and recorded inputs/versions. Gemini/ADK receives validated tool outputs and may summarize/cite them, never derive numbers. Hypothetical interventions are labeled scenarios. An authorized human reviewer must review engineering intervention proposals; no API or agent may approve, dispatch, close a road or make a construction decision.

## Endpoint outline

Existing `/v1` route inventory, status codes, idempotency and error envelope remain as in §6. Requests to `POST /runs` use `Idempotency-Key`; same key/body replays, changed body conflicts. `GET /runs/{id}` terminal result is immutable. Comparisons require matched baseline inputs except declared intervention fields. GeoJSON layer bounds are WGS84. Export must include the full manifest. Failed or unavailable metrics remain null with a reason.

## Antigravity contract-first handoff

Use React + TypeScript + Vite; own `apps/web/` only. Read these contracts and schemas first, then consume fixture files through a typed adapter supporting fixture/API modes. Do not implement water, geospatial or mobility calculations in the browser. Preserve source badges, stale state, null semantics, warnings and conditional road assumptions. Validate accessible keyboard/table behavior and mobile layout. Contract changes go to the contract owner; do not silently alter API fields.

## Example provenance shape

A production result should include a manifest such as:

```json
{"source_kind":"synthetic","dataset_version":"fixture-1","model_version":"1.0.0","crs":"EPSG:4326","assumptions":["uniform rainfall","immediate runoff","road closure independently selected"],"uncertainty":{"kind":"illustrative_scenario","calibrated":false},"warnings":["Not an observation or safety assessment"]}
```

This is metadata, not a claim that the starter fixture has geographic CRS; abstract graph examples have no CRS.
