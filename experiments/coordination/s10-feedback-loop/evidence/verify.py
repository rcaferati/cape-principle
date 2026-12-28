"""Independent S10 oracle. No language implementation or simulator is imported."""

import hashlib
import itertools
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "a77dbc805acc9e39fc7c35f9640289b3b05b5de2bd8921a3c52287dd2f6bb682"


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


CHECKPOINTS = (1, 8, 16, 32, 64)
MEASURES = ("duplicates", "missed", "deliveries", "pending")


def generations(scene, fanout, policy, mask):
    """Expand a tree one whole generation at a time, without a queue.

    FIFO visits all siblings at one depth before reaching their children.
    Within any generation every event has the same type. Each accepted
    emission produces one contiguous family of fanout children. The screen
    already has the incoming revision. A conditional write can therefore
    only occur at the root, when V brings a new revision to storage.
    """
    kind = "V" if scene else "S"
    population = 1
    births = kind
    actions = []
    emissions = []
    spent = 0
    while population and len(actions) < max(CHECKPOINTS):
        width = min(population, max(CHECKPOINTS) - len(actions))
        target = 1 if kind == "S" else 2
        accepted = bool(mask & target)
        if policy in (1, 2):
            accepted &= not actions and scene in ((2,) if policy == 1 else (1, 2))
        actions.extend([target if accepted else 0] * width)
        parents = width if accepted else 0
        if policy == 3 and kind == "S":
            parents = 0
        if policy == 4:
            parents = min(parents, 10 - spent)
        emissions.extend([True] * parents + [False] * (width - parents))
        spent += parents
        population = parents * fanout
        kind = "V" if kind == "S" else "S"
        births += kind * population
    return births, actions, emissions


