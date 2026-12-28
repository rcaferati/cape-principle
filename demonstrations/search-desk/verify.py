"""Independent finite-model check for the Search Desk. Standard library only."""
from collections import Counter
from datetime import datetime
from hashlib import sha256
from itertools import permutations
import json
from math import factorial
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LOCK = dict(utc="2026-12-23T15:50:57.854Z",
            seal="34e7f952660f7550d507035a764b4b6b87bc3c0650012163c6b321102390a993")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, f"Duplicate JSON field {key}")
        result[key] = value
    return result


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"), object_pairs_hook=unique)


def equal(observed, expected, path):
    """Preserve JSON types, including the distinction between booleans and counts."""
    require(type(observed) is type(expected), f"{path} has the wrong type")
    if isinstance(expected, dict):
        require(observed.keys() == expected.keys(),
                f"{path} fields differ by {observed.keys() ^ expected.keys()}")
        for k, v in expected.items():
            equal(observed[k], v, f"{path}.{k}")
    elif isinstance(expected, list):
        require(len(observed) == len(expected), f"{path} length mismatch")
        for i, v in enumerate(expected):
            equal(observed[i], v, f"{path}[{i}]")
    else:
        require(observed == expected, f"{path} expected {expected!r}, found {observed!r}")


SOURCES = {"PLAN.md", "predictions.json", "desk.mjs", "run.mjs", "lock.mjs"}
PANELS = {
    "overlap": ("A", "B", "C", "B-R", "B-F", "B-C", "B-P", "C-off"),
    "preview": ("A", "B", "C", "B-R", "B-F", "B-C", "B-P", "C-off"),
    "extension": ("A", "B", "C", "B-S"),
}
COSTS = ("requests", "writes", "staleWrites", "checks", "skipped")
COLUMNS = ("total", "correct", "mixed", "stale", "unsafe", "distinct", *COSTS)


def check_lock():
    data = (ROOT / "freeze.sha256").read_bytes()
    seal = sha256(data).hexdigest()
    lock = load("lock.json")
    equal(lock, LOCK, "freeze")
    require(lock["seal"] == seal, "Commitment mismatch")
    names = set()
    for row in data.decode("ascii").splitlines():
        expected, name = row.split("  ")
        require(name in SOURCES and name not in names, "Unexpected or repeated frozen file")
        require(sha256((ROOT / name).read_bytes()).hexdigest() == expected, f"Changed input {name}")
        names.add(name)
    require(names == SOURCES, "Incomplete freeze")
    return seal


def utc(stamp):
    parsed = datetime.strptime(stamp, "%Y-%m-%dT%H:%M:%S.%fZ")
    require(parsed.isoformat(timespec="milliseconds") + "Z" == stamp, "UTC millisecond format")
    return parsed


