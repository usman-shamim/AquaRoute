# Conditional mobility engine

`analyze(edges, trips, dataset_version=..., closed_edge_ids=..., delays_s=...)` evaluates fixed directed sample trips against explicit hypothetical disruptions. `Edge` contains an opaque dataset-scoped ID, directed `(u, v, key)`, positive length in metres and positive speed in km/h; mark imputed speeds. `Trip` contains an ID, snapped graph nodes, optional observed trip count and critical flag. The caller supplies and freezes the dataset, OD set, mode and period, validates snaps and records their provenance. The toy graph's costs are already seconds: use a 3.6 km/h speed and treat each cost as a length solely for the synthetic example.

Results preserve dataset and edge IDs, paths and seconds, distinguish initially unreachable trips from newly lost access, and return null for unknown weighted vehicle-hours. Vehicle-hours only sum still-connected pairs, and are unavailable if any initially reachable pair lacks a weight. Lost trips have no quantified delay. Results are conditional sample trips, not traffic assignment, safe navigation or observed closures; review network extent and turn restrictions.

`identify_exposure` intersects caller-supplied road geometries and footprint using their `intersection()` and `length` interfaces (for example, Shapely). Inputs must already share a reviewed metric CRS. It reports positive overlap lengths and exact directed identity with supplied evidence and level; review bridges, tunnels, grade separation and alignment. It never closes roads or infers exposure from water volume. The caller owns spatial input validation, provenance and CRS transformations. The abstract fixture has no geography.

Run from the repository root: `python3 -m pytest engines/mobility/test_engine.py`.
