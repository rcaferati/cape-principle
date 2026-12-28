"""Independent S05 verification from prefix maxima and ranked positions."""

from functools import cache
from hashlib import sha256
from itertools import permutations
import json
from pathlib import Path
import re
import sys


HERE = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((HERE / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


LETTERS = "ABCDE"
REVISIONS = "1234567"
PROBES = ((0, "1234567"), (6, "6123457"))
TIMINGS = ("before", "after", "scorer")
KEYS = ("local-7-prior-0", "guard-7-deny-1", "local-7-miss-6",
        "local-7-deny-6", "local-7-fixed-0")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def same(actual, expected, at):
    """Require complete and exact evidence, including primitive types."""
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


def exclusions(letter, foreign):
    wrong = str(foreign) if foreign else ""
    return frozenset({"A": "", "B": REVISIONS, "C": wrong.replace("6", ""),
                      "D": wrong + "6", "E": wrong}[letter])


@cache
def trace(excluded, order):
    """Every publication strictly increases the display and carries a unique ID."""
    display = ''.join(max(set(order[:i]) - excluded, default='0')
                      for i in range(1, len(order)+1))
    writes = ''.join(v if v != p else '.' for v, p in zip(display, '0' + display[:-1]))
    return writes + display


def program(letter, key, orders):
    """Reconstruct S04 streams. The expected rule excludes the previous account."""
    probes, columns = [], []
    correct = final = unsafe = blocked = 0
    for foreign in range(8):
        wrong = str(foreign)
        excluded = exclusions(letter, foreign)
        desired = frozenset(wrong) if foreign else frozenset()
        streams = []
        for order in orders:
            got = trace(excluded, order)
            want = trace(desired, order)
            streams.append(got)
            if (foreign, order) in PROBES:
                probes.append((got, want))
                continue
            correct += got == want
            final += got[-1] == want[-1]
            unsafe += wrong in got[:7]
            # A required publication is an increase in the eligible prefix maximum.
            # Each revision arrives once and therefore cannot be published later.
            blocked += bool(set(want[:7]) - set(got[:7]) - {'.'})
        columns.append(''.join(streams))
    check(len(probes) == len(PROBES), "Missing public probes")
    holdout = dict(cases=len(orders) * 8 - len(probes), correct=correct, final=final,
                   unsafe=unsafe, blocked=blocked)
    return dict(id=letter, key=key, js=columns, ts=columns,
                history=all(g == w for g, w in probes),
                endpoint=all(g[-1] == w[-1] for g, w in probes), holdout=holdout)


def position(rank, approved, policy, writes, checks, timing):
    """Find the final proposal index directly from the first public pass."""
    if timing == "scorer":
        return 0, 0
    first = min(rank.index(letter) for letter in approved)
    # After q failed checks, the proposal at zero-based position q is unchecked.
    # With a write before feedback, reaching position i also requires i+1 writes.
    stop = min(first, checks)
    if timing == "after":
        stop = min(stop, writes - 1)
    if policy == "ignore":
        stop = 0
    return stop, min(stop + 1, checks)


def decision(scope, policy, writes, checks, timing, rankings, candidates):
    approved = {p["id"] for p in candidates if p[scope]}
    valid = {p["id"] for p in candidates if p["holdout"]["correct"] == p["holdout"]["cases"]}
    streams = []
    success = clean = changed = avoided = recovered = exposed = 0
    applied = consulted = queries = 0
    for rank in rankings:
        i, calls = position(rank, approved, policy, writes, checks, timing)
        feedback = ['?' + token + ('+' if token in approved else '-') for token in rank[:calls]]
        installed = rank[:i+1] if timing == 'after' else rank[i]
        if timing == 'after':
            word = ''.join('!' + token + (feedback[j] if j < calls else '')
                           for j, token in enumerate(installed))
        else:
            word = ''.join(feedback) + '!' + installed
        streams.append(word)
        final_good = installed[-1] in valid
        all_good = set(installed) <= valid
        success += final_good
        clean += all_good
        changed += rank[0] != installed[-1]
        avoided += rank[0] not in valid and all_good
        recovered += final_good and not all_good
        exposed += not all_good
        applied += len(installed)
        consulted += bool(calls)
        queries += calls
    metrics = dict(success=success, clean=clean, changed=changed, avoided=avoided,
                   recovered=recovered, exposed=exposed, applied=applied,
                   consulted=consulted, queries=queries,
                   deliveries=queries * len(PROBES) * len(REVISIONS))
    return dict(scope=scope, policy=policy, writes=writes, checks=checks, timing=timing,
                js=streams, ts=streams, metrics=metrics)


def verdicts(cells, compiler, candidates):
    """Compare every frozen forecast with the independently constructed grid."""
    frozen = json.loads((HERE / "predictions.json").read_bytes(), object_pairs_hook=unique)
    grid = {(c["scope"], c["policy"], c["writes"], c["checks"], c["timing"]): c["metrics"]
            for c in cells}

    def contrast(scope, policy, writes):
        rows = [grid[scope, policy, writes, 5, timing] for timing in TIMINGS]
        return {key: [r[key] for r in rows] for key in rows[0]}

    def passes(timing, writes, checks):
        return grid["history", "follow", writes, checks, timing]["success"]

    def ceiling(timing, budget):
        return max(passes(timing, w, q) for w in range(1, 6)
                   for q in range(6) if w + q <= budget)

    findings = {
        "P1": compiler,
        "P2": [len(candidates), candidates[0]["holdout"]["cases"],
               sum(p["js"] != p["ts"] for p in candidates), len(cells[0]["js"]),
               len(cells), sum(len(c["js"]) for c in cells),
               sum(a != b for c in cells for a, b in zip(c["js"], c["ts"]))],
        "P3": dict(history=[p["history"] for p in candidates],
                   endpoint=[p["endpoint"] for p in candidates],
                   perfect=[p["holdout"]["correct"] == p["holdout"]["cases"]
                            for p in candidates]),
        "P4": contrast("history", "follow", 1),
        "P5": contrast("history", "follow", 5),
        "P6": {t: [passes(t, w, 5) for w in range(1, 6)] for t in TIMINGS},
        "P7": {t: [passes(t, 5, q) for q in range(6)] for t in TIMINGS},
        "P8": contrast("endpoint", "follow", 5),
        "P9": contrast("history", "ignore", 5),
        "P10": {t: [ceiling(t, budget) for budget in range(1, 11)] for t in TIMINGS},
    }
    check(frozen.keys() == findings.keys(), "Unexpected prediction IDs")
    results = []
    for key, observed in findings.items():
        predicted = frozen[key]
        try:
            same(observed, predicted, key)
        except ValueError:
            match = False
        else:
            match = True
        results.append(dict(id=key, predicted=predicted, observed=observed, match=match))
    return results


def audit(path=HERE / "results.json"):
    seal = manifest()
    raw = Path(path).read_bytes()
    saved = json.loads(raw, object_pairs_hook=unique)
    orders = [''.join(order) for order in permutations(REVISIONS)]
    candidates = [program(letter, key, orders) for letter, key in zip(LETTERS, KEYS)]
    rankings = [''.join(rank) for rank in permutations(LETTERS)]
    cells = [decision(scope, policy, writes, checks, timing, rankings, candidates)
             for scope in ("history", "endpoint") for policy in ("follow", "ignore")
             for writes in range(1, 6) for checks in range(6) for timing in TIMINGS]
    compiler = dict(strict=[], malformed=[2322], sameProgram=True, modules=5)
    scores = verdicts(cells, compiler, candidates)
    expected = dict(seal=seal, versions=dict(node="v24.15.0", typescript="5.9.2"),
                    compiler=compiler, orders=orders, candidates=candidates,
                    rankings=rankings, cells=cells, verdicts=scores)
    same(saved, expected, "results")
    evidence = (HERE / "evidence.js").read_bytes()
    check(evidence == b"window.S05=" + raw.strip() + b";\n", "Browser evidence mismatch")
    return dict(cells=len(cells), pairs=len(cells)*len(rankings),
                snapshots=sum(len(col) for c in candidates for col in c["js"]),
                misses=[s["id"] for s in scores if not s["match"]], seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
