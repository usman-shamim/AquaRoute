# API and shared contracts

`/v1` preserves the routes and fixture semantics specified in [`AQUAROUTE.md`](AQUAROUTE.md) §6. Existing `fixtures/demo-*.json` and `alternative-*.json` remain canonical compatibility examples; no renamed fields or changed meanings. The examples' `source_kind: synthetic` is the canonical value and satisfies the required output field. Area bounds and bbox use EPSG:4326 longitude/latitude. `/advisor` may explain only completed stored results; scenario execution remains an explicit user action.

## Shared schema files

- `schemas/run-request.schema.json`: JSON Schema 2020-12 request constraints; permits the current uniform fixture shape.
- `schemas/run-result.schema.json`: completed run/result envelope with explicit units and provenance fields.
- `schemas/geo-feature-collection.schema.json`: lightweight GeoJSON collection boundary.

Existing examples are compatible; result schema documents additive manifest metadata as optional to keep the starter golden example valid. Use strict validation for newly produced API data; allow additive response fields for forward compatibility.

## Conventions

JSON numeric values are finite. Rain depth `mm`; uniform duration is a positive integer `duration_min`; interval duration is positive integer `duration_s`; area `m2`; capacity `m3/s`; volume `m3`; distance `m`; travel time `s`; coefficients dimensionless `[0,1]`. A series references immutable `rain_series_id`; its resolved records have `start_utc`, `duration_s`, and nonnegative `mm`, are ordered/non-overlapping, contiguous over the requested interval, and retain source provenance and retrieval time. Any gap rejects the run; no silent fill or substitution. GeoJSON coordinates are `[longitude, latitude]` in EPSG:4326; metric calculations are EPSG:32642. Timestamps are UTC RFC 3339. Null is unavailable, never zero. Every completed result requires `source_kind` (`synthetic`, `observation`, `forecast`, `reanalysis`, `scenario`), dataset/model version, assumptions, warnings and uncertainty/limitations. Synthetic graph node labels are not coordinates.

## Numerical and human-review boundary

Water balances, terrain calculations, routing, rankings and deltas come only from deterministic Python functions, with tests and recorded inputs/versions. Gemini/ADK receives validated tool outputs and may summarize/cite them, never derive numbers. Hypothetical interventions are labeled scenarios. An authorized human reviewer must review engineering intervention proposals; no API or agent may approve, dispatch, close a road or make a construction decision.

## Endpoint outline

Existing `/v1` route inventory, status codes, idempotency and error envelope remain as in §6. Requests to `POST /runs` use `Idempotency-Key`; same key/body replays, changed body conflicts. `GET /runs/{id}` terminal result is immutable. Comparisons require identical area and dataset version, storm/series identity, initial conditions, OD-set identity and model version; only explicitly declared intervention fields may differ. GeoJSON layer bounds are WGS84. Export must include the full manifest. Failed or unavailable metrics remain null with a reason. `capacity_m3s: null` means capacity is unknown: compute runoff only; `drained_m3`, `peak_ponding_m3`, `end_ponding_m3`, `spill_m3` and `balance_error_m3` are null, each with an unavailable reason in the result's limitations/warnings. Never substitute zero or compute a remaining-water balance.

## Antigravity contract-first handoff

Use React + TypeScript + Vite; own `apps/web/` only. Read these contracts and schemas first, then consume fixture files through a typed adapter supporting fixture/API modes. Do not implement water, geospatial or mobility calculations in the browser. Preserve source badges, stale state, null semantics, warnings and conditional road assumptions. Validate accessible keyboard/table behavior and mobile layout. Contract changes go to the contract owner; do not silently alter API fields.

## Identity and multi-step rules

Fixture edge IDs are opaque, dataset-scoped identifiers. Each dataset manifest maps one ID to exactly one directed multigraph edge `(u, v, key)`; parallel edges have distinct IDs, and reverse direction is a separate ID. Requests may name only IDs present in the selected dataset version. Results and exports retain those IDs plus the dataset version; a missing mapping is a validation error, not a guess.

The demo fixtures intentionally remain one-step arithmetic examples. Multi-step implementations use contiguous rainfall increments once each, apply actual final-step seconds, and process basins in deterministic topological order. Per step: add current runoff and incoming spill to prior ponding, capture only available connected roof runoff into initially empty capacity (no reuse during the event), drain by `min(available, capacity × step_seconds)`, then spill only water above storage-to-spill. Record peak after each update and final ponding separately. Internal transfers are counted once and cancel at domain level. A cyclic/unresolved receiving path stops downstream inference and adds a warning. These are acceptance rules, not claims that the fixtures validate multi-step behavior.

## Example provenance shape

A production result should include a manifest such as:

```json
{"source_kind":"synthetic","dataset_version":"fixture-1","model_version":"1.0.0","crs":"EPSG:4326","assumptions":["uniform rainfall","immediate runoff","road closure independently selected"],"uncertainty":{"kind":"illustrative_scenario","calibrated":false},"warnings":["Not an observation or safety assessment"]}
```

This is metadata, not a claim that the starter fixture has geographic CRS; abstract graph examples have no CRS.
