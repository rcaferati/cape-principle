"""Independent reconstruction from slot positions and sets of opposite worlds."""

import hashlib
import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "789f240751dd3741af9613317ac1aa82410e646274224e8913dcdc4ffe9b0b2a"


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


def derive(n, kind, x, gap, proposed):
    """The owner divides the modules into two known intervals."""
    modules = set(range(1, n + 1))
    routed = {i for i in modules if x & (4 ** (i-1))}
    guarded = {i for i in modules if x & (2 * 4 ** (i-1))}
    coupled = modules if kind == "C" else modules & {1}
    unrelated = (modules - coupled) if kind == "U" else set()
    owed = (routed - coupled) if kind == "P" else set()

    # Neither a later overwrite nor an intervening private save excuses
    # a stale publication. Before the owner, slot i is module i's turn.
    exposed = (coupled & routed) - guarded
    stale = {i for i in exposed if proposed and i <= gap}
    onset = min(stale, default=-1)
    actions = {}
    for code, positions in [
        ("U", unrelated), ("D", modules - unrelated - routed),
        ("G", coupled & routed & guarded), ("F", exposed - stale),
        ("P", owed), ("W", stale)
    ]:
        for i in positions:
            require(i not in actions, "ambiguous action")
            actions[i] = code
    require(actions.keys() == modules, "missing action")

    line = []
    updates = []
    for t in range(1, 7):
        # The protected key is empty up to its first write, revision 0
        # until the owner if that write was stale, and revision 1 thereafter.
        rev = "1" if t > gap else ("0" if 0 < onset <= t else "-")
        if t == gap+1:
            code, i = "N", 0
        elif t > n+1:
            code, i = "I", 0
        else:
            i = t if t <= gap else t-1
            code = actions[i]
        if code in ("P", "N"):
            updates.append(i)
        line.append(f"{code}{i}/{rev}")

    required = owed | {0}
    require(len(updates) == len(set(updates)) and set(updates) <= required,
            "unexpected or repeated publication")
    missed = len(required - set(updates))
    fields = dict(stale=len(stale), missed=missed, private=len(set(updates) - {0}),
                  first=onset, final=int(rev))
    return " ".join(line), fields


def failed(report, gap):
    return bool(report["stale"][gap] or report["missed"][gap] or report["final"][gap] != 1)


@lru_cache(maxsize=None)
def subcubes(n):
    """Universe bit y denotes configuration y. Cache both answers to each question."""
    total = 4**n
    universe = (1 << total) - 1
    levels = [[] for _ in range(2*n+1)]
    for q in range(total):
        levels[q.bit_count()].append(q)
    answers = {}
    for i in range(2*n):
        bit = 1 << i
        yes = sum(1 << y for y in range(total) if y & bit)
        answers[bit] = (universe ^ yes, yes)
    return universe, levels, answers


def certify(n, reports):
    """Intercept the full set of opposite verdicts with the known answers.

    At Q = 0 every opposite configuration is possible. Add a single bit to
    a previously checked smaller Q. Intersection removes exactly those
    candidates that disagree on the new answer. An empty set proves the
    verdict. Keep every first-depth proof and the least surviving y at
    every earlier depth, including queries about unrelated modules.
    """
    universe, levels, answers = subcubes(n)
    require(len(reports) == 4**n, "incomplete truth table")
    good = sum(1 << x for x, report in enumerate(reports) if report["pass"])
    for x, report in enumerate(reports):
        survivors = {0: universe ^ good if report["pass"] else good}
        for size, masks in enumerate(levels):
            forcing = []
            for q in masks:
                if q:
                    bit = q & -q
                    survivors[q] = survivors[q ^ bit] & answers[bit][bool(x & bit)]
                if not survivors[q]:
                    forcing.append(q)
            if forcing:
                witnesses = []
                for q in sorted(survivors):
                    if q.bit_count() >= size:
                        continue
                    candidates = survivors[q]
                    y = (candidates & -candidates).bit_length() - 1
                    require(y >= 0 and (x ^ y) & q == 0 and
                            report["pass"] != reports[y]["pass"], "invalid completion")
                    witnesses.append(y)
                report.update(size=size, masks=forcing, witnesses=witnesses)
                break
        else:
            raise InvalidEvidence("full information cannot decide verdict")


