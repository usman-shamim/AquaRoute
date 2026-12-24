import json
import tempfile
import unittest
from pathlib import Path

from pipelines.geo.review_candidate import build, validate


class ReviewCandidateTest(unittest.TestCase):
    def test_keeps_only_connected_carriageway_core_and_marks_limits(self):
        source = Path(tempfile.gettempdir()) / "university-road-source.json"
        source.write_text(json.dumps({"metadata": {"source": "snapshot", "source_sha256": "abc",
            "attribution": "OSM", "license": "ODbL 1.0"}, "features": [
            {"properties": {"osm_way_id": wid}, "geometry": {"type": "LineString",
             "coordinates": [[67.0, 24.0], [67.1, 24.1]]}} for wid in (522829210, 522829211, 10379403)]}))
        candidate = build(source)
        validate(candidate)
        self.assertEqual({f["properties"]["osm_way_id"] for f in candidate["features"]}, {522829210, 522829211})
        self.assertEqual(candidate["metadata"]["license"], "ODbL 1.0")
        self.assertTrue(candidate["metadata"]["outstanding_decisions"])


if __name__ == "__main__":
    unittest.main()
