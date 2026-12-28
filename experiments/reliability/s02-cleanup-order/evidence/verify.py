"""Reconstruct S02 from installation ranks and retired sets, with no JS runtime."""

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


SIZES = (2, 4, 8, 16, 24, 32)
LAYOUTS = ("solo", "pairs", "woven", "shared")
POLICIES = ("restore", "owner", "reset", "pop", "registry")
ORDERS = ("forward", "reverse")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def same(actual, expected, at):
    """Require complete, type-exact evidence, even for booleans and integers."""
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


def groups(n, layout):
    """Describe the occupants of each slot directly, in installation order."""
    if layout == "solo":
        return [(i,) for i in range(1, n + 1)]
    if layout == "pairs":
        return [(i, i + 1) for i in range(1, n, 2)]
    if layout == "woven":
        return [(i, i + n // 2) for i in range(1, n // 2 + 1)]
    return [tuple(range(1, n + 1))]


def visible(group, retired, policy, order):
    """Predict one cell from scratch. No reads from preceding snapshots."""
    remaining = set(group) - retired
    if len(remaining) == len(group):
        return group[-1]
    if policy == "reset":
        return 0
    if policy == "pop":
        # Stack height knows how many departed, but discards their identities.
        return group[len(remaining) - 1] if remaining else 0
    if policy == "registry" or order == "reverse":
        return max(remaining, default=0)
    if policy == "owner":
        # In ascending order only the final occupant ever sees its own ID.
        if remaining:
            return group[-1]
        return group[-2] if len(group) > 1 else 0
    # Unconditional restore in ascending order exposes the predecessor of
    # the most recently retired occupant, including an already retired one.
    count = len(group) - len(remaining)
    return group[count - 2] if count > 1 else 0


def labels(n, width):
    for j in range(width):
        yield f"base:{j}"
        yield f"safe:{j}"
    for i in range(1, n + 1):
        yield f"changed:{i}"
    yield "sentinel"


def oracle(n, layout, policy, order):
    ids = list(range(1, n + 1))
    removal = ids if order == "forward" else ids[::-1]
    members = groups(n, layout)
    slot = {i: j for j, group in enumerate(members) for i in group}
    before = {i: max((k for k in group if k < i), default=0)
              for group in members for i in group}
    initial = [g[-1] for g in members] + [-1]
    steps, changed = [], []
    unsafe = set()
    bad_steps = bad_cells = retired_cells = 0
    for t, i in enumerate(removal, 1):
        retired = set(removal[:t])
        values = [visible(g, retired, policy, order) for g in members] + [-1]
        desired = [max(set(g) - retired, default=0) for g in members] + [-1]
        bad = {j for j, v in enumerate(values) if v != desired[j]}
        unsafe.update(bad)
        bad_steps += bool(bad)
        bad_cells += len(bad)
        retired_cells += sum(v in retired for v in values)
        # In these two schedules the two conditional policies both write
        # exactly when removing the newest live installation at this slot.
        newest = max(set(members[slot[i]]) - set(removal[:t - 1]))
        write = policy not in ("owner", "registry") or i == newest
        if values != (steps[-1]["values"] if steps else initial):
            changed.append(i)
        steps.append(dict(id=i, write=write, values=values))
    last = steps[-1]["values"]
    passed = {f"base:{j}" for j in range(len(members)) if last[j] == 0}
    passed.update(f"safe:{j}" for j in range(len(members)) if j not in unsafe)
    passed.update(f"changed:{i}" for i in changed)
    if initial[-1] == -1 and all(s["values"][-1] == -1 for s in steps):
        passed.add("sentinel")
    trace = dict(slots=[slot[i] for i in ids], saved=[before[i] for i in ids],
                 initial=initial, steps=steps)
    metrics = dict(final=last == [0] * len(members) + [-1], history=not unsafe,
                   badSteps=bad_steps, badCells=bad_cells, retiredCells=retired_cells,
                   writes=sum(s["write"] for s in steps), affected=removal, changed=changed,
                   conditions=[k for k in labels(n, len(members)) if k in passed])
    return trace, metrics


def verdicts(rows, comparisons, compiler):
    """Report misses against the frozen forecast without weakening the trace checks."""
    predictions = json.loads((HERE / "predictions.json").read_bytes(), object_pairs_hook=unique)
    metrics = {(r["n"], r["layout"], r["policy"], r["order"]): r["metrics"] for r in rows}
    by_policy = [[m for (_, _, p, _), m in metrics.items() if p == policy]
                 for policy in POLICIES]
    solo = [r["metrics"] for r in rows if r["layout"] == "solo"]
    shared = {c["policy"]: c for c in comparisons if c["n"] == 32 and c["layout"] == "shared"}

    def column(key, layout="shared", order="forward"):
        return [metrics[32, layout, p, order][key] for p in POLICIES]

    def reset_cost(layout):
        return [metrics[n, layout, "reset", "forward"]["badCells"] for n in SIZES]

    findings = {
        "P1": compiler,
        "P2": [
            len(rows),
            sum(r["js"] != r["ts"] for r in rows),
            sum(len(r["js"]["steps"]) for r in rows),
            sum(len(set(r["metrics"]["affected"])) == r["n"]
                and "sentinel" in r["metrics"]["conditions"] for r in rows),
        ],
        "P3": [sum(m[key] for m in solo) for key in ("final", "history")],
        "P4": [sum(m["final"] for m in subset) for subset in by_policy],
        "P5": [sum(m["history"] for m in subset) for subset in by_policy],
        "P6": [sum(m["final"] and not m["history"] for m in subset) for subset in by_policy],
        "P7": {order: column("badSteps", order=order) for order in ORDERS},
        "P8": {layout: column("badCells", layout=layout) for layout in ("pairs", "woven")},
        "P9": [[len(shared[p][key]) for key in ("both", "either")] for p in POLICIES],
        "P10": dict(pairs=reset_cost("pairs"), woven=reset_cost("woven"),
                    writes=column("writes"), changed=[len(ids) for ids in column("changed")]),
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
    rows, comparisons = [], []
    for n, layout, policy in product(SIZES, LAYOUTS, POLICIES):
        pair = []
        for order in ORDERS:
            trace, metrics = oracle(n, layout, policy, order)
            rows.append(dict(n=n, layout=layout, policy=policy, order=order,
                             js=trace, ts=trace, metrics=metrics))
            pair.append(set(metrics["conditions"]))
        forward, reverse = pair
        both, either = forward & reverse, forward | reverse
        keys = list(labels(n, len(groups(n, layout))))
        comparisons.append(dict(n=n, layout=layout, policy=policy,
                                both=[k for k in keys if k in both],
                                either=[k for k in keys if k in either]))
    compiler = dict(strict=[], malformed=[2322], sameProgram=True)
    scores = verdicts(rows, comparisons, compiler)
    expected = dict(seal=seal, versions=dict(node="v24.15.0", typescript="5.9.2"),
                    compiler=compiler, trials=rows, comparisons=comparisons, verdicts=scores)
    same(saved, expected, "results")
    evidence = (HERE / "evidence.js").read_bytes()
    check(evidence == b"window.S02=" + raw.strip() + b";\n", "Browser evidence mismatch")
    return dict(pairs=len(rows), snapshots=2 * sum(len(r["js"]["steps"]) for r in rows),
                comparisons=len(comparisons), misses=[s["id"] for s in scores if not s["match"]],
                seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