@lru_cache(maxsize=1)
def reconstruct():
    """Cache only the independent derivation. Reread all evidence on every check."""
    cases, traces, worlds = [], [], []
    for n in range(6):
        for kind in ("C" if n < 2 else "UPC"):
            batch = []
            for x in range(4**n):
                world = dict(n=n, kind=kind, x=x, original={}, proposed={})
                for gap in range(n+1):
                    for version, key in enumerate(("original", "proposed")):
                        cases.append(f"{n} {kind} {x} {gap} {version}")
                        trace, metrics = derive(n, kind, x, gap, version)
                        traces.append(trace)
                        for name, value in metrics.items():
                            world[key].setdefault(name, []).append(value)
                for key in ("original", "proposed"):
                    report = world[key]
                    report["pass"] = not any(failed(report, g) for g in range(n+1))
                require(world["original"]["pass"], "original failed an obligation")
                batch.append(world)
            for key in ("original", "proposed"):
                certify(n, [w[key] for w in batch])
            worlds.extend(batch)
    return cases, traces, worlds


def scores(worlds, disagreements):
    table = {(w["n"], w["kind"], w["x"]): w["proposed"] for w in worlds}
    largest = [table[5, "C", x] for x in range(4**5)]
    guarded = [r for x, r in enumerate(largest) if (x & 0b10101010) == 0b10101010]

    def status(r):
        return r["pass"], r["size"]

    return {
        "original": sum(not w["original"]["pass"] for w in worlds),
        "missed": sum(sum(w[key]["missed"]) for w in worlds for key in ("original", "proposed")),
        "final": sum(a != b for w in worlds for a, b in
                     zip(w["original"]["final"], w["proposed"]["final"], strict=True)),
        "atStart": sum(failed(r, 0) for r in table.values()),
        "empty": table[0, "C", 0]["size"],
        "singlePass": table[1, "C", 3]["size"],
        "singleFail": table[1, "C", 1]["size"],
        "unrelated": table[5, "U", 1023]["size"],
        "private": table[5, "P", 1023]["size"],
        "coupled": table[5, "C", 1023]["size"],
        "privateWrites": sum(sum(r["private"]) for (n, kind, _), r in table.items()
                             if (n, kind) == (5, "P")),
        "privateDelta": sum(status(r) != status(table[n, "P", x])
                            for (n, kind, x), r in table.items() if kind == "U"),
        "passing": sum(r["pass"] for r in largest),
        "failures": sum(not r["pass"] and r["size"] == 2 for r in largest),
        "passLaw": sum(r["size"] != (n if kind == "C" else 1)
                       for (n, kind, _), r in table.items() if r["pass"]),
        "failLaw": sum(r["size"] != 2 for r in table.values() if not r["pass"]),
        "stale": sum(sum(r["stale"]) for r in largest),
        "last": sum(failed(largest[256], g) for g in range(6)),
        "proofs": len(largest[682]["masks"]),
        "badProofs": len(largest[341]["masks"]),
        "fourPass": sum(r["pass"] for r in guarded),
        "fourFail": sum(not r["pass"] for r in guarded),
        "agreement": disagreements,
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
        raise InvalidEvidence(f"{name} expected {expected!r}, got {value!r}")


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
    check_manifest(load, "freeze.sha256", seal, required)
    cases, traces, worlds = reconstruct()
    check_lines(load, "cases.txt", cases)
    languages = ["js", "ts", "kk"]
    raw = [check_lines(load, f"traces/{lang}.txt", traces) for lang in languages]
    outcomes = scores(worlds, sum(len(set(row)) != 1 for row in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(outcomes), "prediction IDs")
    for item in forecasts:
        item["actual"] = outcomes[item["id"]]
    expected = dict(seal=seal, languages=languages, worlds=worlds, forecasts=forecasts)
    summary = load("results.json")
    require(summary.endswith(b"\n"), "results.json missing LF")
    results = json.loads(summary, object_pairs_hook=unique)
    compare(results, expected, "results.json")
    require(json.dumps(results, ensure_ascii=False, separators=(",", ":")).encode() + b"\n" == summary,
            "results.json compact serialization")
    data = load("data.js")
    prefix, suffix = b"window.S12=", b";\n"
    require(data.startswith(prefix) and data.endswith(suffix), "data.js envelope")
    body = data[len(prefix):-len(suffix)]
    payload = json.loads(body, object_pairs_hook=unique)
    compare(payload, dict(expected, traces=traces), "data.js")
    require(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode() == body,
            "data.js compact serialization")
    return results


if __name__ == "__main__":
    report = verify()
    records = report["worlds"]
    witnesses = sum(len(w[key]["witnesses"]) for w in records for key in ("original", "proposed"))
    histories = sum(2 * (w["n"]+1) for w in records)
    print(f"Verified {histories} histories per language, {len(records)} configurations, "
          f"{witnesses} smaller-mask witnesses, {len(report['forecasts'])} forecasts and data.js.")
    print("Forecast misses", [f["id"] for f in report["forecasts"] if f["expected"] != f["actual"]])
