"""Independent reconstruction of S14 from the protocol. No participant code."""

from functools import cache
from hashlib import sha256
from itertools import combinations, product
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "58f16085af9aa01c15be18f8bb6fde634933f38225539c7a1f2edb85749f4f43"
LANGUAGES = ["js", "ts", "kk"]


def read(path):
    return (ROOT / path).read_bytes()


class InvalidEvidence(ValueError):
    """The archive or the reconstructed experiment failed a check."""


def require(ok, message):
    if not ok:
        raise InvalidEvidence(message)


def manifest(load, name, expected, required):
    data = load(name)
    require(sha256(data).hexdigest() == expected, name + " digest")
    seen = set()
    for row in data.decode().splitlines():
        digest, sep, path = row.partition("  ")
        require(sep and path and path not in seen, name + " entry")
        seen.add(path)
        require(sha256(load(path)).hexdigest() == published(path, digest), name + " changed " + path)
    require(required <= seen, name + " omitted " + str(required - seen))


def seals(load):
    first = {"PROTOCOL.md", "predictions.json"}
    manifest(load, "forecast.sha256", FORECAST, first)
    lock = load("freeze.lock")
    seal = lock.decode().strip()
    require(lock == (seal + "\n").encode(), "freeze.lock format")
    required = first | {
        "forecast.sha256", "grid.mjs", "replay.ts", "replay.kk", "run.mjs",
        "score.mjs", "verify.py", "test_verify.py",
        "../S07-the-cost-of-operational-guarantees/compiler.json",
    }
    required.update("../S06.3-the-cost-of-distinct-decisions/" + name
                    for name in ("compiler.json", "erase.mjs", "toolchain.mjs"))
    manifest(load, "freeze.sha256", seal, required)
    return seal


def scenarios():
    for n, v, w in product(range(5), (1, 2, 3), (0, 1)):
        yield 0, n, v, w
    for v, w in product((0, 1), ("AaBb", "BbAa", "ABba", "BAab", "ABab", "BAba")):
        yield 1, 0, v, w
    for v in range(3):
        yield 2, 0, v, 0
    for n, v in product(range(1, 6), (0, 1)):
        for positions in combinations(range(2*n), n):
            yield 3, n, v, "".join("A" if j in positions else "B" for j in range(2*n))


def replay(f, a, p, n, v, w, mask):
    tokens, harm, due = [], [], []

    def unsafe(site):
        first = site == (0 if f == 0 else 1)
        return p == 2 or (p == 1 and (a != 0 or first)) or (p == 5 and first)

    def event(site, enabled, value, allowed=True):
        written = enabled and allowed and p != 3
        route = "LGP"[a]
        suffix = route + "W" + str(value) if written else route + "R0" if enabled else "-D0"
        tokens.append(str(site) + suffix)
        return written

    if f == 0:
        # A node is reached iff its parent published and the edge exists.
        published = set()
        for level in range(n+1):
            start = sum(v**j for j in range(level))
            for i in range(start, start + v**level):
                if i and ((i-1)//v not in published or
                          (i == 1 and not mask & 1) or (i == v+1 and not mask & 2)):
                    continue
                if event(i, True, 1, w == 1 or unsafe(i)):
                    published.add(i)
                    if not w:
                        harm.append((len(tokens), level))
        total = sum(v**j for j in range(n+1))
        tokens += ["."] * (total - len(tokens))
        if w:
            due += [total] * (total - len(published))

    elif f == 1:
        # Compute required ownership from claim lifetimes, independent of writes.
        actual, saved = {}, {}
        for tick, ch in enumerate(w, 1):
            site = " AB".index(ch.upper())
            key = site if v else 0
            if not mask & site:
                event(site, False, 0)
                continue

            def owner(t):
                active = [(w.index(c), i) for i, c in enumerate("AB", 1)
                          if mask & i and (not v or site == i)
                          and w.index(c) < t <= w.index(c.lower())]
                return max(active, default=(-1, 0))[1]

            if ch.isupper():
                saved[site] = actual.get(key, 0)
            target = owner(tick)
            value = saved[site] if unsafe(site) and ch.islower() else target
            wrote = event(site, True, value)
            if wrote:
                actual[key] = value
                if value != target:
                    harm.append((tick, 1))
            if target != owner(tick - 1) and (not wrote or value != target):
                due.append(tick)

    elif f == 2:
        # Each successful slot exchanges sender and receiver.
        revision = 1 + int(v != 0)
        current = {1: revision, 2: 1}
        for tick in range(1, 9):
            site = 1 + ((tick - 1 + revision - 1) % 2)
            differs = current[site] < revision
            allow = unsafe(site) or (differs and (p != 4 or v == 2))
            if not event(site, mask & site, revision, allow):
                break
            if site == 2 and not differs:
                harm.append((tick, tick - 1))
            current[site] = revision
        tokens += ["."] * (8 - len(tokens))
        if current[2] != revision:
            due.append(8)

    else:
        for revision in (1, 2):
            seen = set()
            for j, ch in enumerate(w):
                store = w[:j+1].count(ch)
                active = (mask & (1 if ch == "A" else 2)) != 0
                novel = store not in seen
                same_value = p == 4 and revision == 2 and not v
                if event(store, active, revision, unsafe(store) or (novel and not same_value)):
                    if not novel:
                        harm.append((len(tokens), 0))
                    seen.add(store)
            due += [len(tokens)] * (n - len(seen))

    dispatches = sum(t != "." for t in tokens)
    checks = sum(t != "." and t[-3] in "LGP" for t in tokens)
    publications = sum("W" in t for t in tokens)
    return " ".join(tokens), [
        len(harm), len(due), max((d for _, d in harm), default=-1),
        min(due + [tick for tick, _ in harm], default=0),
        dispatches, checks, checks if a == 2 else 0, publications,
        int(f == 2 and "W" in tokens[-1]),
    ]


