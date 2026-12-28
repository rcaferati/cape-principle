"""Audit E01 from the contract, without the JS generator, projector or scorer.

Run with python3 -B verify.py [results.json]. The optional input is still
checked against the local forecast commitment and interactive evidence.
"""
from collections import Counter
from hashlib import sha256
from itertools import permutations
import json
from math import factorial, fsum, isfinite, log2
from pathlib import Path
import re
import sys


HERE = Path(__file__).resolve().parent
TOL = 1e-9
PRIORS = ("uniform", "early", "late")
KINDS = ("arrive", "withdraw")
SUMMARIES = ("final", "published", "snapshots", "guarded", "all")


def check(condition, detail):
    if not condition:
        raise ValueError(detail)


def unique(pairs):
    obj = dict(pairs)
    check(len(obj) == len(pairs), "duplicate JSON field")
    return obj


def same(actual, expected, where):
    """The only approximate fields are bit quantities generated as floats."""
    kind = type(expected)
    if kind is float:
        check(type(actual) in (int, float) and isfinite(actual)
              and abs(actual - expected) <= TOL,
              f"{where}: expected {expected}, got {actual!r}")
        return
    check(type(actual) is kind, f"{where}: expected {kind.__name__}")
    if kind is dict:
        check(actual.keys() == expected.keys(), f"{where}: unexpected fields")
        for key, value in expected.items():
            same(actual[key], value, f"{where}.{key}")
    elif kind is list:
        check(len(actual) == len(expected), f"{where}: wrong length")
        for i, value in enumerate(expected):
            same(actual[i], value, f"{where}[{i}]")
    else:
        check(actual == expected, f"{where}: expected {expected!r}, got {actual!r}")


def commitment():
    manifest = (HERE / "freeze.sha256").read_bytes()
    digest = sha256(manifest).hexdigest()
    pins = re.findall(r"""(?m)^export\s+const\s+seal\s*=\s*['"]([0-9a-f]{64})['"]""",
                      (HERE / "lock.mjs").read_text())
    check(pins == [digest], "manifest differs from the commitment")
    seen = set()
    for line in manifest.decode().splitlines():
        expected, name = line.split("  ", 1)
        check(name not in seen, f"duplicate input {name}")
        seen.add(name)
        check(sha256((HERE / name).read_bytes()).hexdigest() == expected,
              f"frozen input changed: {name}")
    check("verify.py" in seen, "audit source absent from the commitment")
    return digest


def display(order):
    # Take the maximum separately for every prefix, stopping at the seal.
    visible = order.partition("0")[0]
    snapshots = "".join(max(visible[:i], default="0") for i in range(1, len(order) + 1))
    publications = "".join(now for old, now in zip("0" + snapshots, snapshots)
                           if old != now)
    return publications, snapshots


def distribution(projections, weights):
    total = sum(weights)
    views = []
    for outcomes in zip(*projections):
        masses = Counter()
        for y, weight in zip(outcomes, weights):
            masses[y] += weight
        entropy = fsum(m * log2(total / m) for m in masses.values()) / total
        # Compute conditional surprisal within each group, without subtracting
        # output entropy from input entropy. Each order has its own weight.
        conditional = fsum(w * log2(masses[y] / w)
                           for y, w in zip(outcomes, weights)) / total
        views.append(dict(groups=len(masses), h=entropy, lost=conditional))
    return dict(mass=total, views=views)


def probe(alphabet):
    """Compare next displays within equal-length, equal-summary buckets."""
    counts = {(k, s): [0, 0, 0] for k in KINDS for s in SUMMARIES}
    first = {}
    for length in range(len(alphabet) + 1):
        buckets = {}
        # Sorted prefixes ensure each bucket's first prefix participates in
        # its lexicographically first divergent pair, if any such pair exists.
        for seq in permutations(alphabet, length):
            prefix = "".join(seq)
            published, snapshots = display(prefix)
            high = snapshots[-1:] or "0"
            closed = "0" in prefix
            representations = (high, published, snapshots, (closed, high), prefix)
            steps = [("arrive", sym, max((prefix + sym).partition("0")[0], default="0"))
                     for sym in alphabet if sym not in prefix]
            if prefix and not closed:
                steps.append(("withdraw", "?", sorted(seq)[-2] if length > 1 else "0"))
            for kind, action, answer in steps:
                for summary, state in zip(SUMMARIES, representations):
                    test = (kind, summary)
                    counter = counts[test]
                    counter[0] += 1
                    if summary == "all":
                        # One bucket per (exact prefix, next event).
                        counter[1] += 1
                        continue
                    key = (test, state, action)
                    if key not in buckets:
                        buckets[key] = (prefix, answer)
                        counter[1] += 1
                    elif buckets[key] is not None:
                        a, ya = buckets[key]
                        if ya != answer:
                            counter[2] += 1
                            pair = (length, a, prefix, action, ya, answer)
                            if test not in first or pair < first[test]:
                                first[test] = pair
                            buckets[key] = None  # Count each ambiguous bucket once.
    output = []
    for (kind, summary), (tests, groups, ambiguous) in counts.items():
        pair = first.get((kind, summary))
        witness = dict(zip(("a", "b", "next", "ya", "yb"), pair[1:])) if pair else None
        output.append(dict(kind=kind, summary=summary, tests=tests, buckets=groups,
                           ambiguous=ambiguous, witness=witness))
    return output


