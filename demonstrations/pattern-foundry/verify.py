"""Reconstruct the Foundry from the action rules with no JavaScript dependencies."""
from collections import Counter
from datetime import datetime
from hashlib import sha256
from itertools import accumulate
import json
from math import comb
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCES = ("PLAN.md", "predictions.json", "foundry.mjs", "run.mjs", "lock.mjs")
LOCK = dict(utc="2026-12-23T16:25:18.458Z",
            seal="641a0b03eea865644204aa1579af2a23b24d309dd824915663e2a5c3f1e42980")
ARMS = "ABC"
LAWS = dict(A="n", B="u+x", C="min(n,1+m)")
BRIEFS = ("all", "emblem", "poster")
EXAMPLES = ("1001/0110/0110/1001", "1010/0101/0000/0000", "1000/0000/0000/0000",
            "1100/0000/0000/0001", "1110/0000/0000/0011", "1111/0000/0000/0011")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, f"Duplicate field {key}")
        result[key] = value
    return result


def load(name):
    return json.loads((ROOT / name).read_bytes(), object_pairs_hook=unique)


def equal(observed, expected, path):
    """Compare entire JSON structures and keep booleans distinct from counts."""
    require(type(observed) is type(expected), f"{path} has the wrong type")
    if isinstance(expected, dict):
        require(observed.keys() == expected.keys(),
                f"{path} fields differ by {observed.keys() ^ expected.keys()}")
        for key, value in expected.items():
            equal(observed[key], value, f"{path}.{key}")
    elif isinstance(expected, list):
        require(len(observed) == len(expected), f"{path} length mismatch")
        for i, value in enumerate(expected):
            equal(observed[i], value, f"{path}[{i}]")
    else:
        require(observed == expected, f"{path} expected {expected!r}, found {observed!r}")


def digest(data):
    return sha256(data).hexdigest()


def check_lock():
    equal(load("lock.json"), LOCK, "lock")
    record = (ROOT / "freeze.sha256").read_bytes()
    require(digest(record) == LOCK["seal"], "Changed freeze manifest")
    expected = "".join(f"{digest((ROOT / name).read_bytes())}  {name}\n" for name in SOURCES)
    require(record == expected.encode("ascii"), "Changed frozen input")
    return LOCK["seal"]


def utc(stamp):
    time = datetime.strptime(stamp, "%Y-%m-%dT%H:%M:%S.%fZ")
    require(time.isoformat(timespec="milliseconds") + "Z" == stamp, "UTC millisecond format")
    return time


def check_receipt(start, receipt, raw):
    equal(start, dict(seal=LOCK["seal"], utc=start["utc"]), "start")
    equal(receipt, dict(seal=LOCK["seal"], started=start["utc"], ended=receipt["ended"],
                        results=digest(raw), errors=[]), "receipt")
    require(utc(LOCK["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede collection and the receipt must follow the start")


def local_options(actions):
    """A repeated toggle cancels, so each option is a subset of these actions."""
    best = {0: 0}
    for action in actions:
        for mask, cost in list(best.items()):
            new = mask ^ action
            best[new] = min(best.get(new, cost + 1), cost + 1)
    return best


def distances():
    """Disjoint pairs compose by addition, alternative plans by minimum.

    The third cost assumes one global switch. Actions on different pairs
    commute, so all local initial phases can precede that same switch.
    """
    states = {0: (0, 0, 1)}
    for i in range(8):
        top, bottom = 1 << i, 1 << (15 - i)
        a = local_options((top, bottom))
        b = local_options((top | bottom, bottom))
        switched = {goal: min(a[mid] + b[mid ^ goal] for mid in a) for goal in a}
        states = {prefix | goal: (x + a[goal], y + b[goal], z + switched[goal])
                  for prefix, (x, y, z) in states.items() for goal in a}
    require(len(states) == 2**16, "Missing canvases")
    costs = {arm: bytearray(2**16) for arm in ARMS}
    for mask, (x, y, switched) in states.items():
        costs["A"][mask] = x
        costs["B"][mask] = y
        costs["C"][mask] = min(x, switched)
    return costs


def from_formula(mask):
    """Read in drawing order and compare the top with the rotated bottom."""
    bits = f"{mask:016b}"[::-1]
    top, bottom = bits[:8], bits[8:][::-1]
    singles = bits.count("1")
    corrections = sum(u != v for u, v in zip(top, bottom))
    occupied = sum("1" in pair for pair in zip(top, bottom))
    expected = singles, top.count("1") + corrections, min(singles, 1 + occupied)
    return expected, bool(mask and top == bottom), bool(mask and "1" not in bottom)


def closed_counts(budget):
    """Independent counts from the binomial and occupied-pair laws."""
    fixed = sum(comb(16, k) for k in range(budget + 1))
    # For k occupied pairs, exactly 2^k assignments contain no doubles.
    # Those cost k. Each of the other 3^k - 2^k costs k + 1.
    adaptive = sum(comb(8, k) * (3**k if k < budget else 2**k)
                   for k in range(min(8, budget) + 1))

    def choices(cap):
        return sum(comb(8, k) for k in range(1, min(8, cap) + 1))

    singles, pairs = choices(budget), choices(budget // 2)
    return dict(all=[fixed, fixed, adaptive],
                emblem=[pairs, singles, choices(budget - 1)],
                poster=[singles, pairs, singles])


def row(group, index):
    return [group[arm][index] for arm in ARMS]


def reconstruct(costs):
    bins = {brief: {arm: Counter() for arm in ARMS} for brief in BRIEFS}
    for mask in range(2**16):
        expected, emblem, poster = from_formula(mask)
        require(tuple(row(costs, mask)) == expected, f"Cost formula mismatch at mask {mask}")
        for arm in ARMS:
            cost = costs[arm][mask]
            bins["all"][arm][cost] += 1
            if emblem:
                bins["emblem"][arm][cost] += 1
            if poster:
                bins["poster"][arm][cost] += 1
    curves = {brief: {arm: list(accumulate(hist[k] for k in range(17)))
                      for arm, hist in groups.items()} for brief, groups in bins.items()}
    for budget in range(17):
        actual = {name: row(group, budget) for name, group in curves.items()}
        equal(actual, closed_counts(budget), f"closed form at budget {budget}")
    examples = {key: row(costs, int(key.replace("/", "")[::-1], 2)) for key in EXAMPLES}
    return dict(seal=LOCK["seal"], curves=curves, examples=examples,
                costs={arm: digest(costs[arm]) for arm in ARMS})


def forecast(expected):
    curves = expected["curves"]

    def ceiling(curve):
        return curve.index(curve[-1])

    return dict(budget=4, atBudget={name: row(curves[name], 4) for name in BRIEFS},
                examples=expected["examples"],
                ceilings={name: [ceiling(curves[name][arm]) for arm in ARMS] for name in BRIEFS},
                sizes={name: curves[name]["A"][-1] for name in BRIEFS},
                laws=LAWS)


def verify():
    check_lock()
    raw = (ROOT / "results.json").read_bytes()
    check_receipt(load("run-start.json"), load("receipt.json"), raw)
    observed = json.loads(raw, object_pairs_hook=unique)
    expected = reconstruct(distances())
    equal(observed, expected, "results")
    equal(load("predictions.json"), forecast(expected), "predictions")
    print("Verified 196,608 minimum costs by pair decomposition and formula, "
          "153 cumulative counts, both briefs, examples, predictions and chronology.")


if __name__ == "__main__":
    verify()
