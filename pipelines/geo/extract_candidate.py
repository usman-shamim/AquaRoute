#!/usr/bin/env python3
"""Extract unreviewed named OSM ways from a locally supplied Pakistan PBF."""
import argparse
import hashlib
import json
from pathlib import Path

import osmium

# A search window, not reviewed corridor boundaries. Whole intersecting ways are retained.
BBOX = (67.071, 24.900, 67.098, 24.919)
NAME = "یونیورسٹی روڈ"
LANDMARKS = {1867146960, 5112921417, 253626696, 1869081017, 5112921419}


class Extract(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.features = []
        self.landmarks = []

    def node(self, node):
        if node.id in LANDMARKS:
            self.landmarks.append({"id": node.id, "name": node.tags.get("name"),
                                   "coordinates": [node.lon, node.lat]})

    def way(self, way):
        if way.tags.get("name") != NAME or way.tags.get("highway") != "primary":
            return
        coords = [[node.lon, node.lat] for node in way.nodes]
        west, south, east, north = BBOX
        if not any(west <= x <= east and south <= y <= north for x, y in coords):
            return
        self.features.append({"type": "Feature", "properties": {
            "osm_way_id": way.id, "name": NAME, "highway": "primary",
            "start_node_id": way.nodes[0].ref, "end_node_id": way.nodes[-1].ref,
        }, "geometry": {"type": "LineString", "coordinates": coords}})


def validate(data):
    assert data["type"] == "FeatureCollection" and data["features"]
    meta = data["metadata"]
    assert meta["review_status"] == "unreviewed" and meta["source"] and meta["source_sha256"]
    assert meta["crs"] == "WGS84 longitude, latitude" and meta["landmarks"]
    ids = set()
    for feature in data["features"]:
        props = feature["properties"]
        assert isinstance(props["osm_way_id"], int) and props["osm_way_id"] > 0
        assert props["osm_way_id"] not in ids
        ids.add(props["osm_way_id"])
        coords = feature["geometry"]["coordinates"]
        assert feature["geometry"]["type"] == "LineString" and len(coords) >= 2
        assert all(len(p) == 2 and -180 <= p[0] <= 180 and -90 <= p[1] <= 90 for p in coords)
    assert ids == set(meta["way_ids"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("pbf", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--acquired", required=True, help="UTC acquisition date")
    args = parser.parse_args()
    digest = hashlib.sha256()
    with args.pbf.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    if digest.hexdigest() != "b7670def5edc1d09da22f18e0c3feeba4fa7fb84b6e8699e36744e7b76eaebfa":
        parser.error("PBF does not match the recorded Geofabrik snapshot")
    handler = Extract()
    handler.apply_file(str(args.pbf), locations=True)
    handler.features.sort(key=lambda f: f["properties"]["osm_way_id"])
    handler.landmarks.sort(key=lambda landmark: landmark["id"])
    data = {"type": "FeatureCollection", "metadata": {
        "review_status": "unreviewed", "crs": "WGS84 longitude, latitude",
        "source": "https://download.geofabrik.de/asia/pakistan/pakistan-261223.osm.pbf",
        "source_sha256": digest.hexdigest(), "acquired_utc": args.acquired,
        "attribution": "© OpenStreetMap contributors", "license": "ODbL 1.0",
        "search_bbox_wsen": BBOX, "landmarks": handler.landmarks,
        "way_ids": [f["properties"]["osm_way_id"] for f in handler.features],
        "warnings": ["Unreviewed search window, not confirmed corridor boundaries.",
                     "Whole ways can extend beyond the window; unnamed ways and junction links are excluded.",
                     "Gaps, connectivity, carriageways, junctions and endpoint locations require human review."],
    }, "features": handler.features}
    validate(data)
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    validate(json.loads(args.output.read_text(encoding="utf-8")))
    print(f"Validated {len(handler.features)} ways: {args.output}")


if __name__ == "__main__":
    main()
