"""Verify S03 from revision ranks and prefix sets without running either fixture."""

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


SIZES = (8, 16, 32, 64, 128, 256)
WRITERS = range(2, 8)
RELEVANT = range(1, 8)
POLICIES = ("direct", "newest", "target")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def same(actual, expected, at):
    """Check structure and primitive types too. JSON true must not match 1."""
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


def designs():
    """Keep each shared anchor only on its first sweep."""
    modules = [(n, 3, 2) for n in SIZES]
    writers = [(64, w, 2) for w in WRITERS]
    routing = [(64, 7, k) for k in RELEVANT]
    return dict.fromkeys(modules + writers + routing)


def traces(schedule, k):
    """Derive the visible revision from each input prefix, without mutating a store."""
    top = str(k)
    prefixes = [schedule[:i+1] for i in range(len(schedule))]
    public = [''.join(i for i in prefix if i <= top) for prefix in prefixes]
    direct = ''.join(s[-1:] or '0' for s in public)
    newest = ''.join(max(s, default='0') for s in public)
    target = ''.join(top if top in s else '0' for s in public)
    for display in (direct, newest, target):
        # All IDs are distinct. A public write is exactly a change in display.
        actions = ''.join(
            'abcdefg'[int(i)-1] if i > top else i if old != now else '.'
            for i, old, now in zip(schedule, '0' + display[:-1], display, strict=True)
        )
        yield actions + display


def expectations(w, k, rule):
    """Independent exact counts. Each public order has w!/k! embeddings."""
    total = factorial(w)
    projected = factorial(k)
    if rule == "direct":
        # Distinct public inputs produce distinct histories. Only ascending passes.
        histories, endings = projected, k
        final, correct = total // k, total // projected
        writes = total * k
    elif rule == "newest":
        # Every subset of smaller records followed by k is possible. A revision
        # is a record iff it is first among itself and all larger revisions.
        histories, endings = 2 ** (k - 1), 1
        final = correct = total
        writes = sum(total // j for j in range(1, k + 1))
    else:
        # Waiting for k hides an update unless k is first among public arrivals.
        histories, endings = 1, 1
        final, correct = total, total // k
        writes = total
    return dict(inputs=projected, histories=histories, endings=endings, final=final,
                correct=correct, hidden=final-correct,
                stale=total-correct if rule == "direct" else 0,
                missed=total-correct if rule == "target" else 0,
                privateOK=total, publicWrites=writes, ambiguous=0)


def witness(i, k):
    word = str(i)
    rest = ''.join(str(j) for j in range(1, k + 1) if j != i)
    routed = word if i <= k else ''
    return {"id": i, "without": "", "with": word, "before": 0,
            "after": i if i <= k else 0, "first": routed + rest, "last": rest + routed}


def oracle(n, w, k, schedules):
    roles = 'P' * k + 'C' * (w-k) + '.' * (n-w)
    columns = [[] for _ in POLICIES]
    for schedule in schedules:
        for column, value in zip(columns, traces(schedule, k), strict=True):
            column.append(value)
    policies = [
        dict(name=rule, js=column, ts=column, metrics=expectations(w, k, rule))
        for rule, column in zip(POLICIES, columns, strict=True)
    ]
    return dict(n=n, w=w, k=k, jsRoles=roles, tsRoles=roles,
                witnesses=[witness(i, k) for i in range(1, w + 1)], policies=policies)


def verdicts(cells, compiler):
    """Check observed results independently, preserving every missed forecast."""
    frozen = json.loads((HERE / "predictions.json").read_bytes(), object_pairs_hook=unique)
    by_cell = {(r["n"], r["w"], r["k"]): r for r in cells}
    modules = [by_cell[n, 3, 2] for n in SIZES]
    writers = [by_cell[64, w, 2] for w in WRITERS]
    routing = [by_cell[64, 7, k] for k in RELEVANT]
    policies = [p for c in cells for p in c["policies"]]
    witnesses = [s for c in cells for s in c["witnesses"]]

    def column(rows, key, index=0):
        return [r["policies"][index]["metrics"][key] for r in rows]

    def grid(key):
        return {rule: column(routing, key, j) for j, rule in enumerate(POLICIES)}

    def last(key):
        return [p["metrics"][key] for p in routing[-1]["policies"]]

    findings = {
        "P1": compiler,
        "P2": [
            len(cells),
            sum(len(p["js"]) for p in policies),
            sum(c["w"] * len(p["js"]) for c in cells for p in c["policies"]),
            sum(a != b for p in policies for a, b in zip(p["js"], p["ts"], strict=True)),
            sum(c["jsRoles"] != c["tsRoles"] for c in cells),
        ],
        "P3": [len({json.dumps(c["policies"], sort_keys=True) for c in modules}),
               len({c["jsRoles"] for c in modules})],
        "P4": dict(schedules=[factorial(c["w"]) for c in writers],
                   histories=column(writers, "histories"), correct=column(writers, "correct")),
        "P5": dict(inputs=column(routing, "inputs"), **grid("histories")),
        "P6": column(routing, "final"),
        "P7": grid("correct"),
        "P8": grid("hidden"),
        "P9": [
            sum(p["metrics"]["ambiguous"] for p in policies),
            sum(len(p["js"]) - p["metrics"]["privateOK"] for p in policies),
            sum(s["after"] != s["before"] for s in witnesses),
            sum(s["after"] == s["before"] for s in witnesses),
            sum(s["first"] != s["last"] for s in witnesses),
        ],
        "P10": dict(writes=last("publicWrites"), stale=last("stale"),
                    missed=last("missed"), endings=last("endings")),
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
    orders = {str(w): [''.join(p) for p in permutations("1234567"[:w])] for w in WRITERS}
    cells = [oracle(n, w, k, orders[str(w)]) for n, w, k in designs()]
    compiler = dict(strict=[], malformed=[2322], sameProgram=True, modules=270)
    scores = verdicts(cells, compiler)
    expected = dict(seal=seal, versions=dict(node="v24.15.0", typescript="5.9.2"),
                    compiler=compiler, orders=orders, cells=cells, verdicts=scores)
    same(saved, expected, "results")
    evidence = (HERE / "evidence.js").read_bytes()
    check(evidence == b"window.S03=" + raw.strip() + b";\n", "Browser evidence mismatch")
    return dict(cells=len(cells), pairs=sum(len(p["js"]) for c in cells for p in c["policies"]),
                snapshots=2 * sum(c["w"] * len(p["js"]) for c in cells for p in c["policies"]),
                misses=[s["id"] for s in scores if not s["match"]], seal=seal)


if __name__ == "__main__":
    check(len(sys.argv) <= 2, "Usage: python3 verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
