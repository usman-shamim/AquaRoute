# AquaRoute architecture

## Deployment shape

One modular application, not microservices: Antigravity-built React/TypeScript/Vite UI → FastAPI contract boundary → durable run records and a worker interface → deterministic Python domain tools → immutable run outputs. Local demo uses SQLite and checked-in synthetic fixtures; later pilot may substitute storage/runtime behind the same boundary. GIS preprocessing is offline and versioned. No credentials or deployment setup are part of this design.

## Boundaries

- **Geospatial:** ingest/validate CRS and source metadata; GeoJSON exchange uses WGS84 longitude/latitude (EPSG:4326); metric calculation uses Karachi UTM 42N (EPSG:32642). Retain source geometry, transformation, vertical datum, resolution and boundary flags. No browser hydrology; no finer-resolution claims from resampling.
- **Water:** deterministic Python accepts validated area/rain/coefficient/capacity/storage inputs and returns volumes in m³, capacity m³/s, elapsed time seconds, balance residual, warnings and uncertainty. Terrain routing is screening only; missing capacity means runoff-only and no inferred remaining water. Preserve explicit assumptions and mass conservation.
- **Mobility:** deterministic Python operates on a directed multigraph, exact edge IDs, OD set and seconds. Road stress-test state is an independent user/reviewer assumption; no water threshold implicitly closes or reopens a road. Null scenario time distinguishes disconnection.
- **Intervention:** scenario is a matched, hypothetical set of changed inputs. Compare identical storm, geography, OD set and initial state; expose absolute deltas and changed assumptions. Engineering interventions require qualified human review; software output is not approval or construction guidance.
- **API/jobs:** validate trust-boundary inputs, bind dataset/model versions, idempotently create run, persist terminal result/error and expose result layers/export. Results immutable after success. Never return stale results as current.
- **ADK:** optional read-only advisor calls allowlisted typed Python/API tools (`get_run`, `get_site_evidence`, `compare_runs`, `get_limitations`). Python tools calculate every numeric value deterministically. Gemini may explain cited stored numbers but cannot calculate, modify, rank, or authorize. Validate citations/IDs and fall back to deterministic template.

## End-to-end slices

1. Synthetic-first: request fixture → deterministic water and graph tools → run envelope/comparison/export → UI fixture and API modes; test offline.
2. Pilot: add reviewed, licensed, immutable geospatial manifests and verified anchors; replay same contract and clearly label source type. Then evaluate against held-out evidence.
3. Optional ADK after core gates; no-model path remains complete.

## Context routing (lightweight ICM proposal)

Keep `docs/PRD.md` as user/outcome authority, `docs/ARCHITECTURE.md` as boundary/map, `docs/API_CONTRACTS.md` plus `schemas/` as machine contract, `docs/AQUAROUTE.md` as detailed source specification, and `fixtures/` as executable examples. Each implementation task reads only its boundary docs plus relevant schema/fixture; contract changes update schema, example, validation and affected consumer together. Avoid a new context platform or duplicated knowledge.

## Handoff and evidence

Antigravity owns `apps/web/` only. Give it `API_CONTRACTS.md`, schemas, fixtures and the UI brief in `AQUAROUTE.md` §8; require typed adapter, accessible states, fixture/API modes, no numerical browser logic, changed paths, exact commands, tests, warnings and sample artifact. Do not start broad parallel implementation until the implementation plan is presented and approved. Context7 was not available in this session; version-sensitive implementation facts remain unverified. Use official library docs at implementation time.
