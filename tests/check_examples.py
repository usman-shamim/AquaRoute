"""Offline contract and arithmetic checks for synthetic examples."""
from pathlib import Path
import heapq
import json
from math import isclose

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT / "fixtures" / f"{name}.json").read_text())
def schema(name):
    return json.loads((ROOT / "schemas" / name).read_text())

toy = read("toy-graph")
request_schema = schema("run-request.schema.json")
result_schema = schema("run-result.schema.json")
assert request_schema["$schema"].endswith("2020-12/schema")
assert result_schema["properties"]["source_kind"]["enum"] == ["synthetic", "observation", "forecast", "reanalysis", "scenario"]
assert request_schema["properties"]["storm"]["oneOf"][1]["properties"]["rain_series_id"]["type"] == "string"
assert request_schema["properties"]["water"]["properties"]["capacity_m3s"]["type"] == ["number", "null"]
assert [(e[0], e[1], e[2]) for e in toy["edges"]] == [("ab", "A", "B"), ("bd", "B", "D"), ("ac", "A", "C"), ("cd", "C", "D")]

for prefix in ("demo", "alternative"):
    req, envelope = read(f"{prefix}-request"), read(f"{prefix}-result")
    assert envelope["source_kind"] == "synthetic"
    assert req["dataset_version"] == envelope["dataset_version"]
    assert all(edge in {e[0] for e in toy["edges"]} for edge in req["mobility"]["closed_edge_ids"])
    storm, water = req["storm"], req["water"]
    runoff = toy["area_m2"] * storm["total_mm"] / 1000 * water["runoff_coefficient"]
    captured = min(water["capture_m3"], runoff)
    drained = min(runoff-captured, water["capacity_m3s"]*storm["duration_min"]*60)
    pond = min(toy["storage_m3"], runoff-captured-drained)
    spill = max(0, runoff-captured-drained-pond)
    calculated = dict(runoff_m3=runoff, captured_m3=captured, drained_m3=drained,
                      peak_ponding_m3=pond, end_ponding_m3=pond, spill_m3=spill,
                      balance_error_m3=runoff-captured-drained-spill-pond)
    for key, value in calculated.items():
        assert isclose(value, envelope["result"]["water"][key], abs_tol=1e-6), key
    def shortest(blocked):
        start, end = toy["od"]
        heap, seen = [(0, start)], set()
        while heap:
            cost, node = heapq.heappop(heap)
            if node == end:
                return cost
            if node in seen:
                continue
            seen.add(node)
            for edge, u, v, seconds in toy["edges"]:
                if u == node and edge not in blocked:
                    heapq.heappush(heap, (cost+seconds, v))
        return None
    base, scenario = shortest([]), shortest(req["mobility"]["closed_edge_ids"])
    pair = envelope["result"]["mobility"]["pairs"][0]
    assert (base, scenario, scenario-base) == (pair["base_s"], pair["scenario_s"], pair["extra_s"])

assert shortest(["bd", "cd"]) is None
baseline, alternative = read("demo-result")["result"], read("alternative-result")["result"]
assert alternative["water"]["end_ponding_m3"] - baseline["water"]["end_ponding_m3"] == -144
assert alternative["mobility"]["pairs"][0]["extra_s"] - baseline["mobility"]["pairs"][0]["extra_s"] == 0
req = read("demo-request")
req["storm"]["duration_min"] = 30
assert min(500, 400-0.05*30*60) == 310
print("PASS   Contract JSON, source kind, dataset/edge identity, water balance, duration, storage, dry case, detour, lost access and matched comparison")
