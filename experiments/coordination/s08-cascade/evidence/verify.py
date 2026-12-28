"""Independent S08 oracle. No language implementation or simulator is imported."""

import hashlib
import itertools
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "4e41c35eaba358e80933bb9ecdfbf1f0c76fecf7264da6adf5713a60dce8c21c"


class InvalidEvidence(ValueError):
    """Evidence is inconsistent with the sealed inputs or the independent derivation."""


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


def routes(branches, depth):
    """A path is a word of sibling ordinals. Shortlex order gives FIFO here.

    There is one incoming edge per record. Suppressing a delivery can remove
    a subtree, but cannot change the order among surviving nodes.
    """
    labels = {}
    for level in range(depth + 1):
        for word in itertools.product(range(1, branches + 1), repeat=level):
            labels[word] = len(labels)
            path = tuple(labels[word[:n]] for n in range(level + 1))
            yield word, path


def events(paths, reply, policy, cut, second):
    """Decide each record from its complete path, without propagating writes."""
    for word, path in paths:
        level = len(word)
        if level and (cut == -1 or cut in path[1:] or second in path[1:]):
            continue
        stop = None
        if policy == 4 or (policy == 1 and reply == 1):
            stop = 0
        elif policy == 2 and reply == 1:
            stop = 2
        elif policy == 3 and reply == 1 and 1 in word:
            stop = 1 + word.index(1)
        if stop is None or level <= stop:
            yield path[-1], path[-2] if level else -1, level, 0 if stop == level else reply


def encoded(values, separator=" "):
    return separator.join(map(str, values))


def summarize(case, paths, history, intact):
    b, d, reply, policy, cut, second = case
    written = {i: level for i, _, level, value in history if value}
    wrong = [(t, i, level) for t, (i, _, level, value) in enumerate(history, 1) if value == 1]
    tick, first, _ = wrong[0] if wrong else (-1, -1, -1)

    # Compare IDs as sets, checking each intervention removes exactly those
    # intact deliveries below a disabled link, including any refused listener.
    absent = set(intact) - {evt[0] for evt in history}
    expected = {i for i in intact if i and
                (cut == -1 or set(paths[i][1][1:]).intersection((cut, second)))}
    require(absent == expected, f"subtree {case}")
    missing = sum(i not in written for i in range(len(paths))) if reply == 2 else 0
    return dict(
        b=b, d=d, reply=reply, policy=policy, cut=cut, second=second,
        deliveries=len(history), writes=len(written), refusals=len(history) - len(written),
        depth=max(row[2] for row in history), writeDepth=max(written.values(), default=-1),
        firstId=first, firstTick=tick, direct=sum(level == 0 for _, _, level in wrong),
        downstream=sum(level > 0 for _, _, level in wrong), forbidden=len(wrong),
        persisted=sum(level == 2 for _, _, level in wrong),
        after=len(history) - tick if wrong else 0, missed=missing, removed=len(absent),
        prevented=sum(intact[i] == 1 for i in absent),
        addedMisses=sum(intact[i] == 2 for i in absent),
    )


def contrast(group, rows, kind, other):
    b, d, reply, policy = group
    arms = [(1, other), (other, 0), (1, 0), (0, 0)]

    def values(key):
        off, first, second, both = [rows[group + arm][key] for arm in arms]
        return [off, first, second, both, (both - second) - (first - off)]

    return dict(b=b, d=d, reply=reply, policy=policy, kind=kind,
                forbidden=values("forbidden"), missed=values("missed"))


def derive():
    rows, contrasts, traces = {}, [], []
    for b, d in itertools.product((1, 2, 3), range(5)):
        paths = list(routes(b, d))
        require(len(paths) == sum(b ** j for j in range(d + 1)), f"inventory {b} {d}")
        pairs = [("series", b + 1), ("parallel", 2)] if b >= 2 and d >= 2 else []
        cuts = [(0, 0), (-1, 0)] + [(i, 0) for i in range(1, len(paths))]
        cuts.extend((1, other) for _, other in pairs)
        for reply, policy in itertools.product((1, 2), range(5)):
            group = b, d, reply, policy
            intact = {}
            for cut, second in cuts:
                case = group + (cut, second)
                history = list(events(paths, reply, policy, cut, second))
                if (cut, second) == (0, 0):
                    intact = {i: value for i, _, _, value in history}
                rows[case] = summarize(case, paths, history, intact)
                traces.append(" ".join(encoded(event, ",") for event in history))
            contrasts.extend(contrast(group, rows, kind, other) for kind, other in pairs)
    return rows, contrasts, traces


