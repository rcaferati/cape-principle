"""S07 independent replay. Python 3.9+, standard library only.

Rebuild the input stream from the earlier studies and derive the expected
action and visible row after each event. No JS, TS or Koka code is executed.
"""
from functools import lru_cache
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import re
import runpy
import sys
from typing import NamedTuple


ROOT = Path(__file__).resolve().parent
# scripts/extended.py supplies only the checked edition's substitutions for this folder.
EDITION = json.loads((ROOT / "edition.json").read_bytes())


def published(member, original):
    return EDITION.get(member, {}).get(original, original)


FORECAST = "b96056b8abe410c3f89108ea24d88dbdb1e46f6090200d6471c321ad38a628cb"
LANGUAGES = ("js", "ts", "kk")
TASKS = ("late", "writers")
ARCHITECTURES = ("local", "guarded")
PRIOR = ROOT.parent / "S06.4-the-cost-of-finding-the-right-evidence"
GENERATOR = "22bb1e747eb8cdab27e2efa14eb7ed679ff53e0aab4c3d2c273d4ca9302e598d"
CALIBRATION = "2a5d472e5d04fff658e334730100fa347c169f3b062d278a861cbc2f2aab088b"
GOALS = ["MRFSA", "RFSAM", "FSAMR", "SAMRF", "AMRFS", "MFARS"]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique(pairs):
    data = dict(pairs)
    require(len(data) == len(pairs), "Duplicate JSON key")
    return data


def digest(data):
    return sha256(data).hexdigest()


def same(actual, expected, label):
    # Python's ordinary equality accepts booleans in place of integer counts.
    require(json.dumps(actual, sort_keys=True) == json.dumps(expected, sort_keys=True),
            f"{label} differs, expected {expected!r}, got {actual!r}")


def check_freeze():
    for filename, required in (("forecast.sha256", {"PROTOCOL.md", "predictions.json"}),
                               ("freeze.sha256", {"verify.py", "test_verify.py"})):
        raw = (ROOT / filename).read_bytes()
        if filename == "forecast.sha256":
            require(digest(raw) == FORECAST, "Changed forecast commitment")
        names = set()
        for line in raw.decode().splitlines():
            expected, name = line.split("  ", 1)
            require(name not in names and not Path(name).is_absolute(), f"Bad input {name}")
            names.add(name)
            require(digest((ROOT / name).read_bytes()) == published(name, expected), f"Changed input {name}")
        require(required <= names, f"Missing frozen inputs {required - names}")


class Event(NamedTuple):
    writer: int
    mode: int
    epoch: int
    ok: int
    rev: int
    policy: int


def late():
    # S01 includes three open scenes with identical operational inputs.
    # Keep every scene in its original position, including repeated lines.
    for scene, order, a, b, repeat in product(
        ("route", "account", "refresh", "unmount"), ("AB", "BA"),
        (1, 2), (1, 2), ("", "B")
    ):
        epoch = 0 if scene == "unmount" else 2
        replies = {"A": Event(1, 0, epoch, 1, a, 0), "B": Event(2, 0, epoch, 1, b, 0)}
        yield 0, [replies[letter] for letter in order + repeat]


def writers():
    # Use only the Python history generators and the archived L3 inputs.
    # The earlier studies' decisions, scores and trace hashes are unused.
    path = PRIOR / "verify.py"
    raw = (PRIOR / "calibration/offline.json").read_bytes()
    require(digest(path.read_bytes()) == GENERATOR, "Changed S06.4 generators")
    require(digest(raw) == CALIBRATION, "Changed S06.4 calibration")
    original = runpy.run_path(str(path))
    archive = json.loads(raw, object_pairs_hook=unique)
    tasks = [t for t in archive["tasks"] if t["level"] == "L3"]
    require([t["id"] for t in tasks] == GOALS, "Unexpected L3 objectives")
    reserved = list(original["reserved"]())
    require(len(reserved) == 366, "Expected S06.3 reserved histories")
    for task in tasks:
        probes = task["menus"]["B"]["probes"]
        require(len(probes) == 9, "Expected nine L3 B probes per objective")
        public = [original["history"](p["modes"].lower(), p["rev"], failed=p["failed"])
                  for p in probes]
        policies = ["MRFSA".index(letter) for letter in task["id"]]
        for trial in reserved + public:
            events = [Event(r["w"] + 1, "mrfs".index(r["mode"]), r["epoch"], int(r["ok"]),
                            r["rev"], policies[r["w"]]) for r in trial["events"]]
            yield trial["initial"], events


def variants(task, guarded):
    yield 0, 0
    sites = 5 if task else 2
    yield from product((1, 2, 3), range(1, sites + 1))
    yield 4, 0
    yield 5, 0
    if guarded:
        yield from ((6, 0), (7, 0), (8, 0))


