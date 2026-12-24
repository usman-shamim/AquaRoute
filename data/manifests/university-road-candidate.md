# University Road provisional core — unreviewed

The review artifact is a separate, provisional two-carriageway core. It is not enabled in the app and must remain off the pilot map until human review. It contains OSM ways `522829210` and `522829211`, trimmed to their recorded endpoints. PBF topology shows these endpoints are Hasan-side nodes `1867146917` and `970097053`, and NIPA-side nodes `286402707` and `970097427`; the ways are connected only through their respective, opposite one-way carriageways. The named Hasan Square node `1867146960` is on a separate connector structure, not an endpoint of either selected way.

- Separate review artifact: `/home/usman/Projects/AquaRoute/firstmate/data/aq-osm-fix/university-road-provisional.geojson` (outside Git).
- Preserved source: `/home/usman/Projects/AquaRoute/firstmate/data/aq-osm/university-road-unreviewed.geojson`.
- Frozen source: Geofabrik Pakistan snapshot 2026-12-23, SHA-256 `b7670def5edc1d09da22f18e0c3feeba4fa7fb84b6e8699e36744e7b76eaebfa`; © OpenStreetMap contributors, ODbL 1.0.
- Provisional bounds: west 67.0751543, south 24.902255, east 67.0900598, north 24.9124806. This is the bounding box of the retained source-node endpoints and coordinates, not a certified corridor boundary.
- Compared with the 17-way input: 15 non-core ways removed, and the two continuous opposed one-way carriageways retained. The previous extents were W 67.0709482–E 67.1029316, S 24.8996342–N 24.9221909.
- No unnamed links are added: available topology does not establish which Hasan/NIPA connector links belong to this corridor. Reviewer decisions: choose the Hasan boundary semantics, choose the NIPA terminal nodes, inspect whether links to named Hasan/NIPA junctions should be included, and verify the corridor against permitted current evidence.

Do not use as routeable, surveyed, safe, accurate, or approved geometry. Redistribution must satisfy ODbL attribution, share-alike and availability obligations.
