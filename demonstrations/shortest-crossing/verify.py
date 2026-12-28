"""Independent finite reconstruction of The Shortest Crossing.

The verifier hashes the JavaScript sources but never imports or runs them. It
enumerates complete routes and their prefixes by permutations, then recovers
each snapshot as a cut through that set. No recorded frontier is trusted.
"""
from bisect import bisect_right
from collections import Counter
from datetime import datetime, timezone
from hashlib import sha256
from itertools import accumulate, permutations
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCES = ("PLAN.md", "RECORD.md", "predictions.json", "rail.mjs", "run.mjs", "lock.mjs")
LOCK = {"utc": "2026-12-23T19:11:32.741Z",
        "seal": "c799a24ad9f03aa41ebd03d31cbca20cc39dce8167824462e0b273c1a16c0aad"}
MAPS = {
    "detour": "SP14 SA6 SB15 AP5 BP1",
    "twin": "SP14 SA6 SB15 AP10 BP1",
    "clear": "SP14 SA14 SB16 AP2 AC1 BP1 BD2 CP1 DP1",
    "tie": "SP14 SA6 SB15 AP8 BP1",
    "late": "SP18 SA9 SB16 AP9 BP1",
    "weak": "SP14 SA4 SB3 AP12 AC1 BP9 BD2 CP12 DP8",
    "rescue": "SP19 SA8 SB4 AP10 BP8",
    "link": "SA4 SB6 AP12 AC3 BP12 BD3 CP5 DP2",
}
RULES = ("first", "fixed", "all", "enough")
ORDERS = ("forward", "reverse", "ferry")
FEES = range(4)
INF = float("inf")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(raw):
    return sha256(raw).hexdigest()


def read(name):
    return (ROOT / name).read_bytes()


def unique(pairs):
    obj = {}
    for key, value in pairs:
        require(key not in obj, f"Duplicate field {key}")
        obj[key] = value
    return obj


def invalid_number(token):
    raise ValueError(f"Expected integers, got {token}")


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique, parse_constant=invalid_number,
                      parse_float=invalid_number)