def measures(rows, contrasts, disagreements):
    intact = [row for case, row in rows.items() if case[-2:] == (0, 0)]
    series = {c["reply"]: c for c in contrasts
              if (c["b"], c["d"], c["policy"], c["kind"]) == (3, 4, 0, "series")}
    return {
        "inventory": sum(r["writes"] for r in intact if r["policy"] == 0 and r["reply"] == 2),
        "descendants": rows[3, 4, 1, 0, 0, 0]["downstream"],
        "durable": rows[3, 4, 1, 0, 0, 0]["persisted"],
        "valid": sum(r["forbidden"] + r["missed"] for r in intact
                     if r["reply"] == 2 and r["policy"] != 4),
        "unwired": max(r["forbidden"] for r in rows.values() if r["reply"] == 1 and r["cut"] == -1),
        "lost": rows[3, 4, 2, 0, -1, 0]["missed"],
        "screen": sum(r["writes"] for r in intact if r["reply"] == 1 and r["policy"] == 1),
        "deny": sum(r["missed"] for r in intact if r["reply"] == 2 and r["policy"] == 4),
        "storage": rows[3, 4, 1, 2, 0, 0]["after"],
        "protected": sum(r["persisted"] for r in intact if r["reply"] == 1 and r["policy"] == 2),
        "partial": rows[3, 4, 1, 3, 0, 0]["writes"],
        "ineffective": sum(r["prevented"] == 0 for (b, d, v, p, i, j), r in rows.items()
                           if (b, d, v, p) == (3, 4, 1, 3) and i > 0 and j == 0),
        "branch": rows[3, 4, 1, 0, 1, 0]["prevented"],
        "series": series[1]["forbidden"][-1],
        "cost": series[2]["missed"][-1],
        "parallel": sum(c[key][-1] != 0 for c in contrasts if c["kind"] == "parallel"
                        for key in ("forbidden", "missed")),
        "agreement": disagreements,
    }


def unique(fields):
    result = dict(fields)
    require(len(result) == len(fields), "duplicate JSON property")
    return result


def compare(actual, expected, name):
    """Require the same tree, including exact numeric types and array order."""
    require(type(actual) is type(expected), f"{name} type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(), f"{name} keys")
        for key in expected:
            compare(actual[key], expected[key], f"{name}.{key}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{name} length")
        for n, item in enumerate(expected):
            compare(actual[n], item, f"{name}[{n}]")
    elif actual != expected:
        raise InvalidEvidence(f"{name} expected {expected!r}, got {actual!r}")


def check_lines(data, expected, name):
    # Preserve delimiters, including the final LF.
    lines = data.decode().splitlines(keepends=True)
    require(len(lines) == len(expected), f"{name} line count")
    for n, (actual, target) in enumerate(zip(lines, expected), 1):
        require(actual == target + "\n", f"{name} line {n}")
    return lines


def verify(load=read):
    check_manifest(load, "forecast.sha256", FORECAST, {"PROTOCOL.md", "predictions.json"})
    seal = load("freeze.lock").decode().strip()
    required = {
        "forecast.sha256", "PROTOCOL.md", "predictions.json", "replay.ts", "replay.kk",
        "grid.mjs", "score.mjs", "run.mjs", "verify.py", "test_verify.py",
        "../S07-the-cost-of-operational-guarantees/compiler.json",
    }
    required.update("../S06.3-the-cost-of-distinct-decisions/" + dep
                    for dep in ("compiler.json", "erase.mjs", "toolchain.mjs"))
    check_manifest(load, "freeze.sha256", seal, required)
    rows, contrasts, traces = derive()
    check_lines(load("cases.txt"), [encoded(case) for case in rows], "cases.txt")
    languages = ["js", "ts", "kk"]
    raw = []
    for lang in languages:
        path = f"traces/{lang}.txt"
        raw.append(check_lines(load(path), traces, path))
    measures_by_id = measures(rows, contrasts, sum(len(set(group)) != 1 for group in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(measures_by_id), "prediction IDs")
    for item in forecasts:
        item["actual"] = measures_by_id[item["id"]]

    results = dict(seal=seal, languages=languages, rows=list(rows.values()),
                   contrasts=contrasts, forecasts=forecasts)
    compare(json.loads(load("results.json"), object_pairs_hook=unique), results, "results.json")
    payload = load("data.js")
    prefix, suffix = b"window.S08=", b";\n"
    require(payload.startswith(prefix) and payload.endswith(suffix), "data.js envelope")
    compare(json.loads(payload[len(prefix):-len(suffix)], object_pairs_hook=unique),
            dict(results, traces=traces), "data.js")
    return results


if __name__ == "__main__":
    report = verify()
    print(f"Verified {len(report['rows'])} histories in each language, "
          f"{len(report['contrasts'])} four-arm comparisons and "
          f"{len(report['forecasts'])} forecast scores.")
    misses = [item["id"] for item in report["forecasts"] if item["actual"] != item["expected"]]
    print("Forecast misses", misses)
