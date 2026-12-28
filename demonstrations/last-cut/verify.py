"""Independent Python reconstruction of The Last Cut. No JavaScript or network."""
from datetime import datetime, timezone
from functools import lru_cache
from hashlib import sha256
from itertools import combinations, product
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
LOCK = dict(utc="2026-12-23T18:25:13.172Z",
            seal="4ac2d971ee553f6f51937b735f96c1c014ac0a1d2c1d18625efaf94bb2de39a8")
SOURCES = ("PLAN.md", "predictions.json", "silk.mjs", "run.mjs", "lock.mjs")
STOCKS = ((8,), (1, 7), (2, 6), (3, 5), (4, 4))
HEADLINE = {2, 4}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    entries = {}
    for key, value in pairs:
        require(key not in entries, f"Duplicate field {key}")
        entries[key] = value
    return entries


def reject_number(token):
    raise ValueError(f"Non-finite number {token}")


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique, parse_constant=reject_number)


def digest(raw):
    return sha256(raw).hexdigest()


def equal(actual, expected, path="record"):
    """Check every field and report the first mismatch with its exact location."""
    if type(actual) is not type(expected):
        raise ValueError(f"{path}: expected {type(expected).__name__}")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(), f"{path}: unexpected or missing keys")
        for k, v in expected.items():
            equal(actual[k], v, f"{path}.{k}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{path}: wrong length")
        for i, v in enumerate(expected):
            equal(actual[i], v, f"{path}[{i}]")
    elif actual != expected:
        raise ValueError(f"{path}: {actual!r} != {expected!r}")


def utc(text):
    stamp = datetime.strptime(text, "%Y-%m-%dT%H:%M:%S.%fZ").replace(tzinfo=timezone.utc)
    require(stamp.isoformat(timespec="milliseconds").replace("+00:00", "Z") == text,
            "Noncanonical time")
    return stamp


@lru_cache(None)
def packing(stock, orders):
    """Minimum separators for a known order list, or None if joining is needed.

    Assign labelled banners to bins. A used bin needs one separator per banner
    except that filling the bin exactly saves its last separator. Cutting those
    banners off an end in delivery order attains this bound. Subset DP never
    chooses a physical cutting position, even for an interior extraction.
    """
    if sum(orders) > sum(stock):
        return None
    n = len(orders)
    full = (1 << n) - 1
    loads = [sum(size for i, size in enumerate(orders) if mask & (1 << i))
             for mask in range(full + 1)]
    savings = {0: 0}
    for capacity in stock:
        after = dict(savings)
        for used, saved in savings.items():
            free = full ^ used
            bundle = free
            while bundle:
                if loads[bundle] <= capacity:
                    key = used | bundle
                    value = saved + int(loads[bundle] == capacity)
                    after[key] = max(after.get(key, 0), value)
                bundle = (bundle - 1) & free
        savings = after
    return n - savings[full] if full in savings else None


def compositions(total, count):
    """Label count−1 distinct gaps in the original roll as separators."""
    for cuts in combinations(range(1, total), count - 1):
        yield tuple(b - a for a, b in zip((0,) + cuts, cuts + (total,)))


@lru_cache(None)
def partitions(total):
    # At handoff two, at most three pieces remain from one initial roll.
    return tuple(sorted(parts for n in range(1, 4)
                        for parts in compositions(total, n)
                        if tuple(sorted(parts)) == parts))


def can_follow(initial, final, size):
    """Fit the pieces to a single extraction by accounting for untouched stock."""
    for i, original in enumerate(initial):
        remaining = list(final)
        for kept in initial[:i] + initial[i+1:]:
            if kept not in remaining:
                break
            remaining.remove(kept)
        else:
            if len(remaining) <= 2 and sum(remaining) + size == original:
                return True
    return False


