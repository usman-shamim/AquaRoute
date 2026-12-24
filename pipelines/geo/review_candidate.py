"""Build a provisional Hasan Square–NIPA OSM review candidate."""
import json
from pathlib import Path

# Evidence-based boundary proposals: named Hasan Square node on the southbound
# carriageway; mainline endpoint nodes immediately before the NIPA interchange.
BOUNDARIES = {"hasan_carriageway_a": 1867146917, "hasan_carriageway_b": 970097053,
              "nipa_carriageway_a": 286402707, "nipa_carriageway_b": 970097427}
MAINLINE = {522829210, 522829211}


def build(source):
    data = json.loads(Path(source).read_text(encoding="utf-8"))
    features = []
    for feature in data["features"]:
        if feature["properties"]["osm_way_id"] not in MAINLINE:
            continue
        coords = feature["geometry"]["coordinates"]
        features.append({"type": "Feature", "properties": dict(feature["properties"]),
                         "geometry": {"type": "LineString", "coordinates": coords}})
    return {"type": "FeatureCollection", "metadata": {
        "review_status": "provisional-unreviewed", "source": data["metadata"]["source"],
        "source_sha256": data["metadata"]["source_sha256"],
        "attribution": data["metadata"]["attribution"], "license": data["metadata"]["license"],
        "provisional_boundary_nodes": BOUNDARIES,
        "outstanding_decisions": ["Confirm Hasan Square boundary: node 1867146960 versus the paired carriageway junction.",
          "Confirm NIPA boundaries: these mainline endpoints precede the interchange; select final corridor cut nodes.",
          "Inspect unnamed junction links; none added because reviewed endpoint-to-endpoint relevance is unresolved.",
          "Confirm whether the short Hasan-side connector/node structure belongs in the corridor."],
        "warnings": ["No human approval; not for pilot map.", "Provisional boundaries are not certified geometry."]},
        "features": features}


def validate(data):
    assert len(data["features"]) == 2
    ids = {f["properties"]["osm_way_id"] for f in data["features"]}
    assert ids == MAINLINE
    for f in data["features"]:
        assert len(f["geometry"]["coordinates"]) >= 2
        assert all(-180 <= x <= 180 and -90 <= y <= 90 for x, y in f["geometry"]["coordinates"])


def main():
    import argparse
    p = argparse.ArgumentParser()
    p.add_argument("source", type=Path); p.add_argument("output", type=Path)
    a = p.parse_args(); result = build(a.source); validate(result)
    a.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__": main()
