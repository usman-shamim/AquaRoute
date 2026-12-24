import json
from pathlib import Path

import pytest

from engines.mobility import Edge, Trip, analyze, identify_exposure


ROOT = Path(__file__).resolve().parents[2]


def toy_edges():
    graph = json.loads((ROOT / "fixtures/toy-graph.json").read_text())
    return [Edge(edge_id, u, v, "0", seconds, 3.6)
            for edge_id, u, v, seconds in graph["edges"]]


def test_canonical_fixture_and_disconnection():
    expected = json.loads((ROOT / "fixtures/demo-result.json").read_text())["result"]["mobility"]
    result = analyze(toy_edges(), [Trip("ad", "A", "D")], dataset_version="fixture-1", closed_edge_ids=["bd"])
    for key, value in expected["pairs"][0].items():
        assert result["pairs"][0][key] == value
    assert result["pairs"][0]["scenario_edge_ids"] == ["ac", "cd"]
    assert result["lost_pairs"] == expected["lost_pairs"]
    assert result["vehicle_hours"] is None
    disconnected = analyze(toy_edges(), [Trip("ad", "A", "D", critical=True)], dataset_version="fixture-1", closed_edge_ids=["bd", "cd"])
    assert disconnected["pairs"][0]["scenario_s"] is None
    assert disconnected["pairs"][0]["extra_s"] is None
    assert disconnected["lost_pairs"] == disconnected["critical_lost_pairs"] == 1


def test_reverse_parallel_delay_and_unreachable():
    edges = [Edge("fast", "A", "B", "0", 10, 3.6), Edge("parallel", "A", "B", "1", 15, 3.6),
             Edge("reverse", "B", "A", "0", 20, 3.6), Edge("isolated", "C", "D", "0", 1, 3.6)]
    trips = [Trip("ab", "A", "B", 12), Trip("ba", "B", "A", 4), Trip("ac", "A", "C")]
    result = analyze(edges, trips, dataset_version="v1", closed_edge_ids=["fast"])
    assert [p["scenario_s"] for p in result["pairs"]] == [15, 20]
    assert result["initially_unreachable"] == ["ac"]
    assert result["lost_pairs"] == 0
    assert result["vehicle_hours"] == pytest.approx(12 * 5 / 3600)
    delayed = analyze(edges, trips[:1], dataset_version="v1", delays_s={"fast": 6})
    assert delayed["pairs"][0]["scenario_edge_ids"] == ["parallel"]


def test_input_validation_and_deterministic_ties():
    edges = [Edge("b", "A", "B", "1", 10, 3.6), Edge("a", "A", "B", "0", 10, 3.6)]
    assert analyze(edges, [Trip("t", "A", "B")], dataset_version="v")["pairs"][0]["base_edge_ids"] == ["a"]
    for bad in [Edge("x", "A", "B", "x", 1, 0), Edge("x", "A", "B", "x", 1, float("nan"))]:
        with pytest.raises(ValueError):
            analyze([bad], [], dataset_version="v")
    with pytest.raises(ValueError):
        analyze(edges, [], dataset_version="v", closed_edge_ids=["unknown"])
    with pytest.raises(ValueError):
        analyze(edges + [Edge("c", "A", "B", "0", 1, 1)], [], dataset_version="v")
    with pytest.raises(ValueError):
        analyze(edges, [Trip("t", "missing", "missing")], dataset_version="v")


def test_exposure_is_separate_from_closure():
    class Intersection:
        length = 12

    class Road:
        def intersection(self, footprint):
            assert footprint == "projected footprint"
            return Intersection()

    edges = toy_edges()
    exposures = identify_exposure(edges, {"bd": Road()}, "projected footprint", evidence="synthetic", level=1)
    assert exposures == [{"edge_id": "bd", "u": "B", "v": "D", "key": "0", "overlap_m": 12, "evidence": "synthetic", "level": 1}]
    assert analyze(edges, [Trip("ad", "A", "D")], dataset_version="fixture-1")["pairs"][0]["scenario_s"] == 900
    with pytest.raises(ValueError):
        identify_exposure(edges, {"bad": Road()}, "projected footprint", evidence="synthetic", level=1)
