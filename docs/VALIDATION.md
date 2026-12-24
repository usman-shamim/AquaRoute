# Validation and acceptance gates

[AQUAROUTE.md](AQUAROUTE.md) §9 controls acceptance. These are executable targets for future modules, not claims that those modules exist. The [scientific method](SCIENTIFIC_METHOD.md) states assumptions; [data sources](DATA_SOURCES.md) records prerequisites.

## Verified now

`python3 tests/check_examples.py` passed on Python 3.14.11 in this worktree: synthetic water balance, duration, storage, dry case, detour and lost access. The README requests Python 3.11; that version was not verified here. The script checks arithmetic and selected fixture values only; it does **not** validate schemas, geospatial processing, production engines, peak over multiple steps, real data, accuracy or the full acceptance suite.

## Deterministic module gates

Run offline with versioned fixtures, fixed seeds if used and stable ordering. Preserve failing inputs and residuals. Numbers below are synthetic only.

| Module | Required pass condition |
|---|---|
| Input and provenance | Reject negative/non-finite rainfall, nonpositive duration, coefficients outside [0,1], invalid units, gaps, unknown edges and mixed dataset versions. Zero storm is valid. Null capacity is runoff-only and must not produce invented remaining water. Preserve source kind and all assumptions. |
| Terrain | On 30 m cells with centre 20 m, east 18 m, south 17 m, southeast 14 m and others higher, select southeast: `6/(30*sqrt(2)) > 3/30`. Flat bowl routes deterministically, retains positive original-surface storage and conserves assigned area. A void is not a drain; boundary effects are flagged; no flow-direction cycles. Nested basins must be handled explicitly or excluded and flagged. |
| Water | Each synthetic test has absolute domain balance residual ≤ `max(0.000001 m³, 0.000001 * total input m³)`. Baseline 50 mm / 60 min, 10,000 m², C=0.8, storage 500 m³, capacity 0.05 m³/s and dry start gives runoff 400, drained 180, end ponding 220 m³; capacity 0.09 gives 76 m³; 30 min at original capacity gives 310 m³. No spill in these cases. Dry start and zero rain yields zero. |
| Storage and time | In the specified **one-step** case, capture 50 m³ at storm start reduces baseline end ponding to 170 m³; capture cannot exceed connected supply or empty capacity. Test partial final timesteps, rainfall increments exactly once, upstream spill once, distinct peak/end, no second infiltration deduction and timestep sensitivity. Results need not match one-step approximations at finer steps. |
| Mobility | Toy A→D changes 900 to 1,200 seconds when directed edge `bd` is removed; removing both `bd` and `cd` gives null scenario time and one newly lost pair. Test initially unreachable pairs, one-way and parallel edges, bridge exclusion, missing speed and missing trip weights (null vehicle-hours). No automatic closure from exposure. |
| Integration | Capacity-only comparison reports end ponding −144 m³ and detour change 0 seconds under the same closure. Test matching storm, geography, initial state and OD set, and reject incompatible baselines. Recompute combined interventions, keep nulls distinct from zeros, and reproduce offline exports with provenance. |

Also satisfy source-of-truth T01 and T08–T10: contract and idempotency checks, accessible fixture-labelled UI, offline provider failure and export, and grounded read-only advisor or deterministic fallback. These checks remain **not run**.

## Evidence and model evaluation gates

1. Before scoring, freeze model/version, candidate sites, data cutoffs, event windows, thresholds, matching radius tied to observation precision, and OD pairs. Keep pre-event inputs separate from later evidence; distinguish retrospective reconstruction from an actual pre-event forecast. Reserve a later unseen event for prospective evaluation.
2. Register each observation with condition, source, time window, coordinates and precision, reviewer and uncertainty. Separate flooded/dry, road open/closed, drainage condition, rainfall measurement, forecast and reanalysis; an unreported site is not a negative. Keep contradictory reports for review. Synthetic data never enters observed denominators.
3. Compare elevation-only, contributing-area-only, complaint frequency where available, and full approach on the same reviewed sites. Report top-three hits, reviewed coverage, false alarms, misses and denominators; calculate precision, recall and F1 only with adequate positive and negative verification. With positive-only reports, report matches and unverified cases instead.
4. Compare conditional travel times with independent observed trips matched by time, direction and mode. Report sample size, mean absolute error in minutes and lost-access classification where observable. Do not call hypothetical closure effects measured benefits.
5. Publish uncertainty cases, failure cases, missing inputs and baseline comparisons even when the simpler baseline wins. Without reliable negatives or observed trips, release only a clearly labelled technical demo and evidence gap list; accuracy, operational readiness and causal benefits remain unverified.
