"""Independent S09 oracle. No language implementation or simulator is imported."""

import hashlib
import itertools
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "469176887582d2fe32955f61b359a653896ffc0847a3066360cba679c451fad2"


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


ORDERS = ("AaBb", "BbAa", "ABba", "BAab", "ABab", "BAba")
DISPLAYS = ((0, 1, 2), (0, 1, 1), (0, 0, 2), (0, 1, 0), (0, 0, 0))
OUTCOMES = ("wrong", "values", "forbidden", "missed", "end")


def derive_history(case):
    """Infer claims from intervals. Read actual state from a publication log."""
    order, layout, profile, policy, mask = case
    plan = ORDERS[order]
    display = DISPLAYS[profile]
    targets = {1: 0, 2: layout}
    opens = {1: plan.index("A") + 1, 2: plan.index("B") + 1}
    closes = {1: plan.index("a") + 1, 2: plan.index("b") + 1}

    def live(panel, tick):
        return mask & panel and opens[panel] <= tick < closes[panel]

    def contract(tick):
        # Derive both owners anew, including idle slots and the initial state.
        return [max((p for p in targets if live(p, tick) and targets[p] == reg),
                    key=opens.get, default=0) for reg in range(2)]

    log = {0: [(0, 0)], 1: [(0, 0)]}

    def saved(panel, tick):
        if not live(panel, tick):
            return -1
        predecessor = max(pair for pair in log[targets[panel]] if pair[0] < opens[panel])[1]
        # In Splice, a prior owner that retired since capture has no claim.
        if policy == 5 and predecessor and not live(predecessor, tick):
            return 0  # With two panels the retired predecessor always saved base.
        return predecessor

    history, steps = [], []
    first = restore = -1
    for tick, event in enumerate(plan, 1):
        panel = 1 if event.upper() == "A" else 2
        target = targets[panel]
        before, required = contract(tick - 1), contract(tick)
        installed = log[target][-1][1]
        publish = -1
        if mask & panel and policy != 6:
            if event.isupper():
                publish = panel
            elif policy == 3:
                publish = 0
            elif policy == 4:
                if installed != required[target]:
                    publish = required[target]
            else:
                guards = {0: True, 1: installed == panel, 5: installed == panel,
                          2: display[installed] == display[panel]}
                if guards[policy]:
                    publish = saved(panel, tick - 1)

        if publish != -1:
            log[target].append((tick, publish))
        actual = [log[reg][-1][1] for reg in range(2)]
        history.append((publish, *actual, saved(1, tick), saved(2, tick)))
        wrong = sum(a != r for a, r in zip(actual, required))
        values = sum(display[a] != display[r] for a, r in zip(actual, required))
        forbidden = int(publish != -1 and publish != required[target])
        missed = int(before != required and publish != required[target])
        if wrong and first == -1:
            first = tick
        if forbidden and event.islower() and restore == -1:
            restore = tick
        steps.append(dict(required=required, wrong=wrong, values=values,
                          forbidden=forbidden, missed=missed))

    final = list(history[-1][1:3])
    totals = {k: sum(s[k] for s in steps) for k in OUTCOMES[:-1]}
    row = dict(order=order, layout=layout, profile=profile, policy=policy, mask=mask,
               **totals, end=steps[-1]["wrong"], first=first, restore=restore,
               final=final, display=[display[x] for x in final],
               writes=sum(len(entries)-1 for entries in log.values()), steps=steps)
    return row, history


def failed(row):
    return any(row[k] for k in ("wrong", "forbidden", "missed"))


def derive():
    legal = {"".join(p) for p in itertools.permutations("AaBb")
             if p.index("A") < p.index("a") and p.index("B") < p.index("b")}
    require(legal == set(ORDERS), "schedule coverage")
    rows, contrasts, histories = {}, {}, {}
    for group in itertools.product(range(len(ORDERS)), range(2), range(len(DISPLAYS)), range(7)):
        order, layout, profile, policy = group
        arms = []
        for mask in range(4):
            case = group + (mask,)
            rows[case], histories[case] = derive_history(case)
            arms.append(rows[case])
        collision = policy != 6 and failed(arms[-1]) and not any(map(failed, arms[:3]))
        result = dict(order=order, layout=layout, profile=profile, policy=policy,
                      collision=collision)
        for metric in OUTCOMES:
            off, a, b, both = [row[metric] for row in arms]
            result[metric] = [off, a, b, both, (both - b) - (a - off)]
        contrasts[group] = result
    return rows, contrasts, histories


def measures(rows, contrasts, histories, disagreements):
    collisions = [rows[g + (3,)] for g, entry in contrasts.items() if entry["collision"]]
    witness = contrasts[ORDERS.index("ABab"), 0, 0, 0]
    public = internal = 0
    for (order, layout, profile, policy, mask), live in histories.items():
        if policy == 4:
            splice = histories[order, layout, profile, 5, mask]
            public += any(x[:3] != y[:3] for x, y in zip(live, splice))
            internal += any(x[3:] != y[3:] for x, y in zip(live, splice))

    def overlap(policy):
        return sum(row["wrong"] for (order, layout, _, rule, mask), row in rows.items()
                   if order in (4, 5) and (layout, rule, mask) == (0, policy, 3))

    return {
        "solo": sum(failed(r) for r in rows.values() if r["mask"] in (1, 2) and r["policy"] != 6),
        "private": sum(r["layout"] == 1 for r in collisions),
        "disjoint": sum(r["order"] in (0, 1) for r in collisions),
        "nested": sum(r["order"] in (2, 3) for r in collisions),
        "partial": sum(r["order"] in (4, 5) for r in collisions),
        "snapshot": overlap(0),
        "owner": overlap(1),
        "value": overlap(2),
        "default": sum(failed(r) and r["end"] == 0 for r in rows.values()
                       if r["mask"] == 3 and r["policy"] == 3),
        "hidden": sum(r["end"] == 0 for r in collisions),
        "blind": sum(r["values"] == 0 for r in collisions),
        "excess": witness["wrong"][-1],
        "missed": witness["missed"][-1],
        "valueOnly": sum(r["end"] == 0 and (r["layout"], r["profile"], r["policy"]) == (0, 1, 2)
                         for r in collisions),
        "repaired": sum(failed(r) for r in rows.values() if r["policy"] in (4, 5)),
        "public": public,
        "internal": internal,
        "silence": sum(c["wrong"][-1] < 0 for c in contrasts.values() if c["policy"] == 6),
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
    rows, contrasts, histories = derive()
    traces = [" ".join(",".join(map(str, event)) for event in events)
              for events in histories.values()]
    check_lines(load("cases.txt"), [" ".join(map(str, case)) for case in rows], "cases.txt")
    languages = ["js", "ts", "kk"]
    raw = []
    for lang in languages:
        path = f"traces/{lang}.txt"
        raw.append(check_lines(load(path), traces, path))
    measures_by_id = measures(rows, contrasts, histories, sum(len(set(group)) != 1 for group in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(measures_by_id), "prediction IDs")
    for item in forecasts:
        item["actual"] = measures_by_id[item["id"]]

    results = dict(seal=seal, languages=languages, rows=list(rows.values()),
                   contrasts=list(contrasts.values()), forecasts=forecasts)
    compare(json.loads(load("results.json"), object_pairs_hook=unique), results, "results.json")
    payload = load("data.js")
    prefix, suffix = b"window.S09=", b";\n"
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