def snapshots(case):
    """Project the generation ledger onto the regular service clock."""
    scene, cadence, fanout, policy, mask = case
    births, actions, emissions = generations(scene, fanout, policy, mask)
    revision = 2 if scene else 1
    for tick in range(max(CHECKPOINTS) + 1):
        served = min((tick + cadence - 1) // cadence, len(actions))
        emitted = sum(emissions[:served])
        pending = births[served:1 + fanout * emitted]
        service = tick == 1 + (served - 1) * cadence and served > 0
        delivered = births[served - 1] if service else "-"
        write = actions[served - 1] if service else 0
        store = revision if 2 in actions[:served] else 1
        credit = 10 - emitted if policy == 4 else -1
        cooldown = (-tick) % cadence if pending else 0
        yield delivered, write, revision, store, credit, cooldown, pending or "-"


def prefix(case, trace, t):
    """Check the ordered certificate rules with the tick-zero state included."""
    scene, cadence, fanout, policy, mask = case
    frames = trace[:t + 1]
    sizes = [len(x[-1]) if x[-1] != "-" else 0 for x in frames]
    saves = [i for i, x in enumerate(frames) if x[1] == 2]
    extra = saves[1 if scene else 0:]
    served = sum(x[0] != "-" for x in frames)
    empty = sizes.index(0) if 0 in sizes else -1
    start = end = -1
    if empty >= 0:
        require(not any(sizes[empty:]), "work after settling")
        status = "settled"
    else:
        # Only revision state, credits, scheduler phase and ordered packets
        # enter the key. Delivered and write describe the past transition.
        keys = [x[2:] for x in frames]
        for i in range(1, t + 1):
            if keys[i] in keys[:i]:
                start, end = keys.index(keys[i]), i
                require(any(x[0] != "-" for x in frames[start + 1:end + 1]), "empty cycle")
                break
        if end >= 0:
            status = "recurrent"
        elif (policy, mask, fanout) == (0, 3, 2) and served:
            for i, n in enumerate(sizes):
                require(n == 1 + (i + cadence - 1) // cadence, "backlog invariant")
            status = "growing"
        else:
            status = "unresolved"
    return dict(t=t, deliveries=served, screenWrites=sum(x[1] == 1 for x in frames),
                saves=len(saves), duplicates=len(extra), missed=int(scene != 0 and not saves),
                pending=sizes[-1], peak=max(sizes), firstDuplicate=extra[0] if extra else -1,
                settledAt=empty, status=status, cycleStart=start, cycleEnd=end)


def derive():
    rows, contrasts, histories = {}, {}, {}
    for group in itertools.product(range(3), (1, 3), (1, 2), range(5)):
        scene, cadence, fanout, policy = group
        fields = dict(input=scene, c=cadence, f=fanout, policy=policy)
        for mask in range(4):
            case = group + (mask,)
            trace = list(snapshots(case))
            histories[case] = trace[1:]
            rows[case] = dict(fields, mask=mask,
                              prefixes=[prefix(case, trace, t) for t in CHECKPOINTS])
        for j, t in enumerate(CHECKPOINTS):
            result = dict(fields, t=t)
            for name in MEASURES:
                off, a, b, both = [rows[group + (m,)]["prefixes"][j][name] for m in range(4)]
                result[name] = [off, a, b, both, (both - b) - (a - off)]
            contrasts[group + (t,)] = result
    return rows, contrasts, histories


def measures(rows, contrasts, disagreements):
    def sample(scene, cadence, fanout, policy, t=64):
        return rows[scene, cadence, fanout, policy, 3]["prefixes"][CHECKPOINTS.index(t)]

    def select(rule=None, scene=None, both=False, t=64):
        return [row["prefixes"][CHECKPOINTS.index(t)]
                for (i, c, f, p, m), row in rows.items()
                if (rule is None or p == rule) and (scene is None or i == scene)
                and (not both or m == 3)]

    echo = sample(0, 1, 1, 0, 8)
    double = sample(0, 1, 2, 0, 8)
    cycle = sample(0, 3, 1, 0)
    return {
        "echo": echo["duplicates"],
        "interaction": contrasts[0, 1, 1, 0, 8]["duplicates"][-1],
        "isolated": sum(r["prefixes"][-1]["duplicates"] for r in rows.values() if r["mask"] != 3),
        "period": cycle["cycleEnd"] - cycle["cycleStart"],
        "transient": sample(1, 3, 1, 0)["cycleEnd"],
        "double": double["duplicates"],
        "backlog": double["pending"],
        "slow": sample(0, 3, 2, 0)["pending"],
        "lost": sum(p["missed"] for p in select(1, 1, True)),
        "changed": sum(p["missed"] for p in select(1, 2, True)),
        "revision": sum(p["duplicates"] + p["missed"] for p in select(2, both=True)),
        "origin": sum(p["duplicates"] + p["missed"] for p in select(3, both=True)),
        "quiet": sample(1, 1, 2, 2)["screenWrites"],
        "refresh": sample(1, 1, 2, 3)["screenWrites"],
        "fuse": sum(p["status"] == "unresolved" for p in select(4, both=True, t=8)),
        "drain": max(p["settledAt"] for p in select(4)),
        "settled": sum(p["status"] == "settled" for p in select()),
        "cycles": sum(p["status"] == "recurrent" for p in select()),
        "growth": sum(p["status"] == "growing" for p in select()),
        "positive": sum(c["duplicates"][-1] > 0 for c in contrasts.values() if c["t"] == 64),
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
    measures_by_id = measures(rows, contrasts, sum(len(set(group)) != 1 for group in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(measures_by_id), "prediction IDs")
    for item in forecasts:
        item["actual"] = measures_by_id[item["id"]]

    results = dict(seal=seal, languages=languages, rows=list(rows.values()),
                   contrasts=list(contrasts.values()), forecasts=forecasts)
    compare(json.loads(load("results.json"), object_pairs_hook=unique), results, "results.json")
    payload = load("data.js")
    prefix, suffix = b"window.S10=", b";\n"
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
