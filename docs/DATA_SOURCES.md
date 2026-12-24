# Data sources and prerequisite register

Phase Zero inventory for the [Karachi pilot](SCIENTIFIC_METHOD.md). Status is based on the starter repository and the public documentation checks below, not inspection of private credentials or an attempt to acquire data. **Unknown** means not verified, not necessarily absent. Do not commit secrets or restricted raw data.

## What is verified

- The repository contains synthetic requests, results and an abstract toy graph, not georeferenced pilot data. The starter explicitly describes its coordinates as abstract and its application and geographic data as not yet built. The offline example check is recorded in [VALIDATION.md](VALIDATION.md).
- The public [Earth Engine NASADEM catalog](https://developers.google.com/earth-engine/datasets/catalog/NASA_NASADEM_HGT_001) describes a 30 m elevation band, in metres, with merged heights relative to the EGM96 geoid. This describes the product, **not** a verified export or its fitness at the pilot site. Confirm metadata for every acquired product.
- The [OSMnx user reference](https://osmnx.readthedocs.io/en/stable/user-reference.html) describes directed multigraph edges indexed by `(u,v,key)` and recommends projected coordinates for accurate nearest-edge calculations. This does not verify local road completeness.

Context7 is not available among this task's tools; the two narrowly scoped facts above were checked against official catalog/library documentation instead. Other provider access, terms and coverage below remain to be verified for the intended use; no provider data or credentials were obtained.

## Required inputs and evidence

| Input | Intended role and minimum record | Status and action |
|---|---|---|
| Corridor, upstream boundary and detours | Reviewed polygon, catchment/outlet IDs and road analysis extent; start with 2 km margin, expand and flag clipped inflows/detours | Unknown: no reviewed geographic pilot layer in starter. Reviewer must establish it. |
| DEM: [NASADEM](https://developers.google.com/earth-engine/datasets/catalog/NASA_NASADEM_HGT_001) or reviewed local survey | Topographic screening, original raster, void mask, grid, horizontal/vertical CRS, capture date, resolution and uncertainty | Unknown: local export, coverage, licensing for planned access and suitability. Approx. 30 m cannot resolve curbs, inlets or underpasses; use survey only with reconciled datum. |
| [Dynamic World](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) or reviewed land cover | Pre-event land-cover proxy, dates, valid-pixel coverage, class probabilities and native resolution | Unknown: local coverage, snapshot and usable coefficient evidence. Land cover is not measured imperviousness or a calibrated runoff coefficient. |
| Rain inputs: manual scenario, [forecast](https://open-meteo.com/en/docs), [historical reanalysis](https://open-meteo.com/en/docs/historical-weather-api), or gauge | Interval start and duration, depth in mm, coverage, valid/retrieval times, source kind, location/resolution and uncertainty | Unknown: local series, station access and terms. A forecast, reanalysis and measured gauge are distinct; never invent an hourly profile from a daily total. Manual storms are scenarios, not observations. |
| [OSM](https://www.openstreetmap.org/copyright) roads / [OSMnx](https://osmnx.readthedocs.io/en/stable/user-reference.html) | Versioned directed graph, geometry, edge IDs, speeds and provenance; review one-ways, bridges, tunnels and turns | Unknown: reviewed local extract and network completeness. Attribute © OpenStreetMap contributors, check ODbL obligations and provider terms. Label assumed speeds. |
| Drainage, roofs and storage | Reviewed inlets/outfalls, capacity or explicit scenario, roof connections, storage and hydraulic constraints | Unknown: local measurements and permissions. Never infer capacity from a mapped channel; no numeric capacity default for real sites. |
| Evaluation and mobility records | Time-stamped positive **and** negative site reviews, location accuracy and source; representative OD pairs, direction, mode, period, independently observed trips and optional counts | Unknown: partners, access and suitable observations. A news mention or traffic congestion does not establish a specific flooded inlet; do not infer negative observations from silence. |

## Credentials and service access

| Service | Prerequisite | Current task status / fallback |
|---|---|---|
| Earth Engine | Eligible access, registered Cloud project and authentication; verify [access and terms](https://developers.google.com/earth-engine/guides/noncommercial_tiers) | Credential, project registration and eligibility **unknown**; a cached licensed export or synthetic grid is the fallback. |
| Google Maps JavaScript | Browser API key restricted to approved origins and API, appropriate project/billing | Key and billing **unknown**; optional only. Render local vector layers offline; do not cache Google tiles for offline use. |
| Gemini / ADK | Server-side credentials, supported model, quota and applicable terms | Credentials, quota and terms **unknown**; optional deterministic summary remains available. |
| Open-Meteo and OSM acquisition | Check current provider terms, quotas, attribution and any applicable commercial access requirements | Entitlement and deployment suitability **unknown**; cache a permitted snapshot or use manual/synthetic inputs. No live access is required for the offline demo. |
| Hosted infrastructure | Project, billing, regional availability, service identities and secret storage | All **unknown**; local offline execution is the initial target. |

No credential was requested, tested, obtained or stored in Phase Zero. Unknown access must not be reported as verified missing.

## Provenance and handling

For every immutable input snapshot record source URI and license/permission, dataset/version, acquisition and valid times, geographic coverage, native resolution, horizontal CRS and vertical datum where applicable, units, uncertainty/quality, missingness, checksum and transformation script/version. Keep original data and distinguish acquisition time from observation time. Record output model version, inputs, transformations, assumptions, warnings and code revision; use a random seed if applicable. Resampling to a finer grid does not add terrain or rainfall detail. Restrict identifiable field material; maintain review history and never overwrite an observation with a model result.