def cache_trial(n, a, p, x, gap):
    def flag(idx):
        return (x >> idx) & 1

    steps = []
    for i in range(n):
        if not flag(i):
            action = "-D0"
        elif i >= gap:
            action = "-F0"
        elif p >= 3 and flag(n + i + (p == 4)):
            action = "XW0"
        else:
            correct = p in (0, 3) or (p in (1, 4) and flag(n if a else n+i))
            action = "LGP"[a] + ("R0" if correct else "W0")
        steps.append(str(i+1) + action)
    steps.insert(gap, "0-N1")
    steps.extend(["."] * (5 - n))
    revisions = [t[-1] for t in steps if "N" in t or "W" in t]
    return " ".join(steps), revisions == ["1"]


@cache
def decision(labels):
    """Partition sets of worlds directly, plus a separate polynomial bound."""
    bits = (len(labels)-1).bit_length()
    require(len(labels) == 2**bits, "incomplete world table")
    universe = (1 << len(labels)) - 1
    positive = sum(1 << x for x, y in enumerate(labels) if y == "P")
    columns = [sum(1 << x for x in range(len(labels)) if x & (1 << j))
               for j in range(bits)]

    @cache
    def best(worlds):
        if worlds & positive in (0, worlds):
            return 0, None
        options = []
        for bit, on in enumerate(columns):
            yes = worlds & on
            if yes and yes != worlds:
                options.append((1 + max(best(yes)[0], best(worlds ^ yes)[0]), bit))
        return min(options)

    depth = best(universe)[0]
    paths = []
    for x, verdict in enumerate(labels):
        path, worlds = "", universe
        while True:
            _, bit = best(worlds)
            if bit is None:
                break
            path += format(bit, "x")
            worlds &= columns[bit] if (x >> bit) & 1 else universe ^ columns[bit]
        require(worlds & (1 << x) and worlds & positive == (worlds if verdict == "P" else 0),
                "unresolved or wrong verdict")
        paths.append(path)
    best.cache_clear()

    # Every accepting leaf is a product of at most depth literals. A
    # nonzero coefficient on all bits forces depth >= bits, independently
    # of minimax. A constant label table admits an immediate decision.
    top = sum((-1)**(bits-x.bit_count()) for x, y in enumerate(labels) if y == "P")
    if positive in (0, universe):
        require(depth == 0, "constant table")
    else:
        require(top != 0 and depth == bits, "full-degree lower bound")
    require(max(map(len, paths)) == depth, "path depth")
    return depth, paths


