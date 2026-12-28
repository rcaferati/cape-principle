"""S13 structural depth proof, reachable adversary, and independent replay."""

import hashlib
import importlib.util
from itertools import groupby, product
import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "9f76b761d25812220b3f47791e3f8b6330a98b375a9bb2f18b8017668a20ce75"


S12 = "../S12-the-local-change/"
S12_ARCHIVE = "9e1e0ec7f749095662b7af4f129aab8e323186af141df33536e82ea116806534"
S12_VERIFIER = "69cdce6b4d0265cace6f2c8e583f2c425f49814846bb1cea878c9f46532fcb9b"
BUDGETS = range(11)


class InvalidEvidence(ValueError):
    """Recorded evidence disagrees with its seal or with the independent model."""


def read(path):
    return (ROOT / path).read_bytes()


def require(ok, message):
    if not ok:
        raise InvalidEvidence(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def check_manifest(load, name, expected, required):
    manifest = load(name)
    require(digest(manifest) == expected, f"{name} digest")
    seen = set()
    for line in manifest.decode().splitlines():
        checksum, separator, path = line.partition("  ")
        require(separator and path and path not in seen, f"invalid entry in {name}")
        seen.add(path)
        require(digest(load(path)) == published(path, checksum), f"{name} changed input {path}")
    require(required <= seen, f"{name} omits {required - seen}")


def identify(n, observations):
    """Check full information before evaluating the cost of partial information."""
    labels = {}
    for x, verdict in observations:
        require(type(x) is int and 0 <= x < 4**n and type(verdict) is bool, "invalid assignment")
        if x in labels:
            require(labels[x] == verdict, "missing information: contradictory verdicts")
            raise InvalidEvidence("duplicate assignment")
        labels[x] = verdict
    require(len(labels) == 4**n, "missing assignment")
    return "".join("P" if labels[x] else "F" for x in range(4**n))


def source_tables():
    """Run the pinned independent S12 verifier, including its raw histories."""
    verifier = ROOT / S12 / "verify.py"
    require(digest(verifier.read_bytes()) == published(S12 + "verify.py", S12_VERIFIER), "S12 verifier identity")
    spec = importlib.util.spec_from_file_location("s12_verify", verifier)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    worlds = module.verify()["worlds"]
    tables = []
    for n in range(6):
        for kind in ("C" if n < 2 else "UPC"):
            rows = sorted((w for w in worlds if w["n"] == n and w["kind"] == kind),
                          key=lambda w: w["x"])
            for version, name in enumerate(("original", "proposed")):
                labels = identify(n, [(w["x"], w[name]["pass"]) for w in rows])
                sizes = [w[name]["size"] for w in rows]
                tables.append(dict(n=n, kind=kind, version=version, labels=labels, sizes=sizes))
    return tables


@lru_cache(maxsize=None)
def partitions(n):
    """Bit x in a set of configurations means the hidden world could be x."""
    universe = (1 << (4**n)) - 1
    result = []
    for b in range(2*n):
        on = sum(1 << x for x in range(4**n) if x & (1 << b))
        result.append((universe, universe ^ on, on))
    return universe, result


def adversary(n, k, passing):
    """Check every next question at every state reachable by the lower bound."""
    universe, answers = partitions(n)
    coupled = (1 << (2*k)) - 1
    stack = [(0, 0, universe)]
    seen = set()
    while stack:
        known, values, possible = stack.pop()
        if (known, values) in seen:
            continue
        seen.add((known, values))
        require(possible & passing, "adversary lost passing completion")
        if (known & coupled) == coupled:
            require(not possible & ~passing, "adversary exposed an unsafe pair")
            continue
        require(possible & ~passing, "early decision against adversary")
        for b, partition in enumerate(answers):
            if known & (1 << b):
                continue
            # First answers keep the writer dangerous, second answers neutralize it.
            # If guard is asked first, it is off, followed by route off.
            second = bool(known & (1 << (b ^ 1)))
            on = b < 2*k and second == bool(b % 2)
            stack.append((known | (1 << b), values | (int(on) << b),
                          possible & partition[1 + int(on)]))


def structural_policy(n, k, labels):
    """Derive depths without solving the minimax recurrence.

    Each pair that is neither confirmed safe nor confirmed unsafe still
    needs all its remaining bits in the worst case. Any of those bits is
    an optimal next query. A question outside them wastes a query.
    """
    universe, answers = partitions(n)
    passing = sum(1 << x for x, v in enumerate(labels) if v == "P")
    adversary(n, k, passing)
    records = []
    for digits in product(range(3), repeat=2*n):
        trits = digits[::-1]
        possible = universe
        for b, t in enumerate(trits):
            possible &= answers[b][t]
        live = []
        exposed = False
        for b in range(0, 2*k, 2):
            route, guard = trits[b:b+2]
            if route == 1 or guard == 2:
                continue
            if route and guard:
                exposed = True
                break
            if not route:
                live.append(b)
            if not guard:
                live.append(b+1)
        if exposed:
            require(possible and not (possible & passing), "expected uniform failure")
            records.append("0F")
        elif not live:
            require(possible and not (possible & ~passing), "expected uniform pass")
            records.append("0P")
        else:
            require(possible & passing and possible & ~passing, "expected ambiguity")
            records.append(f"{len(live):X}{min(live)}")
    return "".join(records)


def replay(t):
    """Traverse the decision tree by partitioning all remaining worlds together."""
    labels, sizes = t["labels"], t["sizes"]
    n = t["n"]
    k = n if t["kind"] == "C" else 1
    policy = structural_policy(n, k if t["version"] else 0, labels)
    depth = int(policy[0], 16)
    paths = [None] * len(labels)
    leaves = [None] * len(labels)
    pairs = [None] * len(BUDGETS)

    def descend(address, path, remaining):
        require(remaining, "unreachable branch")
        action = policy[2*address+1]
        if action in ("P", "F"):
            for x in remaining:
                require(paths[x] is None and len(path) >= sizes[x], "invalid leaf")
                paths[x], leaves[x] = path, action
            return
        require(action not in path and len(path) < depth, "invalid policy path")
        good = min(x for x in remaining if labels[x] == "P")
        bad = min(x for x in remaining if labels[x] == "F")
        if pairs[len(path)] is None or good < pairs[len(path)][0]:
            pairs[len(path)] = [good, bad]
        b = int(action)
        for value in (0, 1):
            subset = [x for x in remaining if (x >> b) & 1 == value]
            descend(address + (1 + value) * 3**b, path + action, subset)

    descend(0, "", range(len(labels)))
    require(max(map(len, paths)) == depth, "tree depth")
    budgets = []
    for b in BUDGETS:
        done = [leaf for path, leaf in zip(paths, leaves) if len(path) <= b]
        unresolved = len(labels) - len(done)
        require(bool(unresolved) == (pairs[b] is not None) == (b < depth), "budget witness")
        budgets.append({"pass": done.count("P"), "fail": done.count("F"), "open": unresolved,
                        "fit": sum(size <= b for size in sizes), "pair": pairs[b]})
    t.update(depth=depth, policy=policy, paths=paths, budgets=budgets)
    return sum(leaf != target for leaf, target in zip(leaves, labels))


def crossing(depths, budget):
    spans = []
    for exceeds, run in groupby(range(len(depths)), lambda i: depths[i] > budget):
        if exceeds:
            segment = list(run)
            spans.append([segment[0], segment[-1]])
    first = spans[0][0] if spans else None
    persistent = (len(spans) == 1 and spans[0][1] == len(depths)-1) if spans else None
    return dict(first=first, intervals=spans, persistent=persistent)


@lru_cache(maxsize=1)
def reconstruct():
    tables = source_tables()
    wrong = sum(replay(t) for t in tables)
    require(not wrong, "wrong verdict at completion")
    curves = [[t["depth"] for t in tables if t["version"] == v and t["kind"] == "C"]
              for v in (0, 1)]
    boundaries = [[crossing(curve, b) for b in BUDGETS] for curve in curves]
    labels = tables[-1]["labels"]
    fixed = [sum(labels[x ^ (1 << omitted)] != label for x, label in enumerate(labels))
             for omitted in range(10)]
    return tables, boundaries, fixed, wrong


def scores(tables, boundaries, fixed, wrong, disagreements):
    levels = [t["depth"] for t in tables if t["kind"] == "C" and t["version"]]
    largest = tables[-1]
    curve = largest["budgets"]
    crossing = boundaries[1]
    return {
        "conflicts": 0,  # identify() checked every table before optimization
        "original": max(t["depth"] for t in tables if not t["version"]),
        "empty": levels[0], "one": levels[1], "two": levels[2], "three": levels[3],
        "four": levels[4], "five": levels[5],
        "unrelated": max(t["depth"] for t in tables if t["kind"] == "U" and t["version"]),
        "private": max(t["depth"] for t in tables if t["kind"] == "P" and t["version"]),
        "cross0": crossing[0]["first"], "cross4": crossing[4]["first"],
        "cross5": crossing[5]["first"], "cross9": crossing[9]["first"],
        "cross10": sum(d > 10 for d in levels),
        "persistent": sum(c["persistent"] is True for c in crossing),
        "fit": curve[5]["fit"], "pass5": curve[5]["pass"], "fail5": curve[5]["fail"],
        "open5": curve[5]["open"], "open9": curve[9]["open"],
        "hiddenPass": curve[9]["pair"][0], "hiddenFail": curve[9]["pair"][1],
        "open10": curve[10]["open"], "fixedMin": min(fixed), "fixedMax": max(fixed),
        "gap": max(len(p) - c for p, c in zip(largest["paths"], largest["sizes"])),
        "wrong": wrong, "agreement": disagreements,
    }


def unique(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "duplicate JSON key")
    return obj


def compare(value, expected, name):
    require(type(value) is type(expected), f"{name} type")
    if isinstance(expected, dict):
        require(value.keys() == expected.keys(), f"{name} keys")
        for key in expected:
            compare(value[key], expected[key], f"{name}.{key}")
    elif isinstance(expected, list):
        require(len(value) == len(expected), f"{name} length")
        for i, item in enumerate(expected):
            compare(value[i], item, f"{name}[{i}]")
    elif value != expected:
        raise InvalidEvidence(f"{name} value")


def check_lines(load, path, expected):
    raw = load(path)
    require(raw.endswith(b"\n"), f"{path} missing LF")
    rows = raw[:-1].decode().split("\n")
    require(len(rows) == len(expected), f"{path} line count")
    if rows != expected:
        i = next(i for i, pair in enumerate(zip(rows, expected), 1) if pair[0] != pair[1])
        raise InvalidEvidence(f"{path} line {i}")
    return rows


def verify(load=read):
    check_manifest(load, "forecast.sha256", FORECAST, {"PROTOCOL.md", "predictions.json"})
    lock = load("freeze.lock")
    seal = lock.decode().strip()
    require(lock == (seal + "\n").encode(), "freeze.lock format")
    required = {
        "forecast.sha256", "PROTOCOL.md", "predictions.json", "replay.ts", "replay.kk",
        "grid.mjs", "score.mjs", "run.mjs", "verify.py", "test_verify.py",
        "../S07-the-cost-of-operational-guarantees/compiler.json",
    }
    required.update("../S06.3-the-cost-of-distinct-decisions/" + dep
                    for dep in ("compiler.json", "erase.mjs", "toolchain.mjs"))
    required.update(S12 + name for name in ("results.json", "verify.py", "freeze.sha256", "freeze.lock"))
    check_manifest(load, "freeze.sha256", seal, required)
    require(digest(load(S12 + "results.json")) == S12_ARCHIVE, "S12 identity")
    tables, boundaries, fixed, wrong = reconstruct()
    cases = [f"{t['n']} {t['kind']} {t['version']} {t['labels']}" for t in tables]
    check_lines(load, "cases.txt", cases)
    languages = ["js", "ts", "kk"]
    policies = [t["policy"] for t in tables]
    raw = [check_lines(load, f"traces/{lang}.txt", policies) for lang in languages]
    outcomes = scores(tables, boundaries, fixed, wrong, sum(len(set(row)) != 1 for row in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(outcomes), "prediction IDs")
    for item in forecasts:
        item["actual"] = outcomes[item["id"]]
    expected = dict(seal=seal, languages=languages, tables=tables, boundaries=boundaries,
                    fixed=fixed, forecasts=forecasts)
    summary = load("results.json")
    require(summary.endswith(b"\n"), "results.json missing LF")
    results = json.loads(summary, object_pairs_hook=unique)
    compare(results, expected, "results.json")
    require(json.dumps(results, ensure_ascii=False, separators=(",", ":")).encode() + b"\n" == summary,
            "results.json compact serialization")
    require(load("data.js") == b"window.S13=" + summary[:-1] + b";\n", "data.js payload")
    return results


if __name__ == "__main__":
    report = verify()
    tables = report["tables"]
    states = sum(len(t["policy"]) // 2 for t in tables)
    paths = sum(len(t["paths"]) for t in tables)
    print(f"Verified S12, {len(tables)} tables, {states} partial states per language, "
          f"{paths} completed paths, adversary, boundaries, fixed controls, "
          f"{len(report['forecasts'])} forecasts and data.js.")
    print("Forecast misses", [f["id"] for f in report["forecasts"] if f["expected"] != f["actual"]])
