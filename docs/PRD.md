# AquaRoute PRD

**Status:** proposed v1; synthetic-first. Source specification: [`AQUAROUTE.md`](AQUAROUTE.md). No operational or accuracy claims.

## User and job

A drainage/maintenance analyst asks: “Given a storm scenario and three available inspections, which sites should a team check first to protect access, what evidence supports each choice, and what changes under a hypothetical intervention?” Dispatchers and engineers are secondary validation audiences, not assumed customers.

## V1 scope

One University Road corridor (Hasan Square–NIPA), offline-capable dashboard, storm input, water-balance screening, explicitly selected road stress tests, ranked inspection candidates, matched scenario comparison, provenance-aware export, optional read-only ADK explanation. First demonstrate wholly synthetic fixtures; only after reviewer-approved data manifests, run pilot data with its distinct provenance. No microservices: one API, one worker process/interface, local SQLite for demo.

Out of scope: autonomous dispatch/closure/warning, safe-route advice, street-depth claims, live drainage/traffic, calibrated hydraulics, public navigation, marketplace, or unreviewed construction recommendations.

## Users and safeguards

Analyst controls inputs and submits; reviewer decides actions and reviews observations; engineer assesses interventions. Every output separates observation, forecast/reanalysis, user scenario and synthetic data. Null means unknown, not zero. Interventions are hypothetical, never recommendations: show changed assumptions and require human review before any action or engineering decision. ADK can explain stored results only; deterministic Python tools own all numerical calculations.

## Acceptance criteria

1. Offline fixtures validate and reproduce 400 m³ runoff, 220 m³ baseline ponding, 76 m³ alternative ponding and 144 m³ reduction; comparison holds the road stress test fixed.
2. Directed toy graph reproduces 900→1,200 s; water change alone never reopens the road.
3. Every numeric result has unit, provenance, model/dataset version, assumptions, uncertainty or explicit uncalibrated limitation; unknown capacity permits runoff-only, not invented ponding.
4. User can inspect rank reason/evidence, compare matched cases and export replayable inputs/results; no unsupported or stale results presented as current.
5. ADK receives typed results from deterministic Python tools; it cannot calculate or mutate numerical outputs, rank sites, dispatch, or submit observations.
6. Pilot claims are gated on reviewed geospatial anchors, licensed/versioned data, held-out evidence and reported sample sizes/limitations. Human review precedes interventions.

## Delivery sequence

Phase 0: freeze contracts and validate synthetic examples. Slice 1: local API/worker + deterministic Python water and mobility tools + fixture-mode UI and export, no network. Slice 2: reviewed pilot data manifests and map/graph, preserving fixture replay. Slice 3: evidence evaluation, human-reviewed hypothetical interventions, optional ADK. Present this plan for approval before large-scale parallel implementation. Google Antigravity owns UI only and receives the contract-first handoff in `API_CONTRACTS.md`.

## Success measures

A clean offline replay twice; all fixture arithmetic and contract checks pass; reviewer traces each ranked result; export preserves provenance; pilot reports reviewed coverage, false alarms/misses and baseline comparison before any accuracy assertion. No performance or customer outcome is claimed in advance.