def check_receipt(seal, start, receipt, raw):
    equal(start, dict(seal=seal, utc=start["utc"]), "start")
    equal(receipt, dict(seal=seal, started=start["utc"], ended=receipt["ended"],
                        results=sha256(raw).hexdigest(), errors=[]), "receipt")
    require(utc(LOCK["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede execution, which must precede the receipt")


def policy(panel, arm, fields):
    """Algebra on event sets. Each field has one new response and at most one old one."""
    tested = set(fields)
    if arm in {"A", "C-off"}:
        tested.clear()
    elif arm.startswith("B-"):
        tested.remove(arm[2])

    # Only a pre-submit r or an unguarded r can cause a request for p.
    early = panel == "preview"
    issued = set(fields + fields.lower())
    if not early and "R" in tested:
        issued.remove("p")
    fresh = set(fields) | ({"r"} if early else set())
    checked = {letter for letter in issued if letter.upper() in tested}
    obsolete = issued - fresh - checked
    writes = fresh | obsolete
    counters = (len(issued), len(writes), len(obsolete), len(checked), 2 * len(fields) - len(issued))
    # A skipped slot still occupies one character in the paired trace.
    alphabet = fields + fields.lower()
    actions = bytes.maketrans(alphabet.encode("ascii"), bytes(
        ord("+") if c in writes else ord("-") if c in issued else ord(".") for c in alphabet))
    return obsolete, actions, counters


def independent(panel):
    """Generate all permutations in the published order, then filter by position.

    The JS component has no role here. Which slots commit is fixed by the policy.
    A field can end old exactly when its obsolete response commits *and* comes
    after its new response. The same positional test covers an in-flight preview.
    """
    fields = "RFCPS" if panel == "extension" else "RFCP"
    alphabet = b"rRfFcCpPsS"[:2 * len(fields)]
    expected = factorial(len(alphabet)) // 4
    if panel == "preview":
        expected = factorial(len(alphabet) - 1) // 2
    fixed = {}
    groups = {}
    for arm in PANELS[panel]:
        obsolete, actions, counters = policy(panel, arm, fields)
        fixed[arm] = dict(zip(COSTS, counters))
        # Policies with identical admissions share exactly the same action stream.
        # Their revision-check counts can still differ.
        if actions not in groups:
            positions = [(ord(c.lower()), ord(c)) if c.lower() in obsolete else None for c in fields]
            groups[actions] = (positions, Counter(), sha256())

    r, p, R, P = b"rpRP"
    for order in permutations(alphabet):
        if panel == "preview" and order[0] != r:
            continue
        if order.index(r) > order.index(p) or order.index(R) > order.index(P):
            continue
        schedule = bytes(order)
        for actions, (positions, histogram, stream) in groups.items():
            final = bytes(ord("1") if pair and order.index(pair[0]) > order.index(pair[1]) else ord("2")
                          for pair in positions)
            histogram[final] += 1
            stream.update(schedule + b":" + schedule.translate(actions) + b":" + final + b"\n")

    summaries = {}
    for arm in PANELS[panel]:
        _, actions, _ = policy(panel, arm, fields)
        _, histogram, stream = groups[actions]
        total = sum(histogram.values())
        require(total == expected, f"Incomplete independent enumeration in {panel}")
        correct = histogram[b"2" * len(fields)]
        stale = histogram[b"1" * len(fields)]
        summaries[arm] = dict(
            total=total, correct=correct, stale=stale, mixed=total - stale - correct,
            unsafe=total if fixed[arm]["staleWrites"] else 0,
            histogram={k.decode("ascii"): v for k, v in histogram.items()},
            digest=stream.hexdigest(),
            **{k: total * v for k, v in fixed[arm].items()},
        )
    return summaries


def predictions(panels):
    values = {}
    for panel, arms in panels.items():
        values[panel] = {}
        for arm, summary in arms.items():
            row = {**summary, "distinct": len(summary["histogram"])}
            for k in COSTS:
                row[k], remainder = divmod(row[k], summary["total"])
                require(not remainder, f"Nonintegral cost in {panel}/{arm}/{k}")
            values[panel][arm] = [row[k] for k in COLUMNS]
    return dict(fields=list(COLUMNS), perSchedule=list(COSTS), panels=values)


def compare(actual, seal, panels, forecast):
    require(actual["seal"] == seal, "Results from another freeze")
    equal(actual, dict(seal=seal, panels=panels), "results")
    equal(forecast, predictions(panels), "predictions")


def verify():
    seal = check_lock()
    raw = (ROOT / "results.json").read_bytes()
    check_receipt(seal, load("run-start.json"), load("receipt.json"), raw)
    actual = json.loads(raw.decode("utf-8"), object_pairs_hook=unique)
    panels = {key: independent(key) for key in PANELS}
    compare(actual, seal, panels, load("predictions.json"))
    orders = sum(p["A"]["total"] for p in panels.values())
    runs = sum(v["total"] for p in panels.values() for v in p.values())
    print(f"Verified {orders:,} potential orders, {runs:,} paired executions and "
          f"{sum(map(len, PANELS.values())) * len(COLUMNS)} predictions.")


if __name__ == "__main__":
    verify()
