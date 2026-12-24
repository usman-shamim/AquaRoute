"""Deterministic static routing; exposure never changes road state."""

from dataclasses import dataclass
from heapq import heappop, heappush
from math import isfinite


@dataclass(frozen=True)
class Edge:
    id: str
    u: str
    v: str
    key: str
    length_m: float
    speed_kmh: float
    speed_imputed: bool = False


@dataclass(frozen=True)
class Trip:
    id: str
    origin: str
    destination: str
    trips: float | None = None
    critical: bool = False


def _number(value, *, positive=False):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not isfinite(value):
        raise ValueError("values must be finite numbers")
    if value < 0 or (positive and value == 0):
        raise ValueError("values must be positive" if positive else "values must be nonnegative")
    return value


def _edges(edges):
    result = {}
    identities = set()
    for edge in edges:
        if not all(isinstance(x, str) and x for x in (edge.id, edge.u, edge.v, edge.key)):
            raise ValueError("edge id, nodes and key must be nonempty strings")
        identity = (edge.u, edge.v, edge.key)
        if edge.id in result or identity in identities:
            raise ValueError("edge IDs and directed identities must be unique")
        _number(edge.length_m, positive=True)
        _number(edge.speed_kmh, positive=True)
        result[edge.id] = edge
        identities.add(identity)
    return result


def identify_exposure(edges, road_geometries, footprint, *, evidence, level):
    """Intersect projected metric geometries; returned overlaps are not closures.

    Geometries must support intersection() and length (e.g. Shapely). Caller
    supplies a reviewed common metric CRS, evidence, and ponding level. Review
    grade separation, bridges, tunnels and alignment before interpreting overlaps.
    """
    by_id = _edges(edges)
    if not evidence or level is None:
        raise ValueError("exposure evidence and level are required")
    if set(road_geometries) - by_id.keys():
        raise ValueError("unknown road geometry edge ID")
    result = []
    for edge_id in sorted(road_geometries):
        length = road_geometries[edge_id].intersection(footprint).length
        _number(length)
        if length > 0:
            edge = by_id[edge_id]
            result.append({"edge_id": edge_id, "u": edge.u, "v": edge.v,
                           "key": edge.key, "overlap_m": length,
                           "evidence": evidence, "level": level})
    return result


def _shortest(edges, origin, destination, closed, delays):
    adjacency = {}
    for edge in edges.values():
        if edge.id not in closed:
            adjacency.setdefault(edge.u, []).append(edge)
    queue = [(0.0, (), origin)]
    best = {origin: (0.0, ())}
    while queue:
        cost, path, node = heappop(queue)
        if best.get(node) != (cost, path):
            continue
        if node == destination:
            return cost, list(path)
        for edge in sorted(adjacency.get(node, ()), key=lambda e: e.id):
            candidate = (cost + edge.length_m / (edge.speed_kmh / 3.6) + delays.get(edge.id, 0), path + (edge.id,))
            if edge.v not in best or candidate < best[edge.v]:
                best[edge.v] = candidate
                heappush(queue, (*candidate, edge.v))
    return None, None


def analyze(edges, trips, *, dataset_version, closed_edge_ids=(), delays_s=None):
    """Run independent hypothetical closures/delays against fixed directed trips.

    ``pairs`` contains initially reachable trips; ``initially_unreachable`` lists
    the rest. A missing weight on any reachable trip makes vehicle-hours unknown.
    """
    if not isinstance(dataset_version, str) or not dataset_version:
        raise ValueError("dataset_version is required")
    by_id = _edges(edges)
    closed = set(closed_edge_ids)
    delays = dict(delays_s or {})
    if (closed | delays.keys()) - by_id.keys():
        raise ValueError("unknown disruption edge ID for dataset")
    for delay in delays.values():
        _number(delay)
    nodes = {node for edge in by_id.values() for node in (edge.u, edge.v)}
    pairs, unreachable, ids = [], [], set()
    weighted_seconds = 0.0
    weights_known = True
    lost = critical_lost = 0
    for trip in trips:
        if not all(isinstance(x, str) and x for x in (trip.id, trip.origin, trip.destination)) or trip.id in ids:
            raise ValueError("trip IDs must be unique and trip nodes nonempty strings")
        ids.add(trip.id)
        if trip.origin not in nodes or trip.destination not in nodes:
            raise ValueError("trip nodes must be present in the graph")
        if trip.trips is not None:
            _number(trip.trips)
        base, base_path = _shortest(by_id, trip.origin, trip.destination, set(), {})
        if base is None:
            unreachable.append(trip.id)
            continue
        scenario, scenario_path = _shortest(by_id, trip.origin, trip.destination, closed, delays)
        extra = None if scenario is None else scenario - base
        if scenario is None:
            lost += 1
            critical_lost += int(trip.critical)
        elif trip.trips is not None:
            weighted_seconds += trip.trips * extra
        if trip.trips is None:
            weights_known = False
        pairs.append({"id": trip.id, "base_s": base, "scenario_s": scenario,
                      "extra_s": extra, "base_edge_ids": base_path,
                      "scenario_edge_ids": scenario_path})
    return {"dataset_version": dataset_version, "pairs": pairs,
            "initially_unreachable": unreachable, "lost_pairs": lost,
            "critical_lost_pairs": critical_lost,
            "vehicle_hours": weighted_seconds / 3600 if weights_known and pairs else None,
            "warnings": ["Road disruptions are independent hypothetical assumptions, not exposure or closures in the field.",
                         "Static sample-trip routes are not congestion estimates or safe navigation; check network extent and turn restrictions."] +
                        (["One or more road speeds are imputed."] if any(e.speed_imputed for e in by_id.values()) else [])}
