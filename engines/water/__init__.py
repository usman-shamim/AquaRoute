"""Deterministic, synthetic-only water balance screening model.

Rain intervals are (duration_s, depth_mm), contiguous from the start of the
simulation. Basin areas are square metres; capacities are cubic metres/second.
A receiver of None represents domain exit. Capture uses connected roof runoff
and storage is not reused. Results are illustrative, not a flood forecast.
"""

from math import isfinite


def _number(value, name, *, maximum=None):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not isfinite(value) or value < 0 or (maximum is not None and value > maximum):
        raise ValueError(f"invalid {name}")
    return value


def simulate(rain, basins, step_seconds):
    """Simulate contiguous rain intervals over an acyclic set of basins.

    Each basin mapping has id, area_m2, runoff_coefficient, storage_m3,
    capacity_m3s (None means unknown), and optional initial_ponding_m3,
    capture_m3, connected_roof_area_m2, receiver. The connected roof has the
    same runoff coefficient as the basin and is included in area_m2.
    """
    if isinstance(step_seconds, bool) or not isinstance(step_seconds, int) or step_seconds <= 0:
        raise ValueError("invalid step_seconds")
    if not rain or not basins:
        raise ValueError("rain and basins must not be empty")
    for duration, depth in rain:
        if isinstance(duration, bool) or not isinstance(duration, int) or duration <= 0:
            raise ValueError("invalid rain duration")
        _number(depth, "rain depth")
    by_id = {}
    for basin in basins:
        ident = basin.get("id")
        if not isinstance(ident, str) or not ident or ident in by_id:
            raise ValueError("invalid or duplicate basin id")
        for field in ("area_m2", "runoff_coefficient", "storage_m3"):
            _number(basin[field], field, maximum=1 if field == "runoff_coefficient" else None)
        for field in ("initial_ponding_m3", "capture_m3", "connected_roof_area_m2"):
            _number(basin.get(field, 0), field)
        if basin.get("connected_roof_area_m2", 0) > basin["area_m2"]:
            raise ValueError("connected roof exceeds basin area")
        if basin["capacity_m3s"] is not None:
            _number(basin["capacity_m3s"], "capacity_m3s")
        by_id[ident] = basin
    # Reject unresolved paths instead of inferring downstream water.
    order, visiting, visited = [], set(), set()
    def visit(ident):
        if ident in visiting:
            raise ValueError("cyclic receiving path; downstream inference unavailable")
        if ident in visited:
            return
        visiting.add(ident)
        receiver = by_id[ident].get("receiver")
        if receiver is not None:
            if receiver not in by_id:
                raise ValueError("unresolved receiving path; downstream inference unavailable")
            visit(receiver)
        visiting.remove(ident)
        visited.add(ident)
        order.append(ident)
    for ident in sorted(by_id):
        visit(ident)
    order.reverse()
    # Unknown capacity makes downstream water unknowable as well.
    unknown = set()
    for ident in order:
        if by_id[ident]["capacity_m3s"] is None or ident in unknown:
            unknown.add(ident)
            receiver = by_id[ident].get("receiver")
            if receiver is not None:
                unknown.add(receiver)
    results = {}
    for ident in order:
        initial = by_id[ident].get("initial_ponding_m3", 0)
        results[ident] = {"runoff_m3": 0.0, "captured_m3": 0.0, "drained_m3": 0.0, "peak_ponding_m3": initial, "end_ponding_m3": initial, "spill_m3": 0.0, "balance_error_m3": 0.0}
    incoming_total = dict.fromkeys(order, 0.0)
    # Split at both model step and rainfall interval boundaries.
    elapsed, next_step = 0, step_seconds
    interval_index, remaining = 0, rain[0][0]
    total_duration = sum(duration for duration, _ in rain)
    while elapsed < total_duration:
        seconds = min(remaining, next_step - elapsed, total_duration - elapsed)
        duration, depth = rain[interval_index]
        increment = depth * seconds / duration
        incoming = dict.fromkeys(order, 0.0)
        for ident in order:
            basin, result = by_id[ident], results[ident]
            runoff = basin["area_m2"] * increment / 1000 * basin["runoff_coefficient"]
            result["runoff_m3"] += runoff
            if ident in unknown:
                continue
            roof = basin.get("connected_roof_area_m2", 0) * increment / 1000 * basin["runoff_coefficient"]
            capture = min(roof, basin.get("capture_m3", 0) - result["captured_m3"])
            available = result["end_ponding_m3"] + runoff - capture + incoming[ident]
            drained = min(available, basin["capacity_m3s"] * seconds)
            spill = max(0.0, available - drained - basin["storage_m3"])
            ponding = available - drained - spill
            result["captured_m3"] += capture
            result["drained_m3"] += drained
            result["spill_m3"] += spill
            result["end_ponding_m3"] = ponding
            result["peak_ponding_m3"] = max(result["peak_ponding_m3"], ponding)
            receiver = basin.get("receiver")
            if receiver is not None:
                incoming[receiver] += spill
                incoming_total[receiver] += spill
        elapsed += seconds
        remaining -= seconds
        if elapsed == next_step:
            next_step += step_seconds
        if remaining == 0 and elapsed < total_duration:
            interval_index += 1
            remaining = rain[interval_index][0]
    warnings = ["Synthetic scenario; immediate runoff and uniform rainfall within intervals are assumed. Not a flood forecast.",
                "Drainage capacities are supplied scenario assumptions, not reviewed measurements.",
                "Rain interval boundaries also split model steps; results depend on timestep and require sensitivity checks."]
    for ident in order:
        result = results[ident]
        if ident in unknown:
            for field in ("captured_m3", "drained_m3", "peak_ponding_m3", "end_ponding_m3", "spill_m3", "balance_error_m3"):
                result[field] = None
            warnings.append(f"{ident}: capture, drainage, peak ponding, end ponding, spill and balance unavailable because capacity or upstream spill is unknown.")
        else:
            result["balance_error_m3"] = (by_id[ident].get("initial_ponding_m3", 0) + result["runoff_m3"] + incoming_total[ident] - result["captured_m3"] - result["drained_m3"] - result["end_ponding_m3"] - result["spill_m3"])
    return {"source_kind": "synthetic", "basins": results, "warnings": warnings}