def reconstruct(n, mode):
    alphabet = "12345678"[:n] if mode == "open" else "01234567"[:n]
    special = str(n) if mode == "open" else "0"
    controls = {name: dict(final=0, history=0) for name in ("silent", "regress")}
    weights = {name: [] for name in PRIORS}
    rows, projections = [], []
    for perm in permutations(alphabet):
        x = "".join(perm)
        y, snapshots = display(x)
        projections.append((snapshots[-1], y, snapshots, x))
        rows.append(x + y + snapshots)
        before = x.partition("0")[0]
        regress = before + (before[-1:] or "0") * (n - len(before))
        for name, trace in (("silent", "0" * n), ("regress", regress)):
            controls[name]["final"] += int(trace[-1] == snapshots[-1])
            controls[name]["history"] += int(trace == snapshots)
        i = x.index(special)
        weights["uniform"].append(1)
        weights["early"].append(2 ** (n - 1 - i))
        weights["late"].append(2 ** i)
    check(len(rows) == factorial(n), "incomplete enumeration")
    metrics = {prior: distribution(projections, weights[prior]) for prior in PRIORS}
    return dict(n=n, mode=mode, rows=rows, metrics=metrics, probes=probe(alphabet),
                controls=controls)


def score(cells):
    # Thresholds transcribed from the frozen research brief, independently
    # of any verdict or derived value in the JS results.
    monotone, symmetric, future = True, True, True
    for cell in cells:
        metrics = cell["metrics"]
        cardinalities = set()
        for prior in PRIORS:
            views = metrics[prior]["views"]
            cardinalities.add(tuple(v["groups"] for v in views))
            for i, v in enumerate(views):
                monotone &= v["lost"] >= -TOL
                monotone &= abs(v["h"] + v["lost"] - views[-1]["h"]) <= TOL
                if i:
                    monotone &= v["h"] >= views[i-1]["h"] - TOL
        symmetric &= len(cardinalities) == 1
        symmetric &= abs(metrics["early"]["views"][3]["h"]
                         - metrics["late"]["views"][3]["h"]) < TOL
        if cell["n"] < 4:
            continue
        for p in cell["probes"]:
            if p["summary"] == "all" or (p["kind"], p["summary"]) == ("arrive", "guarded"):
                future &= p["ambiguous"] == 0
            if ((p["kind"], p["summary"]) == ("withdraw", "guarded")
                    or (cell["mode"], p["kind"], p["summary"]) == ("seal", "arrive", "snapshots")):
                future &= p["witness"] is not None and len(p["witness"]["a"]) == 2

    a, b = (next(c for c in cells if c["n"] == 8 and c["mode"] == mode)
            for mode in ("open", "seal"))
    au = a["metrics"]["uniform"]["views"]
    bu = b["metrics"]["uniform"]["views"]
    ac, bc = a["controls"], b["controls"]
    p3 = ([v["groups"] for v in au] == [1, 128, 1430, 40320]
          and [bu[i]["groups"] for i in (0, 1, 3)] == [8, 128, 40320])
    p4 = (ac["silent"] == dict(final=0, history=0)
          and ac["regress"] == dict(final=5040, history=1)
          and bc["silent"] == dict(final=5040, history=5040)
          and bc["regress"]["final"] > bc["regress"]["history"])
    checks = [
        monotone, symmetric, p3, p4, future,
        5.05 <= au[1]["h"] <= 5.40,
        0.15 <= bu[1]["h"] - au[1]["h"] <= 1.1,
        500 <= bu[2]["groups"] <= 1250,
        1.6 <= a["metrics"]["late"]["views"][1]["h"]
        - a["metrics"]["early"]["views"][1]["h"] <= 3.4,
        b["metrics"]["early"]["views"][0]["h"]
        - b["metrics"]["late"]["views"][0]["h"] >= 0.65,
        0.65 <= bu[2]["h"] - bu[1]["h"] <= 2.20,
        0.55 <= bu[1]["lost"] / bu[3]["h"] <= 0.70,
    ]
    return [{"id": f"P{i}", "pass": passed} for i, passed in enumerate(checks, 1)]


def audit(path=None):
    seal = commitment()
    raw = (Path(path) if path else HERE / "results.json").read_bytes()
    saved = json.loads(raw, object_pairs_hook=unique)
    same(saved.get("seal"), seal, "seal")
    cells = [reconstruct(n, mode) for n in range(3, 9) for mode in ("open", "seal")]
    predictions = score(cells)
    same(saved, dict(seal=seal, cells=cells, scores=predictions), "results")
    check((HERE / "evidence.js").read_bytes() == b"window.E01=" + raw.strip() + b";\n",
          "browser evidence differs from the audited results")
    return dict(cells=len(cells), orders=sum(len(c["rows"]) for c in cells),
                metrics=sum(len(m["views"]) for c in cells for m in c["metrics"].values()),
                probes=sum(p["tests"] for c in cells for p in c["probes"]),
                misses=[s["id"] for s in predictions if not s["pass"]], seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 -B verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
