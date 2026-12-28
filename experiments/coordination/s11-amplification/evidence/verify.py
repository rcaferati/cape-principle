"""Independent S11 reconstruction from route positions and sets of offered ticks."""

import hashlib
import itertools
import json
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "a6683e0e7721f24555a607b2ec170ef08bc390f2819b03edc4c3c8d1f35054a4"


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


def orders(n):
    if n <= 4:
        # Every choice of A ticks has a unique complement of B ticks.
        for chosen in itertools.combinations(range(2 * n), n):
            yield "".join("A" if t in chosen else "B" for t in range(2 * n))
    else:
        yield "A" * n + "B" * n
        yield "B" * n + "A" * n
        yield "AB" * n
        yield "BA" * n


def schedule(n, k, word):
    """Index each independent route by its letter's occurrence positions."""
    route_a = tuple(range(1, n + 1))
    route_b = route_a[:k] + tuple(range(n + k + 1, 2 * n + 1))
    ticks = range(1, 2 * n + 1)
    a = [t for t in ticks if word[t - 1] == "A"]
    b = [t for t in ticks if word[t - 1] == "B"]
    destination = dict(zip(a, route_a))
    destination.update(zip(b, route_b))
    # A cut is a scheduled tick, never an edit to the reference obligation.
    cuts = {0: None}
    if k:
        cuts[1] = b[0]
    if k < n:
        cuts[2] = b[-1]
    return destination, cuts, (set(), set(a), set(b), set(ticks))


def history(dest, enabled, removed, policy):
    ticks = sorted(dest)
    offers = sorted(enabled - {removed})
    # Earliest offer for each store wins the final assignment in reverse.
    first = {dest[t]: t for t in reversed(offers)}
    if policy == 0:
        writes = set(offers)
    elif policy == 1:
        writes = set(first.values()) | {t for t in offers if dest[t] == 1}
    elif policy == 2:
        # After any offer, the receipt equals its destination even if it
        # was refused. Therefore exactly the heads of equal-store runs write.
        writes = {next(run) for _, run in itertools.groupby(offers, key=dest.get)}
    elif policy == 3:
        writes = set(first.values())
    elif policy == 4:
        writes = set(offers[:1])
    else:
        raise InvalidEvidence("unknown rule")

    def token(tick):
        if tick not in enabled:
            return "D"
        if tick == removed:
            return "C"
        return "W" if tick in writes else "R"

    line = " ".join(token(t) + str(dest[t]) for t in ticks)
    # The second write to any store is its first failure. Never count the
    # unused stores outside the original union as missing.
    visits = {store: [] for store in dest.values()}
    for tick in sorted(writes):
        visits[dest[tick]].append(tick)
    extras = [tick for times in visits.values() for tick in times[1:]]
    missing = sum(not times for times in visits.values())
    return line, len(extras), missing, len(writes), min(extras, default=-1)


def contrast(counts):
    off, a, b, both = counts
    return [off, a, b, both, (both - b) - (a - off)]


@lru_cache(maxsize=1)
def reconstruct():
    """Only cache the protocol derivation. Reread all evidence on every check."""
    cases, traces, groups = [], [], {}
    for n in (1, 2, 3, 4, 8, 16, 32):
        for k in range(n + 1):
            for word in orders(n):
                dest, cuts, masks = schedule(n, k, word)
                for cut, removed in cuts.items():
                    for policy in range(5):
                        key = (n, k, word, cut, policy)
                        arms = []
                        for mask, enabled in enumerate(masks):
                            cases.append(" ".join(map(str, key + (mask,))))
                            line, *counts = history(dest, enabled, removed, policy)
                            traces.append(line)
                            arms.append(counts)
                        duplicates, missed, writes, firsts = zip(*arms)
                        groups[key] = dict(n=n, k=k, order=word, cut=cut, policy=policy,
                                           duplicates=contrast(duplicates), missed=contrast(missed),
                                           writes=contrast(writes), firsts=list(firsts))
    return cases, traces, groups


def scores(groups, disagreements):
    intact = [g for g in groups.values() if g["cut"] == 0]
    last4 = [g["duplicates"] for g in intact if (g["n"], g["k"], g["policy"]) == (4, 4, 2)]
    batches = "A" * 32 + "B" * 32

    def at32(rule, k=32, measure="duplicates", order=batches):
        return groups[32, k, order, 0, rule][measure]

    def removed(n, k, word, policy, cut, name="duplicates"):
        before = groups[n, k, word, 0, policy][name][3]
        after = groups[n, k, word, cut, policy][name][3]
        return after - before if name == "missed" else before - after

    return {
        "solo": sum(sum(g["duplicates"][:3]) for g in groups.values()),
        "disjoint": sum(g["duplicates"][4] != 0 for g in intact if g["k"] == 0),
        "always": sum(g["duplicates"][4] != g["k"] for g in intact if g["policy"] == 0),
        "increment": at32(0)[4] - at32(0, 31)[4],
        "fixed": at32(0, 2)[4],
        "full": at32(0)[4],
        "gap": max(g["duplicates"][4] for g in intact if g["policy"] == 1),
        "plateau": at32(1)[4] - at32(1, 1)[4],
        "batched": at32(2)[4],
        "paired": at32(2, order="AB" * 32)[4],
        "small": sum(x[4] for x in last4),
        "perfect": sum(x[3] == 0 for x in last4),
        "perStore": sum(g["duplicates"][3] + g["missed"][3] > 0
                        for g in intact if g["policy"] == 3),
        "global": at32(4, 0, "missed")[3],
        "floor": at32(3, 32, "missed")[4],
        "protect": removed(32, 32, batches, 0, 1),
        "escape": removed(32, 32, batches, 1, 1),
        "double": removed(2, 2, "AABB", 2, 1),
        "remote": removed(2, 1, "BBAA", 2, 2),
        "price": removed(2, 1, "BBAA", 2, 2, "missed"),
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
    cases, traces, groups = reconstruct()
    check_lines(load, "cases.txt", cases)
    languages = ["js", "ts", "kk"]
    raw = [check_lines(load, f"traces/{lang}.txt", traces) for lang in languages]
    outcomes = scores(groups, sum(len(set(row)) != 1 for row in zip(*raw)))
    forecasts = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require([f["id"] for f in forecasts] == list(outcomes), "prediction IDs")
    for item in forecasts:
        item["actual"] = outcomes[item["id"]]
    expected = dict(seal=seal, languages=languages, groups=list(groups.values()), forecasts=forecasts)
    summary = load("results.json")
    require(summary.endswith(b"\n"), "results.json missing LF")
    results = json.loads(summary, object_pairs_hook=unique)
    compare(results, expected, "results.json")
    data = load("data.js")
    prefix, suffix = b"window.S11=", b";\n"
    require(data.startswith(prefix) and data.endswith(suffix), "data.js envelope")
    body = data[len(prefix):-len(suffix)]
    payload = json.loads(body, object_pairs_hook=unique)
    compare(payload, dict(expected, traces=traces), "data.js")
    require(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode() == body,
            "data.js compact serialization")
    return results


if __name__ == "__main__":
    report = verify()
    count = len(report["groups"])
    print(f"Verified {4 * count} histories per language, {count} four-arm comparisons, "
          f"{len(report['forecasts'])} forecast scores and data.js.")
    print("Forecast misses", [f["id"] for f in report["forecasts"] if f["expected"] != f["actual"]])
