"""Independent S01 audit. Uses only Python's standard library and recorded files."""

from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import re
import sys


HERE = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((HERE / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


SCENES = ("route", "account", "refresh", "unmount")
OUTCOMES = ("ok", "error")
POLICIES = ("always", "mounted", "route", "identity", "success", "current",
            "distributed", "guarded", "silent")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def same(actual, expected, at):
    """Match exact types too. Python would otherwise accept a 1 for true."""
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
    else:
        check(actual == expected, f"{at} expected {expected!r}, got {actual!r}")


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


def oracle(scene, order, a, b, repeat, policy):
    """Which positions may write? Decide from the full schedule, without callbacks."""
    schedule = order + ("B" if repeat else "")
    active = scene != "unmount"
    first_b = order.index("B")
    approved = {first_b} if active else set()
    positions = set(range(len(schedule)))
    live = positions if active else set()
    latest = live - {order.index("A")}
    outcomes = {"A": a, "B": b}
    failures = {i for i in positions if outcomes[schedule[i]] == "error"}
    allowed = {
        "always": positions,
        "mounted": live,
        "route": latest if scene == "route" else live,
        "identity": live if scene == "refresh" else latest,
        "success": approved | failures,
        "current": latest,
        "distributed": approved,
        "guarded": approved,
        "silent": set(),
    }[policy]
    labels = [r + ":" + outcomes[r] for r in schedule]
    writes = [labels[i] for i in sorted(allowed)]
    expected = [labels[first_b]] if active else []
    b_count = sum(schedule[i] == "B" for i in allowed)
    trace = []
    for i, reply in enumerate(schedule):
        seen = [j for j in allowed if j <= i]
        trace.append(dict(reply=reply, outcome=outcomes[reply], wrote=i in allowed,
                          value=labels[max(seen)] if seen else None))
    return trace, dict(
        final=writes[-1:] == expected, history=writes == expected,
        stale=int(active and order.index("A") in allowed),
        afterClose=0 if active else len(writes), duplicate=max(0, b_count - 1),
        missed=int(active and not b_count), writes=len(writes))


def verdicts(rows, totals, compiler):
    predictions = json.loads((HERE / "predictions.json").read_bytes(), object_pairs_hook=unique)
    findings = {
        "P1": compiler,
        "P2": dict(pairs=len(rows), differences=sum(r["js"] != r["ts"] for r in rows)),
        "P3": {},
        "P10": {},
    }
    for policy in POLICIES:
        subset = [r for r in rows if r["policy"] == policy]
        if policy in ("always", "guarded"):
            base = [r["metrics"] for r in subset if r["scene"] == "route"
                    and r["a"] == r["b"] == "ok" and not r["repeat"]]
            findings["P3"][policy] = [sum(m[key] for m in base) for key in ("final", "history")]
        hidden = sum(r["metrics"]["final"] and not r["metrics"]["history"] for r in subset)
        passed = [r for r in subset if r["metrics"]["history"]]
        groups = [(r["scene"], r["a"], r["b"], r["repeat"]) for r in passed]
        both = sum(groups.count(g) == 2 for g in set(groups))
        single = sum(not r["repeat"] and r["scene"] != "unmount" for r in passed)
        findings["P10"][policy] = [hidden, both, single]
    columns = ("final", "history", "stale", "afterClose", "duplicate", "missed", "writes")
    for i, names in enumerate((("always", "mounted"), ("route", "identity"), ("success",),
                               ("current",), ("distributed", "guarded"), ("silent",)), start=4):
        findings[f"P{i}"] = {p: [totals[p][key] for key in columns] for p in names}
    check(predictions.keys() == findings.keys(), "Unexpected prediction IDs")
    return {key: observed == predictions[key] for key, observed in findings.items()}


def audit(path=HERE / "results.json"):
    seal = manifest()
    raw = Path(path).read_bytes()
    saved = json.loads(raw, object_pairs_hook=unique)
    rows = []
    totals = {p: {} for p in POLICIES}
    for args in product(SCENES, ("AB", "BA"), OUTCOMES, OUTCOMES, (False, True), POLICIES):
        scene, order, a, b, repeat, policy = args
        trace, metrics = oracle(*args)
        rows.append(dict(scene=scene, order=order, a=a, b=b, repeat=repeat, policy=policy,
                         js=trace, ts=trace, metrics=metrics))
        group = totals[policy]
        for key, value in metrics.items():
            group[key] = group.get(key, 0) + value
    compiler = dict(strict=[], malformed=[2322], sameProgram=True)
    scores = verdicts(rows, totals, compiler)
    expected = dict(seal=seal, versions=dict(node="v24.15.0", typescript="5.9.2"),
                    compiler=compiler, trials=rows, totals=totals, verdicts=scores)
    same(saved, expected, "results")
    evidence = (HERE / "evidence.js").read_bytes()
    check(evidence == b"window.S01=" + raw.strip() + b";\n", "Browser evidence mismatch")
    return dict(pairs=len(rows), snapshots=2 * sum(len(r["js"]) for r in rows),
                misses=[k for k, v in scores.items() if not v], seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
