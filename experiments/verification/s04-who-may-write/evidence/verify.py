"""Verify S04 by taking maxima over independently filtered arrival prefixes."""

from functools import cache
from hashlib import sha256
from itertools import permutations
import json
from math import factorial
from pathlib import Path
import re
import sys


HERE = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((HERE / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


SIZES = range(1, 8)
DESIGNS = ("local", "guard", "pure")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def same(actual, expected, at):
    """Require exact JSON types, keys and list lengths, including each verdict."""
    check(type(actual) is type(expected), f"{at} has the wrong type")
    if isinstance(expected, dict):
        check(actual.keys() == expected.keys(),
              f"{at} has unexpected or missing fields {actual.keys() ^ expected.keys()}")
        for key in expected:
            same(actual[key], expected[key], f"{at}.{key}")
    elif isinstance(expected, list):
        check(len(actual) == len(expected), f"{at} has the wrong length")
        for index, value in enumerate(expected):
            same(actual[index], value, f"{at}[{index}]")
    elif isinstance(expected, str) and actual != expected:
        check(len(actual) == len(expected), f"{at} has the wrong string length")
        offset = next(i for i, ch in enumerate(expected) if actual[i] != ch)
        raise ValueError(f"{at} differs at offset {offset}, expected {expected[offset]!r}, "
                         f"got {actual[offset]!r}")
    elif actual != expected:
        raise ValueError(f"{at} expected {expected!r}, got {actual!r}")


def unique(pairs):
    obj = dict(pairs)
    check(len(obj) == len(pairs), "Duplicate JSON key")
    return obj


def manifest():
    raw = (HERE / "freeze.sha256").read_bytes()
    seal = sha256(raw).hexdigest()
    lock = (HERE / "lock.mjs").read_text(encoding="utf-8")
    pinned = re.findall(r"""^export const seal\s*=\s*['"]([a-f0-9]{64})['"]""", lock, re.M)
    same(pinned, [seal], "commitment")
    seen = set()
    for row in raw.decode("utf-8").splitlines():
        match = re.fullmatch(r"([a-f0-9]{64})  (.+)", row)
        check(match, f"Malformed manifest line {row!r}")
        digest, name = match.groups()
        path = (HERE / name).resolve()
        check(not Path(name).is_absolute() and path.parent == HERE and path not in seen,
              f"Bad input {name}")
        seen.add(path)
        check(sha256(path.read_bytes()).hexdigest() == published(name, digest), f"Changed input {name}")
    for name in ("predictions.json", "FORECAST.md", "compiler.json", "verify.py"):
        check(HERE / name in seen, f"Missing commitment for {name}")
    return seal


@cache
def schedules(n):
    return [''.join(p) for p in permutations("1234567"[:n])]


@cache
def projection(n, excluded):
    """Compute the outcome from each arrival prefix. No simulated mutable display."""
    traces, records = [], []
    for order in schedules(n):
        values = ''.join(max((r for r in order[:i] if r not in excluded), default='0')
                         for i in range(1, n + 1))
        # Unique positive revisions make a visible change equivalent to one write.
        actions = ''.join(v if v != before else '.'
                          for before, v in zip('0' + values[:-1], values, strict=True))
        traces.append(actions + values)
        records.append(frozenset(values) - {'0'})
    return ''.join(traces), records


def variants(n, design):
    yield 'prior', 0
    yield 'fixed', 0
    if design == 'local' and n > 1:
        for site in range(1, n + 1):
            yield 'miss', site
    for site in range(1, (n if design == 'local' else 1) + 1):
        yield 'deny', site


def condition(n, design, kind, site, foreign):
    universe = frozenset("1234567"[:n])
    wrong = frozenset(str(foreign)) if foreign else frozenset()
    # A site either has the new membership rule, retains the prior rule or
    # unconditionally refuses delivery. Determine those groups before scoring.
    veto = frozenset()
    if kind == 'deny':
        veto = frozenset(str(site)) if design == 'local' else universe
    old = universe if kind == 'prior' else frozenset(str(site)) if kind == 'miss' else frozenset()
    checked = universe - veto - old
    excluded = veto | (checked & wrong)

    encoded, actual = projection(n, excluded)
    _, expected = projection(n, wrong)
    # Under each policy the published ranks increase strictly. Their set
    # therefore identifies the entire publication history. A required rank
    # can be delivered only at its unique position in this permutation.
    correct = unsafe = blocked = missed = 0
    for got, want in zip(actual, expected, strict=True):
        missing = want - got
        correct += (got == want)
        unsafe += bool(got & wrong)
        blocked += bool(missing)
        missed += len(missing)

    count = factorial(n)
    eligible = universe - excluded
    final = count if max(eligible, default='0') == max(universe - wrong, default='0') else 0
    # With m admitted ranks the maximum appears last in the visible history.
    # Every subset of the m-1 lower ranks can precede it. Rank j from the top
    # publishes in exactly 1/j of the orders, even with excluded arrivals.
    m = len(eligible)
    histories = 2 ** max(0, m - 1)
    writes = sum(count // j for j in range(1, m + 1))
    metrics = dict(
        histories=histories, final=final, correct=correct, hidden=final-correct,
        unsafe=unsafe, blocked=blocked, writes=writes,
        invalidWrites=unsafe, missedWrites=missed,
        decisions=n * count, permissions=len(checked) * count, comparisons=m * count,
        transitions=n * count if design == 'pure' else 0,
        effects=writes if design == 'pure' else 0,
    )
    return dict(foreign=foreign, js=encoded, ts=encoded, metrics=metrics)


def oracle(n):
    designs = []
    for name in DESIGNS:
        sites = n if name == 'local' else 1
        rows = []
        for kind, site in variants(n, name):
            tests = (0,) if kind == 'deny' else range(n + 1)
            cases = [condition(n, name, kind, site, f) for f in tests]
            rows.append(dict(kind=kind, site=site, conditions=cases))
        designs.append(dict(name=name, sites=sites, sinks=sites, variants=rows))
    return dict(n=n, orders=schedules(n), designs=designs)


def verdicts(cells, compiler):
    """Compare the committed predictions to independently reconstructed outcomes."""
    predictions = json.loads((HERE / "predictions.json").read_bytes(), object_pairs_hook=unique)
    groups = [c["designs"] for c in cells]
    at_seven = groups[-1]
    all_designs = [d for group in groups for d in group]

    def rows(design, kind, site=0):
        return next(v["conditions"] for v in design["variants"]
                    if v["kind"] == kind and v["site"] == site)

    def totals(design, kind, field, site=0):
        return sum(row["metrics"][field] for row in rows(design, kind, site))

    def prior_total(design, field):
        return sum(row["metrics"][field] for row in rows(design, 'prior')[1:])

    def fixed_clean(field):
        return [rows(local, 'fixed')[0]["metrics"][field] for local, _, _ in groups]

    def deny(design, field):
        return [totals(design, 'deny', field, i) for i in range(1, design["sites"] + 1)]

    cost = ("decisions", "permissions", "comparisons", "writes", "transitions", "effects")
    prior = ("unsafe", "hidden", "invalidWrites", "missedWrites")
    findings = {
        "P1": compiler,
        "P2": dict(
            modules=sum(len(d["variants"]) for d in all_designs),
            different=sum(c["js"] != c["ts"] for d in all_designs
                          for v in d["variants"] for c in v["conditions"]),
            disagree=sum(len({rows(d, 'fixed')[f]["js"] for d in group}) > 1
                         for n, group in zip(SIZES, groups, strict=True) for f in range(n + 1)),
            baseline=sum(rows(d, 'prior')[0]["js"] != rows(d, 'fixed')[0]["js"]
                         for d in all_designs),
        ),
        "P3": {key: [[group[i][key] for group in groups] for i in range(len(DESIGNS))]
               for key in ("sites", "sinks")},
        "P4": dict(histories=fixed_clean('histories'), correct=fixed_clean('correct'),
                   violations=[sum(factorial(n) * (n+1) - totals(group[i], 'fixed', 'correct')
                                   for n, group in zip(SIZES, groups, strict=True))
                               for i in range(len(DESIGNS))]),
        "P5": {key: [totals(d, 'fixed', key) for d in at_seven] for key in cost},
        "P6": [c["metrics"]["unsafe"] for c in rows(at_seven[0], 'prior')[1:]],
        "P7": {key: [prior_total(d, key) for d in at_seven] for key in prior},
        "P8": [[totals(d, 'miss', 'unsafe', i) for i in range(1, 8)] if d["name"] == 'local'
               else [prior_total(d, 'unsafe')] for d in at_seven],
        "P9": [deny(d, 'blocked') for d in at_seven],
        "P10": dict(invalid=[prior_total(group[0], 'invalidWrites') for group in groups],
                    missed=[prior_total(group[0], 'missedWrites') for group in groups],
                    denied=[sum(deny(d, 'missedWrites')) for d in at_seven]),
    }
    check(predictions.keys() == findings.keys(), "Unexpected prediction IDs")
    scores = []
    for key, observed in findings.items():
        predicted = predictions[key]
        try:
            same(observed, predicted, key)
        except ValueError:
            match = False
        else:
            match = True
        scores.append(dict(id=key, predicted=predicted, observed=observed, match=match))
    return scores


def audit(path=HERE / "results.json"):
    seal = manifest()
    raw = Path(path).read_bytes()
    saved = json.loads(raw, object_pairs_hook=unique)
    cells = [oracle(n) for n in SIZES]
    compiler = dict(strict=[], malformed=[2322], sameProgram=True, modules=111)
    scores = verdicts(cells, compiler)
    expected = dict(seal=seal, versions=dict(node="v24.15.0", typescript="5.9.2"),
                    compiler=compiler, cells=cells, verdicts=scores)
    same(saved, expected, "results")
    evidence = (HERE / "evidence.js").read_bytes()
    check(evidence == b"window.S04=" + raw.strip() + b";\n", "Browser evidence mismatch")
    counts = [len(c["orders"]) * sum(len(v["conditions"]) for d in c["designs"]
                                   for v in d["variants"]) for c in cells]
    return dict(cells=len(cells), pairs=sum(counts),
                snapshots=2 * sum(n * count for n, count in zip(SIZES, counts, strict=True)),
                misses=[s["id"] for s in scores if not s["match"]], seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
