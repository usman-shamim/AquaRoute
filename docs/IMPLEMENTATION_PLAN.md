# Implementation plan — Phase Zero

**Status:** v1 synthetic contract freeze completed; real-data and provider evidence remain gated. The implementation backlog below is dependency-ordered; this task owns contract/docs/fixture verification only.

## Current state

- Contract/example check passed: `python3 tests/check_examples.py` — `PASS   Contract JSON, source kind, dataset/edge identity, water balance, duration, storage, dry case, detour, lost access and matched comparison` (Python 3.14.11).
- Schemas and fixture contracts exist; API, worker, UI, geographic pipeline, model engines and pilot data are not implemented/verified by that check.
- Context7 is unavailable in this worker's tools. Narrow checks recorded in `DATA_SOURCES.md` used primary NASADEM catalog and OSMnx reference; other library/version checks remain a later implementation prerequisite.
- No credentials or provider access were tested. See [`DATA_SOURCES.md`](DATA_SOURCES.md) for unknown prerequisites.

## Dependency-ordered backlog

Concurrency cap: **3 workers maximum**, with exclusive path ownership. Contract owner/integrator coordinates all merges. Do not start downstream work until its acceptance gate passes.

| Order / ID | Owner; exclusive directories | Inputs → outputs | Dependencies / explicit prerequisites | Acceptance gate |
|---|---|---|---|---|
| 0 / C — contract freeze | Contract owner; `docs/`, `schemas/`, `fixtures/`, root task runner | Existing product spec + schema + fixture inventory → agreed v1 contract and immutable examples | Start here. Resolve ambiguities below with owner; no credential needed. | Existing fixture semantics retained; schemas/examples validated; units, nulls, provenance, errors, comparison identity and export boundary agreed. |
| 1 / U — UI handoff/build | **Antigravity only**; `apps/web/` | Frozen v1 schemas + canonical synthetic fixture JSON → typed fixture/API adapter and accessible frontend | C gate. Synthetic fixtures only; no map key required for local layers. | UI check below; no browser-side model math; fixture/API modes preserve contract semantics. |
| 1 / B — local API | Backend owner; `services/api/`, `db/` | Frozen request/result contracts + fixtures → local API, run states and stored immutable results | C gate. Python environment; SQLite local; no provider credentials for fixture mode. | Contract validation, idempotency replay/conflict, terminal immutability, typed errors, local offline fixture path. |
| 1 / G — geospatial evidence preparation | Geo owner; `pipelines/geo/`, `data/manifests/` | Reviewed AOI/anchors + licensed versioned source snapshots → manifest and reviewed layers/graph | C gate. Human-approved corridor, data permissions/license, source access/credentials as applicable; all currently unknown. Synthetic-only fallback. | CRS/vertical datum, coverage, resolution, checksum, provenance and review recorded; boundaries/detours flagged; no invented geography. |
| 2 / W — water engine | Water owner; `engines/water/` | C fixtures + reviewed G inputs when available → deterministic water outputs and tests | C; G for geographic claims. Fixture implementation needs no credentials; real capacity/coefficient evidence is currently unavailable. | `VALIDATION.md` water balance, storage, time, null-capacity and sensitivity gates; runoff-only on unknown capacity. |
| 2 / M — mobility engine | Mobility owner; `engines/mobility/` | C toy graph + reviewed directed graph/OD records → conditional travel results and ranking inputs | C; G for geographic claims. Real use requires reviewed graph, representative OD pairs and provenance; unknown. | Directed-edge removal, parallel/reverse edge behavior, initially unreachable and lost access gates; no automatic road closure. |
| 3 / I — orchestration/comparison/export | Integration owner; `services/worker/`, `tests/e2e/`, `infra/` | B + W + M contracts/results → matched scenario orchestration, replay/export | B, W, M gates. Hosted deployment additionally needs approved cloud project, billing, identity and secrets; all unknown. Local demo first. | Same baseline dimensions enforced; recomputed combined intervention; capacity-only case −144 m³ and 0 s conditional detour delta; export replay preserves manifest. |
| 4 / A — optional advisor | Advisor owner; `services/advisor/` | Completed stored validated result → grounded explanation | B + I gates. Server credential, supported model, quota and terms required; unknown. | Read-only typed tool outputs, no numerical derivation/mutation/ranking/action; deterministic fallback works without credentials. |
| 4 / V — evidence evaluation | Reviewer/validation owner; `validation/` | Frozen model + independently reviewed event/site/trip evidence → evaluation report | Starts at C; claims require permissioned positive and negative observations, representative trips and held-out event. Currently unknown. | Frozen protocol, denominators/coverage, baseline comparison, limitations and failure cases; no accuracy claims absent adequate evidence. |

At most three concurrent lanes: U, B and G may start after C; W and M may start after C against synthetic contracts, with G-dependent geographic claims gated; I, A and V wait for stated dependencies. No path ownership overlap.

## Resolved synthetic contract gaps; later evidence gates remain

1. `source_kind` is required; canonical fixture value `synthetic` is in the enum. No fixture meaning changed.
2. Uniform input is `duration_min` (positive integer); series input references immutable `rain_series_id`; resolved intervals use `duration_s` and `mm`, contiguous with no gaps/overlap. Gaps reject the run.
3. Null `capacity_m3s` explicitly means runoff-only. Drainage, ponding, spill and balance fields are null with unavailable reasons; never zero-fill unknown capacity.
4. Edge IDs are dataset-version-scoped opaque IDs mapped one-to-one to directed `(u,v,key)` edges. Parallel and reverse edges remain distinct; preserve IDs and dataset version in output/export.
5. Keep the one-step golden fixture unchanged. Multi-step order, interval accounting, final partial step, capture, spill, topological transfer and peak/end are separately specified in `API_CONTRACTS.md`; tests remain required before engine acceptance.
6. Comparison identity is fixed across area/dataset, storm, initial state, OD set and model version; only declared intervention inputs differ. Additive manifest metadata remains optional for legacy fixture compatibility. Contract changes must update schemas, fixtures and consumers together.

## Antigravity frontend-only handoff

Use React + TypeScript + Vite and own `apps/web/` only. First read `API_CONTRACTS.md`, schemas and canonical fixtures; use an explicitly typed adapter for fixture/API modes. Never calculate water, geography, mobility or rankings in the browser. Show source/provenance badges, synthetic labels, assumptions, warnings, stale state and null-as-unknown. Build a map/layer interaction using synthetic GeoJSON/abstract graph fixtures only; do not imply abstract labels are coordinates. Let users compare matched baseline/scenario and intervention cases while showing changed assumptions and keeping the road stress-test state independent of water changes. Include ranked evidence/reason views, scenario details and replayable fixture export. Provide keyboard-accessible map alternatives/tables plus accessible loading, empty, stale and error states; ensure mobile layout. No hosted map/API key is required for the synthetic handoff. Route any contract discrepancy to C; do not change schema locally.

**Handoff check:** `apps/web/` must run in fixture mode with network disabled and render canonical baseline/alternative values, provenance and warnings; keyboard users can reach equivalent layer and comparison information in a table; loading/error states are announced; no UI code computes model outputs. Record the exact command and result in the eventual UI validation report.

## Phase Zero completion gate

Plan is ready for owner review, not approval to launch all lanes. Before implementation: accept or revise backlog/ownership, resolve contract mismatches through the contract owner, verify starter examples and links, and name credential/data owners. Continue to label unknowns; no real pilot run until its prerequisites and evidence gates pass. No No Mistakes pipeline is part of this task.
