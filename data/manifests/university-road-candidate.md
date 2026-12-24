# University Road candidate — unreviewed

This is a **candidate for human review only**. It is not enabled in the app and is not evidence of flooding, road safety, route accuracy, or reviewed geometry.

- Source: [Geofabrik Pakistan snapshot, 2026-12-23](https://download.geofabrik.de/asia/pakistan/pakistan-261223.osm.pbf); acquired 2026-12-24 UTC (exact time not recorded). The supplier's [checksum](https://download.geofabrik.de/asia/pakistan/pakistan-261223.osm.pbf.md5) was verified against MD5 `8e0b3e910874ced6204aa83aca751d15`. Source SHA-256: `b7670def5edc1d09da22f18e0c3feeba4fa7fb84b6e8699e36744e7b76eaebfa`.
- Data © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/); [attribution guidance](https://www.openstreetmap.org/copyright). Redistribution of the database or a derivative must comply with ODbL attribution, share-alike and availability obligations. Confirm intended delivery and obligations before distributing. The raw candidate is not committed.
- Local artifact: `/home/usman/Projects/AquaRoute/firstmate/data/aq-osm/university-road-unreviewed.geojson`; SHA-256 `426088661d40abdfcdffb80be2d62885286f2352b6592536d35c1a8fd4c51ecf`. GeoJSON coordinates are WGS84 longitude, latitude.
- Selection: OSM primary ways with exact Urdu name `یونیورسٹی روڈ` containing a node inside the search box west 67.071, south 24.900, east 67.098, north 24.919. Whole ways are retained, not clipped; their actual extent is west 67.0709482, south 24.8996342, east 67.1029316, north 24.9221909. This is not verified corridor coverage; unnamed segments, junction links and ways crossing the box without a node inside are excluded.
- Way IDs: `10379403, 26153461, 26154039, 522829197, 522829200, 522829201, 522829202, 522829203, 522829204, 522829205, 522829207, 522829210, 522829211, 522831252, 522831253, 523699619, 523699634`. Each feature records source endpoint node IDs. Source landmark nodes near Hasan Square (`1867146960`, `5112921417`) and NIPA (`253626696`, `1869081017`, `5112921419`) are included as metadata, not asserted corridor endpoints.

## Reproduce

Use Python with `osmium==4.4.0` installed in an isolated environment. Supply the verified PBF and an output path **outside Git**:

```sh
python pipelines/geo/extract_candidate.py /path/to/pakistan-261223.osm.pbf /path/outside/git/candidate.geojson --acquired 2026-12-24
```

The script checks the source SHA-256, validates coordinates, IDs and candidate metadata, and reparses its output. It does not fetch data or use credentials. The pinned snapshot may later disappear from the provider; preserve a lawful source copy for reproducibility.

## Reviewer checklist

1. Confirm which mapped Hasan Square and NIPA features define the intended boundaries; trim or replace ways only after review.
2. Inspect both carriageways and identify gaps, excluded unnamed roads, junction links, overpasses and possible extra ways outside the corridor.
3. Check connectivity and OSM node identities against current permitted sources; do not assume a line crossing is a junction.
4. Record review evidence, outstanding uncertainty, data version, licensing and any corrections before downstream use. No operational use is authorized by this candidate.