def cases():
    rows = []
    for length, size in product(range(10, 19), range(1, 5)):
        n = length - 2 - size
        goals = range(1, n // 2 + 1)
        first = []
        for x in range(length - 1):
            stock = tuple(sorted(v for v in (x, length - 2 - x) if v))
            ends = []
            for final in partitions(n):
                if not can_follow(stock, final, size):
                    continue
                menu = []
                for j in goals:
                    cuts = packing(final, (j, n - j))
                    if cuts is not None:
                        require(1 + len(final) + cuts == 3, "Wrong total separations")
                        menu.append(j)
                ends.append(dict(stock=list(final), menu=menu))
            require(ends, "No second handoff")
            possible = sorted(set().union(*(row["menu"] for row in ends)))
            joint = max(len(row["menu"]) for row in ends)
            # An order known before the second delivery has a direct packing test.
            known = [j for j in goals if packing(stock, (size, j, n-j)) is not None]
            equal(possible, known, "staged feasibility")
            first.append(dict(stock=list(stock), ends=ends, union=possible, joint=joint))
        full = sum(packing((length,), (2, size, j, n - j)) is not None for j in goals)
        staged = max(len(p["union"]) for p in first)
        deferred = max(p["joint"] for p in first)
        rows.append(dict(L=length, b=size, first=first, coverage=[full, staged, deferred]))
    return rows


def path(stock, order, ranks, mode):
    """Decide membership of a branch address without running a search."""
    bins = list(stock)
    if mode == "bounded" and sum(ranks) > 1:
        return False
    for need, rank in zip(order, ranks):
        available = sorted({n for n in bins if n >= need})
        if rank >= len(available):
            return False
        if mode == "heuristic" and rank != len(available) - 1:
            return False
        if mode == "greedy" and rank:
            return False
        bins[bins.index(available[rank])] -= need
    return True


@lru_cache(None)
def addresses(n):
    # Lexicographic order of binary addresses places each prefix before both
    # subtrees. There are at most two choices at any placement.
    return sorted(w for length in range(n + 1)
                  for w in product((0, 1), repeat=length))


def visits(stock, order, mode):
    valid = [w for w in addresses(len(order)) if path(stock, order, w, mode)]
    hit = next((i for i, w in enumerate(valid, 1) if len(w) == len(order)), None)
    return [hit, hit or len(valid)]


def search():
    rows = []
    for stock, count in product(STOCKS, range(2, 5)):
        for order in compositions(8, count):
            scores = [visits(stock, order, rule) for rule in
                      ("greedy", "heuristic", "bounded", "exhaustive")]
            feasible = packing(stock, order) is not None
            require(feasible == (scores[-1][0] is not None), "Packing disagreement")
            require(all(hit is None or feasible for hit, _ in scores), "Infeasible plan")
            rows.append(dict(stock=list(stock), order=list(order), visits=scores))
    return rows


def prices():
    rows = []
    for s, t, p, cap in product(range(4), range(4), range(4), range(2)):
        # Ending with 8 lets the client choose on the last day. Keeping 10,
        # then 8, weakly dominates the extra transported piece in (2,8).
        deferred = 3 + 2*s + 2*t if cap else None
        # If the client chooses by day two, both orders support two further
        # routes. Carry 10 then cut the middle out, or carry (4,6) and use
        # an end. Both pay the advance separator premium once.
        by_two = [3 + s + 3*t + p, 3 + 4*t + p]
        if cap:
            by_two.append(deferred)
        m = min(by_two)
        rows.append(dict(s=s, t=t, p=p, cap=cap, single=[m, m], thresholds=[m, m, deferred]))
    return rows


def observed(cut_rows, planning_rows, price_rows):
    firsts = [first for case in cut_rows for first in case["first"]]
    default = next(c for c in cut_rows if c["L"] == 12 and c["b"] == 2)
    headlines = [next(f for f in default["first"] if f["stock"] == pieces)
                 for pieces in ([4, 6], [2, 8], [10])]
    expenditures = []
    conserved = True
    for row in cut_rows:
        for first in row["first"]:
            conserved &= sum(first["stock"]) + 2 == row["L"]
            for end in first["ends"]:
                material = sum(end["stock"])
                conserved &= 2 + row["b"] + material == row["L"]
                for j in end["menu"]:
                    expenditures.append(1 + len(end["stock"])
                                        + packing(tuple(end["stock"]), (j, material - j)))
    cuts = dict(settings=len(cut_rows), firstStarts=len(firsts),
                allRoutesConserveSilk=conserved, successfulCutCounts=sorted(set(expenditures)),
                atTwoCuts=sum(cost <= 2 for cost in expenditures),
                headlineEndCounts=[len(h["ends"]) for h in headlines])
    choice = dict(
        headlineStaged=[len(HEADLINE.intersection(h["union"])) for h in headlines],
        headlineDeferred=[max(len(HEADLINE.intersection(e["menu"])) for e in h["ends"])
                          for h in headlines],
        balancedWitnesses=[e["stock"] for e in headlines[0]["ends"]
                           if HEADLINE.intersection(e["menu"])],
        allMenusOpen=all(row["coverage"] == [(row["L"] - 2 - row["b"]) // 2] * 3
                         for row in cut_rows))
    feasible = [row for row in planning_rows
                if packing(tuple(row["stock"]), tuple(row["order"])) is not None]
    intact = [row for row in planning_rows if row["stock"] == [8]]
    witness = next(row for row in planning_rows if row["stock"] == [3, 5]
                   and row["order"] == [1, 1, 3, 3])
    planning = dict(
        trials=len(planning_rows),
        feasibleByParts=[sum(len(r["order"]) == count for r in feasible)
                         for count in (2, 3, 4)],
        feasible=len(feasible),
        intactByFive=[sum(0 < (row["visits"][agent][0] or 0) <= 5 for row in intact)
                      for agent in range(4)],
        threeFiveOn1133=[hit is not None for hit, _ in witness["visits"]],
        fullSearchWithin31=all(row["visits"][-1][1] <= 31 for row in planning_rows))
    costs = {(r["s"], r["t"], r["p"], r["cap"]): r["thresholds"] for r in price_rows}
    price = dict(settings=len(costs), free=costs[0, 0, 0, 1], storageOnly=costs[3, 0, 0, 1],
                 mixed=costs[2, 1, 1, 1], closedFree=costs[0, 0, 0, 0],
                 closedNeverDeferred=all(r["thresholds"][2] is None for r in price_rows
                                         if not r["cap"]),
                 noForesightPremium=all(a == b for a, b, _ in costs.values()))
    return dict(cuts=cuts, choice=choice, planning=planning, price=price)


def reconstruct(seal):
    cut_rows = cases()
    planning_rows = search()
    price_rows = prices()
    return dict(seal=seal, cases=cut_rows, search=planning_rows, prices=price_rows,
                observed=observed(cut_rows, planning_rows, price_rows))


def read(name):
    return (ROOT / name).read_bytes()


def check_lock(lock, manifest, fetch=read):
    equal(lock, LOCK, "lock")
    equal(digest(manifest), lock["seal"], "seal")
    rebuilt = "".join(f"{digest(fetch(name))}  {name}\n" for name in SOURCES).encode()
    require(rebuilt == manifest, "Manifest failed against sealed inputs")


def differences(actual, predicted):
    require(actual.keys() == predicted.keys(), "Changed forecast groups")
    errors = []
    for name, group in actual.items():
        try:
            equal(group, predicted[name], name)
        except ValueError:
            errors.append(dict(name=name, actual=group, predicted=predicted[name]))
    return errors


def check_receipt(lock, start, receipt, raw, errors):
    equal(start, dict(utc=start["utc"], seal=lock["seal"]), "start")
    equal(receipt, dict(seal=lock["seal"], started=start["utc"], ended=receipt["ended"],
                        results=digest(raw), errors=errors), "receipt")
    require(utc(lock["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Prediction freeze must precede first collection and completion")


def verify():
    lock = decode(read("lock.json"))
    check_lock(lock, read("freeze.sha256"))
    expected = reconstruct(lock["seal"])
    raw = read("results.json")
    equal(decode(raw), expected, "results")
    errors = differences(expected["observed"], decode(read("predictions.json")))
    check_receipt(lock, decode(read("run-start.json")), decode(read("receipt.json")),
                  raw, errors)
    print("Last Cut audit passed. Independently verified all",
          len(expected["cases"]), "roll and order settings,",
          len(expected["search"]), "search problems and",
          len(expected["prices"]), "price settings, plus digests and chronology.")
    print("Forecast differences in receipt:", [d["name"] for d in errors])


if __name__ == "__main__":
    verify()