def replay(task, guarded, fault, site, initial, events):
    # Decide eligibility from the set of violated requirements. An omission
    # permits a write only if it removes *every* remaining obstacle.
    live, author = initial, 0
    settled = False
    trace = []
    for r in events:
        if task:
            requirements = (r.epoch == 2, r.ok, r.rev > live)
            permitted = "mrfs"[r.mode] in ("m", "mr", "mf", "ms", "mrfs")[r.policy]
            here = r.writer
        else:
            requirements = (r.epoch == 2, r.writer == 2, not settled)
            permitted = True
            here = r.rev  # Success and failure branches are separate sites.
        blocked = {n for n, passed in enumerate(requirements, 1) if not passed}
        if guarded:
            blocked.discard(fault - 5)  # Only faults 6–8 weaken the shared checks.
        elif site == here:
            blocked.discard(fault)
        if fault == 5:
            permitted = True
            if not guarded:
                blocked.clear()
        wrote = fault != 4 and permitted and not blocked
        if wrote:
            live, author = r.rev, r.writer
            if not task and author == 2:
                settled = True
        trace.append(f"{int(wrote)}{live}{author}")
    return "".join(trace)


def rebuild():
    cases, traces = bytearray(), bytearray()
    rows, banks = {}, {}
    for task, histories in enumerate((list(late()), list(writers()))):
        label = TASKS[task]
        require(len(histories) == (2250 if task else 64), f"{label} history count")
        reference = [replay(task, 0, 0, 0, *h) for h in histories]
        payloads = [str(initial) + "".join(str(n) for event in events for n in event) + "\n"
                    for initial, events in histories]
        for guard, arch in enumerate(ARCHITECTURES):
            for fault, site in variants(task, guard):
                prefix = f"{task}{guard}{fault}{site}"
                broken = set()
                extra = missed = final_wrong = writes = 0
                for i, h in enumerate(histories):
                    cases.extend((prefix + payloads[i]).encode("ascii"))
                    observed = replay(task, guard, fault, site, *h)
                    traces.extend((observed + "\n").encode("ascii"))
                    actions = observed[::3]
                    writes += actions.count("1")
                    correct = reference[i]
                    if observed != correct:
                        broken.add(i)
                        final_wrong += observed[-2:] != correct[-2:]
                        # Until the first changed decision both pre-states agree.
                        first = next(a for a, b in zip(actions, correct[::3]) if a != b)
                        extra += first == "1"
                        missed += first == "0"
                rows[label, arch, fault, site] = dict(
                    task=label, arch=arch, fault=fault, site=site, total=len(histories),
                    wrong=len(broken), extra=extra, missed=missed, finalWrong=final_wrong,
                    writes=writes)
                if site or fault >= 6:
                    kind = "site" if site else "shared"
                    banks.setdefault((label, arch, kind), {})[fault, site] = broken
    return cases, traces, rows, banks


def check_streams(cases, traces, read=Path.read_bytes):
    require(read(ROOT / "cases.txt") == cases, "Different input histories")
    for lang in LANGUAGES:
        require(read(ROOT / "traces" / f"{lang}.txt") == traces,
                f"{lang} actions or intermediate states differ")


def minimum(bank):
    # Any cover must expose an outstanding omission. Branch over every
    # distinct way to expose the rarest one and solve the smaller problem.
    by_history = {}
    for omission, broken in bank.items():
        for i in broken:
            by_history.setdefault(i, set()).add(omission)
    options = set(map(frozenset, by_history.values()))

    @lru_cache(None)
    def solve(remaining):
        if not remaining:
            return 0
        pivot = min(remaining, key=lambda key: len(bank[key]))
        return 1 + min(solve(remaining - hits) for hits in options if pivot in hits)

    return solve(frozenset(k for k, broken in bank.items() if broken))


def indexed(records, fields, keys):
    require(type(records) is list, f"Expected a list indexed by {fields}")
    indexed_rows = {tuple(row[k] for k in fields): row for row in records}
    require(len(indexed_rows) == len(records) and indexed_rows.keys() == set(keys),
            f"Duplicate, missing or unexpected records for {fields}")
    return indexed_rows


def check_costs(costs, banks):
    records = indexed(costs, ("task", "arch", "kind"), banks)
    minima = {}
    for key, bank in banks.items():
        record = records[key]
        minima[key] = minimum(bank)
        same(record["minimum"], minima[key], f"{key} minimum")
        witness = record["witness"]
        size = 64 if key[0] == "late" else 2250
        require(type(witness) is list and len(witness) == minima[key] and
                all(type(i) is int and 0 <= i < size for i in witness) and
                len(set(witness)) == len(witness) and
                all(not hits or hits.intersection(witness) for hits in bank.values()),
                f"{key} invalid witness")
    return minima


