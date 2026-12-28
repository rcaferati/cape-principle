"""Offline check of the published routes and savings bounds. Python 3.10+."""

import json
from copy import deepcopy
from functools import cache
from math import inf
from pathlib import Path


def _check(condition, message):
    if not condition:
        raise ValueError(message)


def _integer(value):
    return type(value) is int  # JSON booleans and floats must not pass as integers.


def _network(world):
    expected = {
        "stations": "ABCDEFGHIJKL",
        "start": "A",
        "caches": [["L", 3], ["G", 2], ["I", 1]],
        "modes": ["start", "once", "repeat"],
        "maxLegs": 10,
        "prices": list(range(13)),
    }
    fixed = {k: v for k, v in world.items() if k != "roads"}
    _check(json.dumps(fixed, sort_keys=True) == json.dumps(expected, sort_keys=True),
           "unexpected map parameters")
    sites = world["stations"]
    roads = {u: {} for u in sites}
    _check(isinstance(world.get("roads"), list), "missing roads")
    for road in world["roads"]:
        _check(isinstance(road, list) and len(road) == 3, f"invalid road {road}")
        u, v, cost = road
        _check(u in roads and v in roads and u != v and v not in roads[u]
               and _integer(cost) and cost > 0, f"invalid or duplicate road {road}")
        roads[u][v] = roads[v][u] = cost

    # Floyd-Warshall on travel alone. Route replay still requires actual edges.
    dist = {u: {v: 0 if u == v else roads[u].get(v, inf) for v in sites} for u in sites}
    for k in sites:
        for u in sites:
            for v in sites:
                dist[u][v] = min(dist[u][v], dist[u][k] + dist[k][v])
    _check(inf not in dist[world["start"]].values(), "disconnected map")
    return roads, dist


def _check_briefs(world, briefs):
    _check(isinstance(briefs, list) and len(briefs) == 144, "expected 144 briefs")
    sites = set(world["stations"])
    families = []
    for i, brief in enumerate(briefs, 1):
        label = f"brief {i}"
        _check(_integer(brief["id"]) and brief["id"] == i, f"{label}: wrong id")
        family = brief["family"]
        _check(isinstance(family, str) and family, f"{label}: invalid family")
        if (i - 1) % 36 == 0:
            _check(family not in families, f"{label}: repeated family")
            families.append(family)
        _check(family == families[-1], f"{label}: split family")
        _check(isinstance(brief["stages"], list), f"{label}: invalid stages")
        legs = 0
        for stage in brief["stages"] + [[1, brief["finish"]]]:
            _check(isinstance(stage, list) and len(stage) == 2, f"{label}: invalid stage")
            quota, allowed = stage
            _check(isinstance(allowed, str) and set(allowed) <= sites
                   and len(set(allowed)) == len(allowed)
                   and _integer(quota) and 1 <= quota <= len(allowed),
                   f"{label}: invalid stage or finish {stage}")
            legs += quota
        _check(legs <= world["maxLegs"], f"{label}: too many required visits")


def _check_bounds(world, dist, bounds):
    expected = []
    sites, start, limit = world["stations"], world["start"], world["maxLegs"]
    for station, access in world["caches"]:
        # Maximize over all destinations, even those excluded by every brief.
        gain = {u: {v: max(0, dist[u][v] - access - dist[station][v]) for v in sites}
                for u in sites}
        first = max(gain[start].values())
        anywhere = max(max(row.values()) for row in gain.values())
        # With one jump, any origin is reachable after one ordinary leg.
        by_mode = {"start": [first] * limit, "once": [first] + [anywhere] * (limit - 1),
                   "repeat": []}
        suffix = dict.fromkeys(sites, 0)
        for _ in range(limit):
            suffix = {u: max(gain[u][v] + suffix[v] for v in sites) for u in sites}
            by_mode["repeat"].append(suffix[start])
        for mode in world["modes"]:
            values = by_mode[mode]
            expected.append(dict(cache=station, mode=mode, upper=values[-1], byLeg=values))
    _check(isinstance(bounds, list) and len(bounds) == len(expected), "wrong bound count")
    for got, want in zip(bounds, expected):
        _check(json.dumps(got, sort_keys=True) == json.dumps(want, sort_keys=True),
               f"incorrect bound for {want['cache']}/{want['mode']}: expected {want}")