@cache
def reconstruct():
    inputs, traces, runs, tables = [], [], [], []
    measures = {}
    differences = breaches = 0
    for f, n, v, w in scenarios():
        for p in ((0, 1, 2, 3, 5) if f < 2 else range(6)):
            reference = []
            for a in range(3):
                group = []
                for m in range(4):
                    inputs.append(f"{f} {a} {p} {n} {v} {w} {m} 0")
                    trace, values = replay(f, a, p, n, v, w, m)
                    traces.append(trace)
                    group.append(values)
                    if a == 0:
                        reference.append(trace)
                    elif p != 1:
                        differences += trace.replace("GP"[a-1], "L") != reference[m]
                h = [row[0] for row in group]
                contrast = h[3] - h[2] - h[1] + h[0]
                for row in group:
                    row.append(contrast)
                runs.extend(group)
                if p == 0 and any(group[3][:2]):
                    breaches += 1
                measures.setdefault((f, a, p, n, v, None if f == 3 else w), []).append(group[3])

    for n, a in product(range(6), range(3)):
        for p in range(5 if a else 2):
            bits = [n, n + (1 if a else n), n, 2*n, 2*n+1][p]
            start, labels = len(inputs), ""
            for x in range(2**bits):
                passed = True
                for w in range(n+1):
                    inputs.append(f"4 {a} {p} {n} 0 {w} 0 {x}")
                    trace, ok = cache_trial(n, a, p, x, w)
                    traces.append(trace)
                    passed &= ok
                labels += "P" if passed else "F"
            d, paths = decision(labels)
            tables.append(dict(n=n, a=a, p=p, bits=bits, start=start, labels=labels, paths=paths, d=d))

    def peaks(f, p, n, v, w, index):
        return [max(row[index] for row in measures[f, a, p, n, v, w]) for a in range(3)]

    def by_n(index):
        series = [peaks(3, 1, n, 0, None, index) for n in range(1, 6)]
        return [list(levels) for levels in zip(*series)]

    actual = dict(
        languageDisagreements=0,  # Every language must match the reconstructed trace.
        matchedBehaviorDifferences=differences,
        soundFullMaskBreaches=breaches,
        cascadeStaleN4V3OneSiteH=peaks(0, 1, 4, 3, 0, 0),
        cascadeStaleN4V3OneSiteDepth=peaks(0, 1, 4, 3, 0, 2),
        cascadeStaleN4V3OneSiteI=peaks(0, 1, 4, 3, 0, 9),
        cascadeStaleN4V3OneSiteChecks=peaks(0, 1, 4, 3, 0, 5),
        cascadeFreshN4V3BlockMisses=peaks(0, 3, 4, 3, 1, 1),
        sharedABabOneSiteH=peaks(1, 1, 0, 0, "ABab", 0),
        privateABabOneSiteH=peaks(1, 1, 0, 1, "ABab", 0),
        echoOneSiteH=peaks(2, 1, 0, 0, 0, 0),
        echoOneSitePending=peaks(2, 1, 0, 0, 0, 8),
        sameEditValueMisses=peaks(2, 4, 0, 1, 0, 1),
        equalStoresOneSiteHByN=by_n(0),
        equalStoresOneSiteIByN=by_n(9),
        equalStoresN5SoundChecks=peaks(3, 0, 5, 0, None, 5),
        equalStoresN5SoundProposals=peaks(3, 0, 5, 0, None, 6),
        equalStoresN5SoundWrites=peaks(3, 0, 5, 0, None, 7),
        equalStoresN5BlockMisses=peaks(3, 3, 5, 0, None, 1),
        equalStoresN5ValueMisses=peaks(3, 4, 5, 0, None, 1),
        differentStoresN5ValueMisses=peaks(3, 4, 5, 1, None, 1),
        depthsByArchitectureModeN=[
            [[t["d"] for t in tables if t["a"] == a and t["p"] == p]
             for p in range(5 if a else 2)] for a in range(3)
        ],
    )
    return inputs, traces, runs, tables, actual


def unique(pairs):
    value = dict(pairs)
    require(len(value) == len(pairs), "duplicate JSON key")
    return value


def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()


def check_lines(load, path, expected):
    raw = load(path)
    require(raw.endswith(b"\n"), path + " missing LF")
    rows = raw[:-1].decode().split("\n")
    require(len(rows) == len(expected), path + " line count")
    if rows != expected:
        i = next(i for i, (row, target) in enumerate(zip(rows, expected), 1) if row != target)
        raise InvalidEvidence(f"{path} line {i}")


def verify(load=read):
    seal = seals(load)
    inputs, traces, runs, tables, actual = reconstruct()
    check_lines(load, "cases.txt", inputs)
    for lang in LANGUAGES:
        check_lines(load, "traces/" + lang + ".txt", traces)

    predictions = json.loads(load("predictions.json"), object_pairs_hook=unique)
    require(predictions.keys() == actual.keys(), "forecast names")
    forecasts = [dict(name=k, expected=v, actual=actual[k]) for k, v in predictions.items()]
    expected = dict(seal=seal, languages=LANGUAGES, histories=len(inputs),
                    slots=sum(t.count(" ") + 1 for t in traces), runs=runs,
                    tables=tables, forecasts=forecasts)
    raw = load("results.json")
    results = json.loads(raw, object_pairs_hook=unique)
    # Compare JSON scalar types too, in particular false vs 0 and true vs 1.
    def same(left, right):
        return compact(left) == compact(right) if not isinstance(right, dict) else (
            isinstance(left, dict) and left.keys() == right.keys() and
            all(same(left[k], v) for k, v in right.items())
        )
    require(isinstance(results, dict) and results.keys() == expected.keys(), "results.json fields")
    for key, item in expected.items():
        if key in ("tables", "forecasts"):
            require(isinstance(results[key], list) and len(results[key]) == len(item),
                    "results.json " + key + " count")
            for i, row in enumerate(item):
                require(same(results[key][i], row), f"results.json {key} row {i}")
        else:
            require(same(results[key], item), "results.json " + key)
    require(raw == compact(results) + b"\n", "results.json format")
    payload = compact(dict(results, inputs=inputs, traces=traces))
    require(load("data.js") == b"window.S14=" + payload + b";\n", "data.js payload")
    return results


if __name__ == "__main__":
    report = verify()
    print(f"Verified {report['histories']:,} histories and {report['slots']:,} slots per language, "
          f"{len(report['runs'])//4:,} four-arm contrasts, {len(report['tables'])} decision tables, "
          f"{sum(len(t['paths']) for t in report['tables']):,} paths, lower bounds, "
          f"{len(report['forecasts'])} forecasts and the offline payload.")
    print("Forecast misses", [f["name"] for f in report["forecasts"] if f["actual"] != f["expected"]])
