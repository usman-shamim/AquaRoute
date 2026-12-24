import unittest

from engines.water import simulate


class WaterTests(unittest.TestCase):
    def basin(self, **changes):
        return {"id": "a", "area_m2": 10000, "runoff_coefficient": 0.8,
                "storage_m3": 500, "capacity_m3s": 0.05, **changes}

    def test_canonical(self):
        for duration, capacity, expected in ((3600, .05, 220), (3600, .09, 76), (1800, .05, 310)):
            result = simulate([(duration, 50)], [self.basin(capacity_m3s=capacity)], duration)["basins"]["a"]
            self.assertAlmostEqual(result["runoff_m3"], 400)
            self.assertAlmostEqual(result["end_ponding_m3"], expected)
            self.assertAlmostEqual(result["balance_error_m3"], 0)
        result = simulate([(3600, 50)], [self.basin(capture_m3=50, connected_roof_area_m2=10000)], 3600)["basins"]["a"]
        self.assertAlmostEqual(result["end_ponding_m3"], 170)

    def test_dry_and_unknown(self):
        self.assertEqual(simulate([(60, 0)], [self.basin()], 60)["basins"]["a"]["end_ponding_m3"], 0)
        result = simulate([(60, 50)], [self.basin(capacity_m3s=None)], 60)
        self.assertEqual(result["basins"]["a"]["runoff_m3"], 400)
        self.assertIsNone(result["basins"]["a"]["balance_error_m3"])
        self.assertTrue(result["warnings"])

    def test_overflow_transfer(self):
        a = self.basin(storage_m3=10, capacity_m3s=0, receiver="b")
        b = self.basin(id="b", area_m2=0, storage_m3=100, capacity_m3s=0)
        result = simulate([(60, 50)], [b, a], 60)["basins"]
        self.assertAlmostEqual(result["a"]["spill_m3"], 390)
        self.assertAlmostEqual(result["b"]["spill_m3"], 290)
        for basin in result.values():
            self.assertAlmostEqual(basin["balance_error_m3"], 0)

    def test_multistep_partial_and_peak(self):
        result = simulate([(60, 50), (70, 0)], [self.basin()], 60)["basins"]["a"]
        self.assertEqual(result["runoff_m3"], 400)
        self.assertAlmostEqual(result["peak_ponding_m3"], 397)
        self.assertAlmostEqual(result["end_ponding_m3"], 393.5)
        self.assertAlmostEqual(result["balance_error_m3"], 0)

    def test_capture_limited_and_validation(self):
        result = simulate([(60, 50)], [self.basin(capture_m3=100, connected_roof_area_m2=100)], 60)["basins"]["a"]
        self.assertEqual(result["captured_m3"], 4)
        for rain in ([(-1, 2)], [(60, float("nan"))]):
            with self.assertRaises(ValueError):
                simulate(rain, [self.basin()], 60)
        with self.assertRaises(ValueError):
            simulate([(60, 1)], [self.basin(receiver="missing")], 60)
        with self.assertRaises(ValueError):
            simulate([(60, 1)], [self.basin(receiver="a")], 60)


if __name__ == "__main__":
    unittest.main()