def _optima(world, dist, brief):
    """Minimize over ordered scan choices, then one final destination."""
    stages = brief["stages"] + [[1, brief["finish"]]]
    size = 1 + 3 * len(world["caches"])
    done = [0] * size

    @cache
    def solve(u, stage, marked):
        quota, choices = stages[stage]
        best = [inf] * size
        for index, v in enumerate(choices):
            bit = 1 << index
            if marked & bit:
                continue
            if stage == len(stages) - 1:
                tail = done
            elif (marked | bit).bit_count() == quota:
                tail = solve(v, stage + 1, 0)
            else:
                tail = solve(v, stage, marked | bit)

            # A jump overwrites the current location. Any moves or jumps before
            # the last jump on this leg can be omitted. Both paths pay one
            # unit for the scan or delivery, including at the current station.
            direct = dist[u][v] + 1
            best[0] = min(best[0], direct + tail[0])
            for i, (station, access) in enumerate(world["caches"]):
                j = 1 + 3 * i
                jump = access + dist[station][v] + 1
                # Start may only use the first leg. Once may defer the jump
                # or spend it now. Repeat retains the option on either path.
                if stage == 0 and not marked:
                    best[j] = min(best[j], min(direct, jump) + tail[0])
                best[j + 1] = min(best[j + 1], direct + tail[j + 1], jump + tail[0])
                best[j + 2] = min(best[j + 2], min(direct, jump) + tail[j + 2])
        return best

    result = solve(world["start"], 0, 0)
    solve.cache_clear()
    return result


def _replay(roads, start, brief, policy, route, label):
    station, access, mode = policy
    here, cost, jumps, stage = start, 0, 0, 0
    scanned = set()
    stages = brief["stages"]
    for pos, command in enumerate(route):
        context = f"{label}, command {pos + 1}"
        if command in roads:
            _check(command in roads[here], f"{context}: no road {here}-{command}")
            cost += roads[here][command]
            here = command
        elif command == "*":
            _check(stage < len(stages), f"{context}: extra scan")
            quota, allowed = stages[stage]
            _check(here in allowed and here not in scanned, f"{context}: illegal scan")
            scanned.add(here)
            cost += 1
            if len(scanned) == quota:
                stage += 1
                scanned.clear()
        elif command == "!":
            _check(mode == "repeat" or (mode == "once" and jumps == 0)
                   or (mode == "start" and pos == 0), f"{context}: illegal jump")
            here = station
            cost += access
            jumps += 1
        elif command == ".":
            _check(stage == len(stages) and here in brief["finish"]
                   and pos == len(route) - 1, f"{context}: illegal delivery")
            return cost + 1
        else:
            raise ValueError(f"{context}: unknown command {command!r}")
    raise ValueError(f"{label}: missing delivery")


def verify(world, briefs, bounds, cases):
    roads, dist = _network(world)
    _check_briefs(world, briefs)
    _check_bounds(world, dist, bounds)
    policies = [(None, 0, "base")] + [
        (station, access, mode) for station, access in world["caches"] for mode in world["modes"]
    ]
    _check(isinstance(cases, list) and len(cases) == len(briefs), "wrong case count")
    for brief, case in zip(briefs, cases):
        label = f"case {brief['id']}"
        _check(_integer(case["id"]) and case["id"] == brief["id"], f"{label}: wrong id")
        _check(isinstance(case["runs"], list) and len(case["runs"]) == len(policies) - 1,
               f"{label}: wrong run count")
        optima = _optima(world, dist, brief)
        for policy, pair, optimum in zip(policies, [case["base"]] + case["runs"], optima, strict=True):
            detail = f"{label} {policy[0] or '-'}/{policy[2]}"
            _check(isinstance(pair, list) and len(pair) == 2
                   and _integer(pair[0]) and isinstance(pair[1], str), f"{detail}: invalid result")
            cost, route = pair
            actual = _replay(roads, world["start"], brief, policy, route, detail)
            _check(cost == actual, f"{detail}: reported {cost}, replayed {actual}")
            _check(cost == optimum, f"{detail}: nonoptimal cost {cost}, expected {optimum}")
    return dict(briefs=len(briefs), routes=len(briefs) * len(policies),
                bounds=len(bounds), legBounds=len(bounds) * world["maxLegs"])


def self_test(world, briefs, bounds, cases):
    """Check rejections against a previously verified set without changing it."""
    def reject(bad_bounds, bad_cases, reason):
        try:
            verify(world, briefs, bad_bounds, bad_cases)
        except ValueError as error:
            if reason in str(error):
                return
            raise
        raise AssertionError(f"failed to reject {reason}")

    bad = deepcopy(cases[:1]) + cases[1:]
    bad[0]["base"][1] = "!" + cases[0]["base"][1]
    reject(bounds, bad, "illegal jump")

    # A legal and correctly priced detour can only fail the optimality check.
    start = world["start"]
    other, weight = next(iter(_network(world)[0][start].items()))
    cost, route = cases[0]["base"]
    bad[0]["base"] = [cost + 2 * weight, other + start + route]
    reject(bounds, bad, "nonoptimal cost")

    wrong = deepcopy(bounds)
    wrong[-1]["byLeg"][0] += 1
    reject(wrong, cases, "incorrect bound")
    return 3


if __name__ == "__main__":
    def load(filename):
        return json.loads(Path(__file__).with_name(filename).read_text(encoding="utf-8"))

    inputs = load("map.json"), load("briefs.json"), load("bounds.json"), load("results.json")["cases"]
    summary = verify(*inputs)
    summary["rejectedMutations"] = self_test(*inputs)
    print(json.dumps(summary, sort_keys=True))
