# AquaRoute AI
## Project source of truth · v1.0 · 24 December 2026

**Pilot**  University Road, Karachi • Hasan Square to NIPA and connecting roads  
**Decision owner**  Muhammad Usman Bin Shamim • **Status**  Proposed build specification. No measured performance or operational deployment claimed.

> Given a storm scenario and three available inspections, which sites should a team check first to protect access along University Road, what evidence supports each choice, and what changes if drainage improves?

Read §§1–3 for the build order, §§4–7 for engineering, §§8–10 for handoffs and proof. Start Antigravity with §8 and the JSON in §6. The team can use this document as `docs/AQUAROUTE.md` in Git. Keep one editable authority.

## 1. Product boundaries

A planning analyst chooses a storm. AquaRoute estimates runoff, identifies possible ponding near roads, tests the consequences of hypothetical road disruption and compares preventive scenarios. A reviewer decides where to inspect. A field observation can later confirm or challenge a specific finding.

| User | Decision | Useful output |
|---|---|---|
| Drainage or campus maintenance lead | Where should a limited crew inspect first? | Ranked sites, evidence, uncertainty and next checks |
| Fleet or employee transport dispatcher | Which trips depend heavily on one crossing? | Detour minutes and loss of access under specified closures |
| Engineer reviewing investment | Which assumptions dominate the proposed benefit? | Matched baseline and intervention scenarios, missing measurements |

Treat these as customer hypotheses. The first test is a maintenance lead with access to site records. A dispatcher can separately validate trips. No authority partnership, customer spending, official competition eligibility or willingness to pay is assumed.

**In v1**  One corridor, two storm controls plus effective capacity, a map, road stress tests, top three inspections, side-by-side scenario results and a reproducible export. An optional ADK assistant explains completed results.

**Later**  Field verification, storage including suitable mosque rooftops, local sensors, calibrated hydraulics, traffic demand and professional review of water reuse. The two inspiration posters do not set acceptance criteria. Exclude tanker booking, transit fares, general complaints, crowding, public navigation and image-based emergency decisions.

**Claim rules**  Every value carries a source or assumption. Label observations, forecasts, reanalysis, user scenarios and synthetic fixtures independently. Never treat reported congestion as proof of inundation, a terrain depression as a confirmed blocked drain, or a modelled detour as a safe route. No autonomous dispatch, closure, public warning or construction recommendation. Show unknown values as unavailable, never zero.

## 2. Delivery plan and ownership

These are workstreams, so one developer can run them sequentially. Only the UI tool is fixed by the founder. Suggested implementation tools for other work are Codex or Command Code with Python, Git and pytest. Use QGIS for visual checks. Google ADK runs inside the product.

| ID | Owner or tool | Exclusive paths | Deliverable | Depends on |
|---|---|---|---|---|
| C | Founder + integration assistant | docs/, contracts/, fixtures/, root task runner | Specification, frozen examples, acceptance tests | First |
| U | **Google Antigravity** | apps/web/ | React, TypeScript, Vite, accessible views, map, typed API adapter | C only |
| B | Backend assistant | services/api/, db/ | FastAPI, Pydantic, SQLite, job states, artifact access | C |
| G | Geospatial developer | pipelines/geo/, data/manifests/ | AOI, DEM, catchment IDs, roads, verified anchors | C |
| W | Water developer | engines/water/ | Terrain routing, water balance and uncertainty cases | C, then G |
| M | Mobility developer | engines/mobility/ | Road overlay, shortest paths and ranking inputs | C, then G + W |
| I | Integration developer | services/worker/, tests/e2e/, infra/ | Scenario orchestration, comparison, export and deployment | B, W, M |
| A | ADK developer | services/advisor/ | Read-only tool calls and grounded explanations | B + I |
| V | Founder + field reviewer | validation/ | Evidence register, holdout evaluation and pilot interviews | Starts with C |

Each task owns its own tests inside its path. No assistant edits another path to work around a contract error. Raise a proposed contract change to C, update examples and consumers together. Commit small branches such as `ui/scenario-panel` and `water/balance`. Merge C first, U and B against fixtures next, G before real W/M data, then I, A and validation. Never commit credentials, identifiable photos or raw restricted data.

### 12-hour demonstration path

