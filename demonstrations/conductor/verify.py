"""Independent Conductor audit. Uses only the Python standard library."""
from collections import Counter
from datetime import datetime
from hashlib import sha256
from itertools import permutations, product
import json
from math import comb, factorial
from pathlib import Path


ROOT = Path(__file__).resolve().parent
ARMS = "ABCD"
SOURCES = ("PLAN.md", "predictions.json", "conductor.mjs", "run.mjs", "lock.mjs")
LOCK = dict(utc="2026-12-23T16:47:07.880Z",
            seal="c9dd0e2b570151e87f9d362901287a92fbe21a71bd18be5e939f66529ce8f942")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(items):
    data = {}
    for key, value in items:
        require(key not in data, f"Duplicate key {key}")
        data[key] = value
    return data


def load(name):
    return json.loads((ROOT / name).read_bytes(), object_pairs_hook=unique)


def equal(actual, expected, key):
    """Keep booleans, strings, integers and floating-point values distinct."""
    require(type(actual) is type(expected), f"{key} has the wrong type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(),
                f"{key} fields differ by {actual.keys() ^ expected.keys()}")
        for name, value in expected.items():
            equal(actual[name], value, f"{key}.{name}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{key} has the wrong length")
        for i, value in enumerate(expected):
            equal(actual[i], value, f"{key}[{i}]")
    else:
        require(actual == expected, f"{key} expected {expected!r}, found {actual!r}")


def digest(data):
    return sha256(data).hexdigest()


def utc(stamp):
    value = datetime.strptime(stamp, "%Y-%m-%dT%H:%M:%S.%fZ")
    require(value.isoformat(timespec="milliseconds") + "Z" == stamp, "UTC millisecond format")
    return value


def min_lengths(score):
    """Each independent write changes at most one part. The last ensemble write
    fixes a common base. Every mismatch needs a subsequent individual write.
    For a guarantee under arbitrary delivery, put any ensemble write last.
    That admissible order rules out every nonuniform target.
    """
    singles = sum(note != 0 for note in score)
    arranged = min([singles] + [1 + sum(note != base for note in score)
                                for base in (1, 2, 3)])
    robust = 1 if score[0] and len(set(score)) == 1 else singles
    return singles, arranged, robust


def profile_histogram():
    """Count score multiplicities analytically, without indexing individual scores."""
    lengths = Counter()
    for empty in range(7):
        for a in range(7 - empty):
            for b in range(7 - empty - a):
                c = 6 - empty - a - b
                count = comb(6, empty) * comb(6 - empty, a) * comb(6 - empty - a, b)
                direct = 6 - empty
                most = max(a, b, c)
                lengths[(direct, min(direct, 7 - most), 1 if most == 6 else direct)] += count
    return lengths


def check_lock():
    equal(load("lock.json"), LOCK, "lock")
    manifest = (ROOT / "freeze.sha256").read_bytes()
    require(digest(manifest) == LOCK["seal"], "Changed freeze manifest")
    rebuilt = "".join(f"{digest((ROOT / name).read_bytes())}  {name}\n" for name in SOURCES)
    require(manifest == rebuilt.encode("ascii"), "Changed frozen input")