def check_probes(probes):
    outputs = dict(correct="false", stale="true", silent="false", shape="yes",
                   direct="PUBLISH\nfalse", helper="PUBLISH\nfalse")
    records = indexed(probes, ("lang", "boundary", "name"),
                      product(LANGUAGES, ("open", "pure"), outputs))
    for (lang, boundary, name), row in records.items():
        label = f"{lang}-{boundary}-{name}"
        path = ROOT / "probes" / f"{label}.{lang}"
        require(row["source"] and row["source"] == path.read_text(encoding="utf8"),
                f"{label} source differs")
        diagnostic = row["diagnostic"]
        require(type(row["accepted"]) is bool and type(diagnostic) is str, f"{label} status")
        if row["accepted"]:
            same(diagnostic, "", f"{label} accepted diagnostic")
            # Native Koka renders the Boolean constructors as True and False.
            expected = outputs[name]
            if lang == "kk":
                expected = expected.replace("true", "True").replace("false", "False")
            same(row["output"], expected, f"{label} output")
        else:
            same(row["output"], "", f"{label} rejected output")
            if lang == "ts" and name == "shape":
                reason = re.findall(r"TS\d+", diagnostic) == ["TS2322"]
            elif lang == "kk" and name == "shape":
                reason = "error" in diagnostic.lower() and re.search(r"type|bool|string", diagnostic, re.I)
            elif lang == "kk" and boundary == "pure" and name in ("direct", "helper"):
                reason = "error" in diagnostic.lower() and re.search(r"effect|console|total", diagnostic, re.I)
            else:
                reason = False
            require(reason, f"{label} unexpected rejection or diagnostic")
    return {k for k, r in records.items() if r["accepted"]}


def observations(accepted, rows, costs):
    values = {lang: sum(l == lang for l, _, _ in accepted) for lang in LANGUAGES}
    values["effect"] = sum(("kk", "pure", n) in accepted for n in ("direct", "helper"))
    values["stale"] = sum(n == "stale" for _, _, n in accepted)
    # Each language's trace has already been checked against the same oracle.
    values["valid"] = len(LANGUAGES) * sum(
        all(not rows[t, arch, 0, 0]["wrong"] for t in TASKS) for arch in ARCHITECTURES)
    for arch in ARCHITECTURES:
        values[arch] = sum(bool(r["wrong"]) for r in rows.values()
                           if r["arch"] == arch and r["site"])
    values["shared"] = sum(bool(r["wrong"]) for r in rows.values() if r["fault"] >= 6)
    values["deny"] = sum(bool(r["wrong"]) for r in rows.values() if r["fault"] == 4)
    for task in TASKS:
        values[task + "Local"] = costs[task, "local", "site"]
        values[task + "Shared"] = costs[task, "guarded", "shared"]
    pool = [r for r in rows.values()
            if r["task"] == "writers" and r["arch"] == "local" and r["site"]]
    wrong = sum(r["wrong"] for r in pool)
    hidden = wrong - sum(r["finalWrong"] for r in pool)
    values["hidden"] = int(wrong > 0 and 4 * hidden >= wrong)
    return values


def check_archive(data, rebuilt):
    cases, traces, rows, banks = rebuilt
    check_streams(cases, traces)
    saved = indexed(data["rows"], ("task", "arch", "fault", "site"), rows)
    for key, row in rows.items():
        same(saved[key], row, f"{key} scores")
    costs = check_costs(data["costs"], banks)
    accepted = check_probes(data["probes"])
    values = observations(accepted, rows, costs)
    predictions = json.loads((ROOT / "predictions.json").read_bytes(), object_pairs_hook=unique)
    forecasts = [dict(p, actual=values[p["id"]]) for p in predictions]
    same(data["forecasts"], forecasts, "Forecast observations")
    return dict(probes=len(data["probes"]), rows=len(rows), costs=len(costs),
                cases=cases.count(b"\n"), eventsPerLanguage=(len(traces) - cases.count(b"\n")) // 3,
                forecasts=len(forecasts),
                misses=[f["id"] for f in forecasts if f["expected"] != f["actual"]])


def audit(path=ROOT / "results.json"):
    check_freeze()
    data = json.loads(Path(path).read_bytes(), object_pairs_hook=unique)
    return check_archive(data, rebuild())


if __name__ == "__main__":
    require(len(sys.argv) <= 2, "Usage: python3 -B verify.py [results.json]")
    print(json.dumps(audit(*sys.argv[1:])))