| Elapsed time | Work | Exit check |
|---|---|---|
| 0–1 h | C freezes §6, chooses one test trip and local demo mode | Example parses and all units agreed |
| 1–3 h | U builds screens against fixture. B handles create and poll. G prepares a small graph and one catchment | Map and case details render without remote APIs |
| 3–5 h | W runs the §5 water example. M implements the toy graph | Both reproduce §6 independently |
| 5–7 h | I connects one scenario end to end. U switches data source | Changing storm duration changes model output |
| 7–9 h | Run the matched intervention. Add candidate ranking and evidence panel | Same storm, visible changed assumption, traceable delta |
| 9–10 h | Add ADK only if core passes. Otherwise use a deterministic summary | Product works without Gemini |
| 10–12 h | Verify, rehearse, save a local replay and record limitations | Demo succeeds twice, including disconnected mode |

For a solo build, use prepared fixtures or a manually reviewed small dataset first. If GIS data is unavailable, demonstrate the synthetic case and label it throughout. Never attach invented water outputs to real named intersections as observed results.

### Eight-week pilot after the demonstration

| Phase | Milestone | Acceptance gate |
|---|---|---|
| P0 · week 1 | Freeze corridor, customer decision, comparison baseline and data register | One reviewer defines useful inspections, one dispatcher or transport planner supplies trip pairs, or pilot remains exploratory |
| P1 · week 2 | Reproducible offline spatial pipeline | Map anchors visually reviewed, no unexplained boundary clipping, all datasets versioned |
| P2 · week 3 | Terrain, event runoff, storage and sensitivity | Synthetic tests pass, mass conserved, missing capacity explicit |
| P3 · week 4 | Directed road graph and access analysis | Direction, bridge, parallel-road and unreachable tests pass |
| P4 · week 5 | Integrate scenarios, rank inspections and expose API | At least two matched alternatives run from a clean checkout |
| P5 · week 6 | Antigravity dashboard, field evidence and ADK | Reviewer can trace each recommendation without reading code |
| P6 · week 7 | Freeze model, evaluate historical and field evidence | Report denominators, limitations and baseline comparison even if worse |
| P7 · week 8 | Supervised pilot and commercial decision | Show operator feedback, verified benefits or gaps, operating cost and go/revise/stop decision |

These are targets. Insufficient observations postpone claims of accuracy without blocking a clearly labelled simulator.

## 3. System and deployment

~~~mermaid
flowchart TD
    D[Earth Engine and local GIS] --> P[Offline preprocessing]
    O[OpenStreetMap extract] --> P
    P --> S[Versioned spatial files]
    U[Antigravity web UI] --> B[FastAPI]
    R[Rain input or weather adapter] --> B
    B --> J[Scenario worker]
    S --> J
    J --> W[Water balance]
    W --> M[Road stress tests]
    M --> Q[Inspection ranking]
    Q --> T[Run store]
    T --> B
    B --> A[ADK advisor]
    A --> T
~~~

**Local default**  Python 3.11 in a locked environment, FastAPI, SQLite with a single worker, Rasterio, GeoPandas, NumPy, PySheds or equivalent tested terrain routines, OSMnx and NetworkX. Store rasters as GeoTIFF, graph as GraphML, browser layers as GeoJSON. Keep full arrays out of API JSON. Use a small projected area and precompute terrain once to suit a modest PC. Serve a local vector overlay with attribution when the basemap is unavailable.

**Hosted pilot**  Firebase Hosting for static UI, Cloud Run API, Cloud Tasks to a private worker with authenticated requests, Cloud Storage for immutable artifacts and Cloud SQL PostgreSQL/PostGIS for jobs and spatial records. Use Cloud Run Jobs or Batch for longer offline analyses. Never rely on a container filesystem to persist results. Separate development and pilot projects. Start locally until billing and regional availability are checked.

**Execution**  API validates and saves inputs, queues a durable job and returns an ID. Worker claims a lease, writes a temporary artifact, checks balances, then publishes results atomically. Retry transient errors at most twice with backoff. Recover expired leases. Repeated delivery must not duplicate results. Cache by normalized inputs, model version, dataset checksums and rules version. Record Git revision, UTC time, random seed if used and warnings in every manifest.

**Planned repository commands**  Implement `make setup`, `make contracts`, `make fixtures`, `make geo`, `make dev`, `make test`, `make replay RUN=...` and `make demo-offline`. Only geo ingestion and explicitly enabled providers need network access. These commands describe the future repository.

## 4. Data and external APIs

Use a local snapshot for every demonstrated run. Provider calls belong behind adapters. Links below are implementation references.