def equal(actual, expected, path="record"):
    # True and 1 have different meanings even though Python equates them.
    require(type(actual) is type(expected), f"{path}: wrong type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(), f"{path}: missing or extra fields")
        for key, value in expected.items():
            equal(actual[key], value, f"{path}.{key}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{path}: wrong length")
        for i, value in enumerate(expected):
            equal(actual[i], value, f"{path}[{i}]")
    elif actual != expected:
        raise ValueError(f"{path}: {actual!r} != {expected!r}")


def utc(text):
    require(isinstance(text, str), "Invalid UTC timestamp")
    stamp = datetime.strptime(text, "%Y-%m-%dT%H:%M:%S.%fZ").replace(tzinfo=timezone.utc)
    require(stamp.isoformat(timespec="milliseconds").replace("+00:00", "Z") == text,
            "Expected UTC with millisecond precision")
    return stamp


def graph(tokens):
    edges = {t[:2]: int(t[2:]) for t in tokens}
    require(len(edges) == len(tokens) and min(edges.values()) > 0, "Invalid graph")
    return edges


def legs(path):
    return [u + v for u, v in zip(path, path[1:])]


def duration(path, edges):
    require(len(path) == len(set(path)) and path.startswith("S"), "Invalid path")
    require(all(e in edges for e in legs(path)), f"Invalid leg of {path}")
    return sum(edges[e] for e in legs(path))


def enumerate_paths(edges):
    """Build the entire path language without a search queue or stopping rule."""
    interior = sorted(set(''.join(edges)) - set('SP'))
    complete, prefixes = {}, {}
    for length in range(len(interior) + 1):
        for ordered in permutations(interior, length):
            prefix = "S" + ''.join(ordered)
            if all(e in edges for e in legs(prefix)):
                prefixes[prefix] = duration(prefix, edges)
                if prefix[-1] + "P" in edges:
                    path = prefix + "P"
                    complete[path] = duration(path, edges)
    return complete, prefixes


def assert_cut(complete, seen, frontier):
    """A known route or one and only one live prefix must cover each journey."""
    for path, minutes in complete.items():
        covering = [elapsed for prefix, elapsed in frontier if path.startswith(prefix)]
        require(int(path in seen) + len(covering) == 1, f"Missing or repeated branch of {path}")
        require(all(t < minutes for t in covering), f"Invalid bound for {path}")


def snapshots(name):
    tokens = MAPS[name].split()
    edges = graph(tokens)
    complete, prefixes = enumerate_paths(edges)
    # FIFO on unweighted path depth gives this static order. Ties follow
    # the sequence of edge positions in the printed map.
    rank = {e: i for i, e in enumerate(edges)}
    order = sorted(prefixes, key=lambda p: (len(p), [rank[e] for e in legs(p)]))
    first_seen = {p: (order.index(p[:-1]), rank[p[-2:]]) for p in complete}
    outdegree = Counter(e[0] for e in edges)
    steps = []
    for j, path in enumerate(order, 1):
        expanded = set(order[:j])
        seen = {p for p in complete if p[:-1] in expanded}
        opened = [[p, prefixes[p]] for p in order[j:] if p[:-1] in expanded]
        assert_cut(complete, seen, opened)
        work = sum(outdegree[p[-1]] for p in expanded)
        route = min(seen, key=lambda p: (complete[p], first_seen[p]), default=None)
        steps.append(dict(expanded=path, work=work, open=opened,
                          route=route, time=complete.get(route)))
    require(bool(complete), "This study assumes that Pier is reachable")
    return dict(id=name, edges=tokens, best=min(complete.values()), steps=steps)


def timely(step):
    return step["time"] is not None and step["time"] <= 15


def sufficient(step, brief):
    # Compare each bound directly. A deadline win requires no bound check.
    if not step["route"]:
        return not step["open"]
    if brief == 'F':
        return timely(step) or all(t > 15 for _, t in step["open"])
    return all(t >= step["time"] for _, t in step["open"])


def job(world, brief):
    steps = world["steps"]
    first = next(i for i, s in enumerate(steps, 1) if s["route"])
    enough = next(i for i, s in enumerate(steps, 1) if sufficient(s, brief))
    stops = (first, min(len(steps), max(first, 2)), len(steps), enough)
    edges = graph(world["edges"])
    runs = []
    for rule, stop in zip(RULES, stops):
        end = steps[stop - 1]
        answer = "NONE" if brief == 'F' and not timely(end) else end["route"]
        if answer == "NONE":
            truth = brief == 'F' and world["best"] > 15
            validate = 0
        else:
            minutes = duration(answer, edges)
            require(answer.endswith("P") and minutes == end["time"], "Illegal submission")
            truth = minutes <= 15 if brief == 'F' else minutes == world["best"]
            validate = len(answer) - 1
        certified = sufficient(end, brief)
        require(not certified or truth, "False certificate")
        verdict = "verified" if certified else "unproved" if truth else "wrong"
        tests = []
        # The bill is the union of prefixes needed by all attempted tests.
        billed = set()
        indices = range(first, stop + 1) if rule == 'enough' else [stop]
        for i in indices:
            step = steps[i - 1]
            needed = [] if brief == 'F' and timely(step) else [p for p, _ in step["open"]]
            new = [p for p in needed if p not in billed]
            tests.append([i, new])
            billed.update(needed)
        require(len(billed) == sum(len(row) for _, row in tests), "Double charge")
        totals = [end["work"] + len(billed)*fee + validate for fee in FEES]
        runs.append(dict(rule=rule, stop=stop, answer=answer, verdict=verdict,
                         tests=tests, costs=[end["work"], len(billed), validate, totals]))
    return dict(id=world["id"]+"-"+brief, first=first, sufficient=enough, runs=runs)


def orders(jobs):
    return (jobs, jobs[::-1], jobs[::2] + jobs[1::2])


def tally(queue, rule, fee, budget):
    """Spend one job at a time, also charging unfinished partial work."""
    remaining = budget
    counts = Counter()
    for j in queue:
        run = j["runs"][rule]
        bill = run["costs"][3][fee]
        if bill > remaining:
            remaining = 0
            break
        remaining -= bill
        counts[run["verdict"]] += 1
    done = sum(counts.values())
    return [counts[name] for name in ("verified", "unproved", "wrong")] + [len(queue)-done], remaining


def timetables(jobs):
    rows = []
    for order, queue in zip(ORDERS, orders(jobs)):
        for fee in FEES:
            for i, rule in enumerate(RULES):
                finish = list(accumulate(j["runs"][i]["costs"][3][fee] for j in queue))
                for budget in range(193):
                    counts, unused = tally(queue, i, fee, budget)
                    require(len(jobs) - counts[3] == bisect_right(finish, budget),
                            "Finish thresholds disagree with sequential work")
                    require(unused == max(0, budget - finish[-1]), "Work conservation")
                rows.append(dict(order=order, b=fee, rule=rule, finish=finish))
    return rows


def wrong_certificates(world, record):
    journeys, _ = enumerate_paths(graph(world["edges"]))
    bound = 15 if record["id"].endswith("-F") else min(journeys.values())
    correct = {p for p, t in journeys.items() if t <= bound} or {"NONE"}
    return sum(run["verdict"] == "verified" and run["answer"] not in correct
               for run in record["runs"])


def reconstruct(seal):
    maps = [snapshots(name) for name in MAPS]
    jobs = [job(world, b) for world in maps for b in "FT"]
    queues = timetables(jobs)
    by_id = {j["id"]: j for j in jobs}
    full_cost = {(q["rule"], q["b"]): q["finish"][-1] for q in queues if q["order"] == "forward"}
    def pair(world):
        f, t = (by_id[world["id"]+"-"+b] for b in "FT")
        return [world["steps"][f["first"]-1]["time"], f["sufficient"], t["sufficient"], world["best"]]
    observed = dict(
        P1=[pair(m) for m in maps[:2]],
        P2=[tally(jobs, i, 1, 60)[0] for i in range(4)],
        P3=[full_cost[r, 1] for r in RULES],
        P4=[full_cost["enough", b] for b in FEES],
        P5=[[by_id[name+"-T"]["runs"][i]["costs"][3][1] for i in (2, 3)]
            for name in ("weak", "clear")],
        P6=[sum(wrong_certificates(m, by_id[m["id"]+"-"+b]) for m in maps for b in "FT"),
            sum(by_id[m["id"]+"-T"]["runs"][3]["stop"] < len(m["steps"]) for m in maps)]
    )
    return dict(seal=seal, maps=maps, jobs=jobs, queues=queues, observed=observed)


def discrepancies(observed, forecast):
    require(forecast.keys() == observed.keys(), "Forecast groups changed")
    errors = []
    for key, expected in forecast.items():
        try:
            equal(observed[key], expected, key)
        except ValueError:
            errors.append(dict(name=key, actual=observed[key], predicted=expected))
    return errors


def audit(fetch=read):
    lock = decode(fetch("lock.json"))
    equal(lock, LOCK, "lock")
    manifest = fetch("freeze.sha256")
    equal(digest(manifest), lock["seal"], "seal")
    rebuilt = "".join(f"{digest(fetch(name))}  {name}\n" for name in SOURCES).encode()
    require(manifest == rebuilt, "Sealed input mismatch")
    start, receipt = decode(fetch("run-start.json")), decode(fetch("receipt.json"))
    equal(start, dict(utc=start["utc"], seal=lock["seal"]), "start")
    require(utc(lock["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede collection and completion")
    raw = fetch("results.json")
    equal(receipt["results"], digest(raw), "result digest")
    expected = reconstruct(lock["seal"])
    equal(decode(raw), expected, "results")
    errors = discrepancies(expected["observed"], decode(fetch("predictions.json")))
    equal(receipt, dict(seal=lock["seal"], started=start["utc"], ended=receipt["ended"],
                        results=digest(raw), errors=errors), "receipt")
    return expected, errors


if __name__ == "__main__":
    record, errors = audit()
    print("Independent Shortest Crossing audit passed for",
          len(record["maps"]), "maps,", len(record["jobs"]), "jobs,",
          len(record["queues"]), "schedules and 193 budgets per schedule.")
    print("Seals and chronology verified. Forecast discrepancies:", errors)