def check_receipt(start, receipt, raw):
    equal(start, {"seal": LOCK["seal"], "utc": start["utc"]}, "start")
    equal(receipt, dict(seal=LOCK["seal"], started=start["utc"], ended=receipt["ended"],
                        errors=[], results=digest(raw)), "receipt")
    require(utc(LOCK["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede collection and the receipt must follow the start")


def writes(program):
    """A command has a track (6 means all parts) and a value.

    The last applicable writer gives each track's endpoint. If any two
    applicable writers disagree, place each of them last to witness two
    distinct endpoints. Agreement on all tracks is sufficient for stability.
    """
    stable = True
    out = []
    for track in range(6):
        part = [v for t, v in program if t in (track, 6)]
        if len(set(part)) > 1:
            stable = False
        out.append(part[-1] if part else 0)
    return tuple(out), stable


def example():
    plan = ((6, 1), (3, 0), (5, 2))
    def render(word):
        return "".join(map(str, writes(word)[0]))
    return {"B": [render(perm) for perm in permutations(plan)],
            "D": [render(plan)] * factorial(len(plan))}


def raw_words(ensemble, prices):
    """The set of words is closed under permutation. Thus every possible arrival
    outcome already occurs as some word's submission outcome. Stability follows
    independently from collisions. Labelled deliveries are counted combinatorially.
    """
    alphabet = list(product(range(7 if ensemble else 6), range(4)))
    possible, guaranteed = set(), set()
    programs = deliveries = stable = 0
    for n in range(4):
        deliveries += len(alphabet)**n * factorial(n)
        for word in product(alphabet, repeat=n):
            programs += 1
            out, fixed = writes(word)
            stable += fixed
            if any(out):
                possible.add(out)
                if fixed:
                    guaranteed.add(out)
    ordered = "D" if ensemble else "C"
    unordered = "B" if ensemble else "A"
    for scope, actual in (("possible", possible), ("reliable", guaranteed)):
        expected = {score for score, row in prices.items()
                    if any(score) and row[unordered][scope] <= 3}
        require(actual == expected, f"Raw {unordered} {scope} target set")
    return {
        unordered: dict(programs=programs, deliveries=deliveries, stable=stable,
                        possible=len(possible), reliable=len(guaranteed)),
        ordered: dict(programs=programs, deliveries=deliveries, stable=programs,
                      possible=len(possible), reliable=len(possible))
    }


def costs_by_score():
    prices = {}
    counts = Counter()
    for score in product(range(4), repeat=6):
        direct, arranged, robust = min_lengths(score)
        counts[direct, arranged, robust] += 1
        prices[score] = {
            "A": dict(possible=direct, reliable=direct),
            "B": dict(possible=arranged, reliable=robust),
            "C": dict(possible=direct, reliable=direct),
            "D": dict(possible=arranged, reliable=arranged),
        }
    require(counts == profile_histogram(), "Cost distribution differs from multinomial counts")
    return prices


def sensitivity():
    """Partition by note multiplicities. Ignore the initial arrangement.
    With optional ordering, choose one route before the scheduler acts.
    """
    histogram = profile_histogram()
    fees = {}
    for policy in ("mandatory", "optional"):
        surfaces = []
        for fee in range(4):
            rows = [[0] * 4 for _ in range(7)]
            for (direct, arranged, robust), count in histogram.items():
                if not direct:
                    continue
                prices = [direct, robust, direct + fee, arranged + fee]
                if policy == "optional":
                    prices[2] = min(prices[0], prices[2])
                    prices[3] = min(prices[1], prices[3])
                for arm, price in enumerate(prices):
                    for budget in range(price, 7):
                        rows[budget][arm] += count
            surfaces.append(rows)
        fees[policy] = surfaces
    return fees


def reconstruct():
    prices = costs_by_score()
    digests, curves = {}, {}
    for arm in ARMS:
        curves[arm], digests[arm] = {}, {}
        for scope in ("possible", "reliable"):
            vector = bytes(row[arm][scope] for row in prices.values())
            digests[arm][scope] = digest(vector)
            curves[arm][scope] = [sum(cost <= b for cost in vector[1:]) for b in range(7)]
    fees = sensitivity()
    for policy in fees.values():
        for b in range(7):
            equal(policy[0][b], [curves[a]["reliable"][b] for a in ARMS], "No-fee histogram")
    raw = {**raw_words(False, prices), **raw_words(True, prices)}
    return dict(seal=LOCK["seal"], raw=raw, curves=curves, digests=digests,
                fees=fees, example=example())


def forecast(result):
    possible = [result["curves"][a]["possible"][3] for a in ARMS]
    reliable = [result["curves"][a]["reliable"][3] for a in ARMS]
    gap = [p - r for p, r in zip(possible, reliable)]
    a, b, c, d = reliable
    fees = {mode: [rows[3] for rows in surface] for mode, surface in result["fees"].items()}
    return dict(budget=3, targets=4**6 - 1, possible=possible, reliable=reliable,
                gap=gap, interaction=d - b - c + a, fees=fees, example=result["example"])


def verify():
    check_lock()
    raw = (ROOT / "results.json").read_bytes()
    check_receipt(load("run-start.json"), load("receipt.json"), raw)
    observed = json.loads(raw, object_pairs_hook=unique)
    expected = reconstruct()
    equal(observed, expected, "results")
    equal(load("predictions.json"), forecast(expected), "predictions")
    print("Conductor audit passed. Checked all 4,096 scores, eight indexed cost vectors, "
          "raw words and labelled delivery counts, both fee policies, examples, forecast and chronology.")


if __name__ == "__main__":
    verify()