| Source | Request or access | Handling and fallback |
|---|---|---|
| [NASADEM](https://developers.google.com/earth-engine/datasets/catalog/NASA_NASADEM_HGT_001) | Earth Engine Python `ee.Image("NASA/NASADEM_HGT/001").select("elevation")`, export study region as GeoTIFF | Approx. 30 m. Screen broad topography. Kerbs, underpasses and individual inlets need survey data. Local cached export or synthetic grid |
| [Dynamic World](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) | `ee.ImageCollection("GOOGLE/DYNAMICWORLD/V1")`, filter dates and polygon, aggregate valid class probabilities | Land cover proxy only. Use pre-event dates for evaluation. Keep unknowns and report coverage. No automatic conversion of built probability to exact imperviousness |
| [Open-Meteo forecast](https://open-meteo.com/en/docs) | GET `https://api.open-meteo.com/v1/forecast?latitude=24.91&longitude=67.09&hourly=precipitation&timezone=UTC&forecast_days=2` | Illustrative point. Store retrieval and valid times, units and provider metadata. Sum complete hourly bins once. Never add rain to precipitation. Fall back to manual input |
| [Historical weather](https://open-meteo.com/en/docs/historical-weather-api) | GET `https://archive-api.open-meteo.com/v1/archive` with latitude, longitude, start_date, end_date, hourly=precipitation and timezone=UTC | Reanalysis is distinct from station measurements or a forecast issued before the event. Check hourly alignment and missing intervals |
| [OSMnx](https://osmnx.readthedocs.io/en/stable/user-reference.html) and [OSM](https://www.openstreetmap.org/copyright) | `graph_from_polygon(polygon_4326, network_type="drive", retain_all=True)` then cache GraphML | Record snapshot date. Inspect one-way tags, lanes, bridges and turns. Credit © OpenStreetMap contributors and respect ODbL. Use a local extract on outage |
| Survey, operator and field records | Import reviewed CSV or GeoJSON with timestamp, location accuracy, source and reviewer | Missing drain capacity stays unknown. Never infer it from a mapped channel alone |
| [Maps JavaScript API](https://developers.google.com/maps/documentation/javascript/overview) | Optional online basemap, display own layers, browser key restricted to approved origins and API | Offline fallback renders local GeoJSON with a scale and north indicator. Do not cache Google tiles for offline use |
| [Google ADK tools](https://google.github.io/adk-docs/tools-custom/function-tools/) and [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output) | Server-side, configured supported model, minimum necessary structured aggregates | Validate output against tool results. Fall back to a template. No raw personal data |

Earth Engine requires eligible access and project registration. Check [noncommercial tiers](https://developers.google.com/earth-engine/guides/noncommercial_tiers), [Open-Meteo terms](https://open-meteo.com/en/terms) and [Gemini terms](https://ai.google.dev/gemini-api/terms) before deployment and again before paid use. Do not assume a free commercial license or zero cloud cost. No Google traffic, local drainage or live gauge feed is assumed.

**Spatial conventions**  Store and exchange GeoJSON as WGS84 longitude, latitude. Compute lengths and areas in Karachi UTM zone 42N, EPSG:32642. Keep vertical datum in metadata. Never mix surveyed and DEM elevations without reconciliation. Dates use UTC ISO 8601, displayed in Asia/Karachi. Rain in mm, volumes in m³, capacity in m³/s, distance in m, graph costs in seconds. Round for display only.

**Scope files**  Draw and review `corridor.geojson` around Hasan Square, NIPA and feeder roads. Start with a 2 km analysis margin, expand it until contributing catchments and plausible detours are included. Flag any upstream boundary or detour still cut off. Never clip hydrology to the visible map. Save acquisition time, valid interval, license, CRS, spatial resolution, uncertainty, checksum and transformation script per layer. A coarse weather grid remains coarse after resampling.

## 5. Algorithms and model contracts

### W1 · Terrain screening

1. Align a projected 30 m grid. Check voids, units, boundaries and spikes. Retain the original DEM. Do not invent terrain detail through finer interpolation.
2. Use Priority-Flood on a working copy to identify spill elevations. Save positive fill depth and label connected basins. Resolve nested depressions by a spill hierarchy or restrict v1 to non-overlapping isolated catchments. The filled surface supports routing. Original elevations retain storage geometry.
3. For each cell choose the greatest positive drop divided by horizontal distance among eight neighbours. Axial distance is cell width, diagonal is width × √2. Resolve flats with a deterministic path to the spill point. Preserve closed sinks explicitly. Check for cycles. See [D8 reference](https://pro.arcgis.com/en/pro-app/latest/tool-reference/spatial-analyst/how-flow-direction-works.htm).
4. Traverse upstream to downstream, adding the local cell area to upstream contributions. Assign each cell to its first receiving basin or free outlet exactly once. Record outlet coordinates, area and boundary flag. A high contributing area indicates concentrated flow, not standing water.
5. For isolated basin b calculate storage at level h as the sum over its cells of `area_i × max(0, h − elevation_i)`, up to spill level. Invert the monotonic curve by binary search for approximate ponding extent. Treat this as a screening proxy. No street-level depth claim.

**Terrain test**  From a 20 m centre, east 18 m, south 17 m and southeast 14 m, with all other neighbours higher, D8 selects southeast because 6/42.43 exceeds 3/30. A flat bowl must conserve area and show positive storage. A DEM void is never a drain.

### W2 · Event water balance

For a uniform storm use intensity = total mm / duration hours. For a series use interval rainfall increments. If splitting hourly rain into five-minute steps, distribute uniformly within each hour and label this assumption. Use the actual final step length. MVP assumes immediate runoff arrival, static effective capacity and no backflow.

~~~text
runoff = sum(area_i_m2 × rain_i_mm / 1000 × C_i)
captured = min(remaining_empty_storage, connected_roof_runoff)
available = previous_ponding + runoff - captured + upstream_spill
drained = min(available, effective_capacity_m3s × step_seconds)
spill = max(0, available - drained - basin_storage_to_spill)
ponding = available - drained - spill
~~~

Process acyclic basins in dependency order. Send spill once to its receiver or record it as leaving the domain. If the receiving path is unresolved, flag the result and stop downstream inference. Keep maximum ponding and end-of-storm ponding separately. At domain level, initial water + runoff must equal final ponding + captured + drained + external spill within tolerance. Internal transfers cancel.

- C is an event runoff coefficient in [0,1]. It already accounts for losses. Do not subtract infiltration again. Use explicit illustrative low, central and high values until calibrated. Avoid unverified defaults on real sites.
- Capacity may be an explicit scenario value or nominal capacity × (1 − assumed fractional loss). Fractional loss is hydraulic capacity reduction, not a direct measure of waste coverage. Never apply both reductions. Unknown capacity permits runoff-only mode, with no remaining-water estimate unless the analyst selects a labelled scenario.
- Capture only connected roof runoff already included in the calculation. Storage must be empty and hydraulically connected upstream. Report captured volume separately. Storage cannot be reused within the storm unless releases are modelled.
- Do not infer observed flood onset or clearance time. Run low/central/high sensitivity cases for C and capacity. Report rank stability as appearances in the top K divided by valid cases, never as flood probability.

### M1 · Road exposure and disruption

Intersect potential ponding footprints with road geometries in metric coordinates. Retain the exact directed edge key (u,v,key), overlap length, evidence and level. Review bridges, tunnels, grade separations and uncertain alignments manually. If no footprint exists, use an explicitly selected stress-test edge. A point buffer or centroid alone cannot establish a closure.

1. Select fixed origin–destination pairs before testing. Store direction, mode, time period, reviewer and optional observed trips. Visually verify snaps. Reject points beyond a documented snap tolerance.
2. Base edge cost = length_m / (speed_kmh / 3.6). Validate positive speeds, flag imputed road-class values. Respect one-way edges. Missing turn restrictions limit interpretation.
3. Compute shortest travel time with Dijkstra on the directed multigraph. Repeat with the selected edge removed or a user-defined delay added. Do not remove parallel edges or the opposite direction unless explicitly affected.
4. For each previously reachable pair, return both times and their difference. If newly disconnected, return null scenario time and a separate lost-access count. Exclude initially unreachable pairs and list them. Check network extent before claiming disconnection.
5. For observed trip weights, vehicle-hours = sum(trips × extra seconds)/3600 for still-connected pairs. Without volume data report sample-pair minutes only. No claims of citywide delay, congestion redistribution or monetary savings.

### I1 · Prioritize inspections and compare actions

Use one record per reviewed site and its related edge set. A potential water issue and the cost of losing a road are separate evidence. Test one site at a time against the same baseline. Sort candidates transparently by the following keys.

1. Verified active flooding affecting a critical access link first, then other sites. Never let an unreviewed report create this override.
2. More newly disconnected critical trip pairs first, then all newly disconnected pairs.
3. Larger total extra seconds across the same reachable sample pairs first, then larger modelled peak ponding. Break remaining ties by stable site ID.
4. Flag missing hydraulic data and unverified links in a separate verification list. For each selected site display what to check, the reason for rank and evidence quality. K means inspections available, not an optimized team schedule.

Compare no change, restored effective capacity, upstream capture and combined intervention. Freeze storm, geography, OD pairs, time window and initial conditions. Report absolute differences and percentages only for nonzero baselines. Never add individual benefits for overlapping sites. Rerun the combined case. **A water reduction does not automatically restore a road.** Show transport benefit only under a separately documented road-state assumption or a validated local rule. In the demo keep the same stress test visible and present reopening as a conditional scenario.

### Worked case · synthetic, no Karachi measurements

A 10,000 m² catchment receives 50 mm uniformly over 60 minutes with C = 0.8, zero initial ponding, no capture and 500 m³ available basin storage. Runoff = 400 m³. At 0.05 m³/s for 3,600 seconds, drainage removes 180 m³ and 220 m³ remains. At 0.09 m³/s it removes 324 m³ and 76 m³ remains. Difference = 144 m³ or 65.45%. With the original capacity and a 30-minute storm, remaining volume is 310 m³. No spill occurs.

Directed toy graph in seconds: A→B 300, B→D 600, A→C 480, C→D 720. Removing B→D changes A→D from 900 to 1,200 seconds, a five-minute increase. Both capacity scenarios retain this same conditional detour. Without evidence about passability, avoided delay remains unknown.

## 6. Shared API contract · /v1

C owns the contract. Publish OpenAPI from FastAPI, commit a reviewed snapshot, generate TypeScript types and reject incompatible diffs in CI. The JSON below is the golden test case. Extract the first block to `fixtures/demo-request.json` and the second to `fixtures/demo-result.json`. The toy graph uses abstract node labels. Display a schematic in fixture mode. Real locations require a separate georeferenced layer.

| Method and path relative to /v1 | Input | Expected response |
|---|---|---|
| GET /areas | None | 200 areas with id, label, bounds, available layers, dataset version and limitations |
| GET /areas/{id}/layers/{name} | Optional bbox west,south,east,north | 200 GeoJSON FeatureCollection for catchments, sites, roads or observations. Unknown layers return 404 |
| GET /areas/{id}/rain | start_utc, end_utc, source | 200 series of interval start, duration_s, mm, provenance, coverage and retrieval time. No silent substitution |
| POST /runs | Request below plus Idempotency-Key header | 202 with run_id, status and poll_url. Same key and body return existing run. Changed body with same key returns 409 |
| GET /runs/{id} | Authorized run ID | 200 envelope with status queued, running, succeeded or failed. Completed example below |
| GET /runs/{id}/layers/{name} | exposure, ponding or inspections | 200 GeoJSON keyed by site_id or edge_id and run_id, available after success |
| POST /comparisons | baseline_run_id, alternative_run_ids | 200 deltas by metric with changed assumptions. 409 for incompatible baselines |
| GET /runs/{id}/export | format=json or csv | 200 downloadable result, version and warnings. JSON includes full manifest |
| POST /advisor | run_id, question, optional comparison_id | 200 answer, evidence references, missing inputs, mode=adk or template |
| POST /observations | site_id, observed_at, type, source, accuracy_m, lon, lat | 201 pending observation. Pilot only |
| PATCH /observations/{id} | review_state, reason | 200 reviewed record with audit event. Reviewer only |

**Request**

~~~json
{
  "area_id": "toy-01",
  "dataset_version": "fixture-1",
  "storm": {"kind": "uniform", "total_mm": 50, "duration_min": 60},
  "water": {"runoff_coefficient": 0.8, "capacity_m3s": 0.05, "capture_m3": 0},
  "mobility": {"od_set_id": "toy-ad", "closed_edge_ids": ["bd"]},
  "inspection_limit": 3
}
~~~

**Completed response**

~~~json
{
  "run_id": "demo-001",
  "status": "succeeded",
  "model_version": "1.0.0",
  "dataset_version": "fixture-1",
  "source_kind": "synthetic",
  "area_id": "toy-01",
  "result": {
    "water": {"runoff_m3": 400, "drained_m3": 180, "captured_m3": 0,
      "peak_ponding_m3": 220, "end_ponding_m3": 220, "spill_m3": 0, "balance_error_m3": 0},
    "mobility": {"pairs": [{"id": "ad", "base_s": 900, "scenario_s": 1200, "extra_s": 300}],
      "lost_pairs": 0, "vehicle_hours": null},
    "inspections": [{"site_id": "s1", "rank": 1, "edge_ids": ["bd"],
      "reason": "One test trip adds five minutes if edge bd closes.",
      "check": "Inspect the inlet and verify road conditions.", "evidence": "synthetic"}]
  },
  "warnings": ["Synthetic scenario", "Road closure is an independent assumption"]
}
~~~

**Comparison fixture**  Clone the request, change only capacity_m3s to 0.09 and use a new idempotency key. Expected signed deltas, alternative minus baseline, are end_ponding_m3 = −144, drained_m3 = +144, extra_s = 0. The UI labels the first difference as 144 m³ less water. If inspection_limit exceeds eligible sites, return fewer rows.

**Validation**  Uniform storms accept finite nonnegative mm and positive integer minutes. Future series mode uses an immutable rain_series_id in place of total and duration. Reject gaps, negative values, unknown edges, invalid coefficients, out-of-area coordinates, mixed dataset versions and unsupported units. Allow null capacity only for runoff-only mode. Require positive K. Apply configured size, time and concurrency limits. A zero storm is valid. Poll every two seconds with backoff, stop on terminal state and allow reconnect by run ID.

**Failure response**  Use `{"error":{"code":"UNKNOWN_EDGE","message":"Edge not in this dataset","field":"mobility.closed_edge_ids","retryable":false}}`. Use 401/403 for access errors, 404 for missing objects, 409 for conflicts, 422 for bad inputs, 429 for rate limiting and 503 for provider outage. Failed jobs carry error in the status envelope. Never combine new inputs with an old run without an explicit stale-result banner.

### Persistent records

| Entity | Minimum fields beyond ID | Integrity rule |
|---|---|---|
| dataset | area, acquisition, version, license, checksum, CRS, source URI, coverage | Immutable snapshot |
| site | geometry, basin ID, reviewed edge IDs, confidence, dataset ID | Version joins when underlying assets change |
| trip_set | origins, destinations, period, critical flag, nullable trip counts | Same sample for comparisons |
| scenario_run | owner, input JSON, hash, status, model, manifest, timestamps, error | Results immutable after success |
| result | run ID, site or trip ID, metrics, units, source kind, warnings | Null differs from zero |
| observation | site, timestamp, type, source, accuracy, review, expiry | Append review history. Never overwrite prior model output |
| comparison | baseline, alternatives, changed fields, deltas | Only matched cases |
| advisor_event | run ID, tool names, evidence paths, model and decision | No secrets or private field notes in logs |

## 7. Advisor, validation and field evidence

**One ADK agent**  Expose only allowlisted typed tools backed by the API. Use `get_run(run_id)`, `get_site_evidence(run_id,site_id)`, `compare_runs(baseline_id,alternative_ids)` and `get_limitations(run_id)`. The backend enforces access on every call. The model cannot write observations, change rank, calculate new flood depths, call arbitrary URLs, operate pumps or dispatch teams.

For “Where should three teams inspect?” retrieve the run, check completeness, inspect the ranked sites, compare existing alternatives if applicable, then return a recommendation for review. If fewer sites qualify, say so. The agent can request a new scenario through the UI for human confirmation. Limit a turn to six tool calls and one retry. Render numerical cards from stored results. Reject invented IDs, unsupported quantities or uncited claims and use a deterministic summary. Treat report text as untrusted data. See [ADK deployment on Cloud Run](https://docs.cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-python-adk-service).

**Optional field verification**  A reviewer can submit flooded, dry, drain-obstructed, road-open, road-closed or unknown with time and location. Keep the conditions separate. A dry observation must be explicit. Reject future timestamps, flag duplicates by site/type/time and preserve contradictions for review. An observation is historical evidence for its time window only. Never ask someone to enter a flooded location. Add a photo only if a pilot partner needs it, with consent, restricted storage, stripped metadata and a deletion schedule. No public identity or exact household location.

**Historical evidence protocol**

- [19 August 2025 storm coverage](https://www.dawn.com/news/1931898) is a candidate development event. [30 September 2025 rain and gridlock](https://www.dawn.com/news/1945740) is a candidate independent replay. Both have already informed the concept, so reserve a later unseen event for a stronger prospective test.
- Create one evidence row per location, time window, observed condition, source link, spatial precision and reviewer. Keep rainfall station totals separate from road observations. A newspaper mention of University Road does not locate water at a particular inlet. Never fabricate an hourly profile from a reported daily total.
- Freeze source cutoffs, pre-event layers, matching radius tied to observation precision, site list, thresholds and trip pairs before scoring. Do not use post-event closure reports to predict the same closures. Distinguish retrospective reconstruction from forecast testing.
- Compare elevation-only, contributing-area-only, past complaint frequency where available and the full approach on identical reviewed sites. Report top-three inspection hits, reviewed coverage, false alarms, misses and sample sizes. Compute precision, recall and F1 only with adequate positive and negative verification. With only positive reports, show matched locations and unverified cases.
- Compare travel times with independent observed trips matched by time, direction and mode. Report mean absolute error in minutes, lost-access classification and sample count. Separate a tested hypothetical closure from an actual prediction. Do not infer causal savings from a simulation alone.
- If no reliable negative sites or travel observations exist, release the technical demo with an evidence gap list. If the simple baseline performs as well, keep it and investigate errors before adding complexity.

## 8. Antigravity UI brief and coding handoffs

### U · Paste into Google Antigravity first

~~~text
Read docs/AQUAROUTE.md, especially sections 1, 5, 6, 8 and 9. Own only apps/web/.
Build AquaRoute as a responsive React + TypeScript + Vite planning dashboard.
Use the shared JSON examples through a typed data adapter. Support VITE_DATA_MODE=fixture
and api, with VITE_API_BASE_URL. Never implement hydrology or routing in the browser.

Start on the workspace, no marketing landing page. Header shows corridor, run status,
source badge and last run time. Desktop uses a left storm panel, large central map,
right inspection list and bottom comparison drawer. On mobile use Map, Inspect and
Compare tabs and a collapsible input sheet. Use dark navy type, off-white surfaces,
teal water layers and amber dashed road stress tests. Distinguish observed conditions
with icons and labels. Keep the legend and data attribution visible.

Inputs are total mm, duration min, effective capacity m³/s, runoff coefficient,
connected capture m³, scenario closure and inspection limit. Mark assumptions.
Run only on submit. When inputs change, mark the old result stale. Add a reset.
Fixture mode supports only the baseline and comparison cases from section 6.
Disable unsupported edits with a reason. Use an abstract graph for toy data.
For geographic runs link GeoJSON by feature ID, fit the area and synchronize map
selection, trip rows and inspection cards. Provide a keyboard-accessible table.

Show runoff, remaining ponding, additional sample trip minutes and disconnected pairs.
Clicking a site reveals reason, next check, evidence, uncertainty and changed inputs.
Compare panels show before, after, absolute differences and the unchanged road assumption.
An optional Ask AquaRoute drawer displays cited answers and a template fallback.
Include loading, missing layer, provider offline, null metrics, disconnected trip,
failed job, empty list, retry and export states. Never show a green safe-route badge.

Use client-side mocks only behind the adapter. Test the fixture at 390px and 1440px,
keyboard navigation, no overflow, a failed request and stale responses arriving late.
Return changed paths, run instructions, screenshots and tests. Do not change the API.
~~~

### B · Backend prompt

~~~text
Implement section 6 in services/api/ and db/. Begin with frozen synthetic responses,
Pydantic request validation, OpenAPI, SQLite run storage and idempotent POST /runs.
Define an injectable worker interface. Make fixture mode explicit, reject unsupported
fixture requests, implement access checks and return the specified error shape.
Test duplicate keys, invalid values, polling, nulls and incompatible comparisons.
Deliver a local startup command and OpenAPI export. Do not edit apps/web/.
~~~

### G + W · Geospatial and water prompt

~~~text
Work in pipelines/geo/, data/manifests/ and engines/water/ only. Start offline.
Build the D8, bowl, spill, zero-rain, missing-capacity and duration fixtures first.
Implement sections 4 and 5 with versioned immutable inputs. Return per-basin values,
mass residual, flags and optional extent GeoJSON. Preserve real depressions and log
boundary effects. Keep provider downloads separate from simulation. Demonstrate
both section 6 cases with tests. Never guess a local drainage capacity.
~~~

### M · Mobility prompt

~~~text
Own engines/mobility/. Reproduce the directed toy graph and test loss of access,
one-way edges, parallel roads, bridge exclusion and a missing speed. Implement M1
and rank inputs from I1. Baseline and altered graphs must use the same OD set.
Return edge IDs, times in seconds, counts and warnings. Do not infer a closure
from water volume. Provide a deterministic test with no internet access.
~~~

### I + A · Integration and ADK prompt

~~~text
Wire the worker and engines through the frozen contract. Implement matched comparisons,
export and offline replay first. Verify the section 9 tests before integrating one
Google ADK agent with section 7 read-only tools. Keep an identical no-model path.
Test missing evidence, unsupported numbers, prompt injection in a field note and
quota failure. Report fixture versus real-data coverage and unresolved assumptions.
~~~

**Handoff rule**  Every task returns path list, exact command, tests run, result, warnings and sample artifact ID. A screenshot alone cannot close a numerical task. The founder reviews scope and accepts contract changes. Use Antigravity for UI iterations against the same fixtures while engines evolve.

## 9. Acceptance, demo and release

| Test | Pass condition |
|---|---|
| T01 · Contracts | Both JSON examples validate, generated client matches backend, duplicate key replays same run |
| T02 · Terrain | D8 southeast case, flat basin, void and boundary tests pass. No routing loops |
| T03 · Conservation | Absolute residual ≤ max(0.000001 m³, 0.000001 × total input m³) for each synthetic test |
| T04 · Water | Baseline 220, alternative 76, short storm 310 m³. Dry start with no rain yields zero |
| T05 · Storage | Empty connected storage of 50 m³ capturing 50 m³ at storm start reduces baseline end ponding to 170 m³ in the one-step fixture. Capture never exceeds supply |
| T06 · Mobility | 900 → 1,200 seconds. Removing both paths returns null and one lost pair. Missing weights yield null vehicle-hours |
| T07 · Coupling | Capacity-only change yields −144 m³ and 0 seconds difference between stress tests. No invented reopening |
| T08 · UI | Fixture badge persistent, keyboard controls usable, mobile layout readable, null is not zero and late responses never overwrite newer ones |
| T09 · Reliability | Disable weather, Maps and Gemini. Local demo still completes and exports correct provenance |
| T10 · Advisor | Every number and site resolves to a run. Unknowns stay unknown. No unauthorized tool action |
| T11 · Pilot | Separate observed and synthetic results, compare simple baselines and publish failure cases before any accuracy claim |

**Demo in 90 seconds**

1. Ask where to inspect first. Show a frozen example with its evidence badge.
2. Run the one-hour storm and explain where the 400 m³ goes. Shorten duration only if the live engine supports it.
3. Select the assumed road closure and show the five-minute detour.
4. Compare improved capacity. Explain why the detour remains conditional. Open the inspection detail and identify the field check that could change the decision.
5. Export the report. Show the evidence register separately from the synthetic calculation.

**Operational checklist**  Require authentication outside local demo, roles viewer/analyst/reviewer, resource ownership checks, CORS allowlist, API quotas, protected service identities and secrets in Secret Manager. Log compute duration, versions, failures, provider freshness and model cost per run. Set budgets and enforce request limits independently. Verify backup restore and rollback to the last model and dataset pair. Disable live ingestion if stale or inconsistent. Do not expose unfinished pilots as emergency services.

**Business proof**  Interview three maintenance leads and two fleet dispatchers as a starting target. Ask for their last rain-event log, actual decisions, staff hours, disruption evidence and budget owner. Time the current process against the proposed one. Record confirmed useful inspections per three visits, minutes to produce a plan and cost to operate per event. Compare the agent with the same dashboard using templates. Keep ADK where it demonstrably improves task completion or decision quality. Seek a scoped paid pilot before quoting recurring revenue. If no customer can act on the ranking, reconsider the decision or buyer.

## 10. Longer horizon and change control

| Upgrade | Evidence required first | What becomes possible |
|---|---|---|
| Surveyed drainage and [EPA SWMM](https://www.epa.gov/water-research/storm-water-management-model-swmm) | Invert levels, dimensions, inlets, outfalls, calibrated flow and rainfall | Test network capacity, surcharge and backwater |
| 2D surface simulation such as SFINCS | Surveyed terrain, barriers, boundary conditions, tide where relevant and observed depths | Validate flood depth and timing. Audit every exchange with SWMM to prevent double counting |
| Traffic assignment or SUMO | Counts, demand, signal timing and speed observations | Study secondary congestion and rerouting |
| Rainwater storage network | Verified roof areas, available tanks and connection paths | Compare interception upstream of problem sites |
| Mosque greywater or recharge feasibility | Separate water-quality, treatment, soil and hydrogeological assessment with qualified review | Investigate reuse separately from storm runoff. No direct recharge recommendation |
| Wider Karachi rollout | Replication on unseen corridors, operator sign-off, monitoring and funding | Expand by catchment and transport network, preserving local evidence |

**Version policy**  This file controls scope, equations, definitions and tests. OpenAPI is its generated implementation contract after review. Record a decision ID, rationale, affected tests and migration for every accepted change. Major versions change meaning or break clients, minor versions add compatible features, patches fix wording or bugs. Preserve previous outputs with their original model and data versions. If code and specification disagree, reproduce the discrepancy and resolve it before presenting results.

**Initial decisions**  D01 one corridor and one inspection question. D02 Google Antigravity owns frontend only. D03 terrain screening and water balance precede hydraulic claims. D04 road disruption is independently specified. D05 one optional ADK agent. D06 field reports are verification evidence. D07 no transit marketplace or tanker queue.

**First commit**  Add this document, both fixture files and the toy graph. Run T01 and the hand calculations in T04–T07. Start U and B from the same copy. The first vertical slice is complete when the dashboard displays both cases and exports a replayable comparison without internet access.
