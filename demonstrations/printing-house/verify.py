"""Independent audit of The Printing House, from the protocol and record schema.

The JavaScript engine is hashed but never executed or imported. The record
contains editable values. Protected illustration identities and input-object
immutability are runtime checks in the collector, not independently archived
snapshots. This audit tests what can be recovered from the recorded fields.
"""
from collections import Counter
from datetime import datetime, timezone
from hashlib import sha256
from itertools import product
import json
from math import comb
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCES = ("PLAN.md", "RECORD.md", "predictions.json", "press.mjs", "run.mjs", "lock.mjs")
LOCK = {"utc": "2026-12-23T18:55:52.887Z",
        "seal": "e6761c01ec60c094d1e0b9605c7ed6c978688ae45755f2a9ddf3431d546d4438"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(raw):
    return sha256(raw).hexdigest()


def read(name):
    return (ROOT / name).read_bytes()


def unique(pairs):
    obj = {}
    for key, value in pairs:
        require(key not in obj, f"Duplicate field {key}")
        obj[key] = value
    return obj


def invalid_number(token):
    raise ValueError(f"Expected only finite integers, got {token}")


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique, parse_constant=invalid_number,
                      parse_float=invalid_number)


def equal(actual, expected, path="record"):
    # Python normally accepts True as equal to 1. The record distinguishes them.
    require(type(actual) is type(expected), f"{path}: wrong type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(), f"{path}: missing or extra fields")
        for key, value in expected.items():
            equal(actual[key], value, f"{path}.{key}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{path}: wrong length")
        for i, value in enumerate(expected):
            equal(actual[i], value, f"{path}[{i}]")
    elif actual != expected:
        raise ValueError(f"{path}: {actual!r} != {expected!r}")


def utc(text):
    require(isinstance(text, str), "Invalid UTC timestamp")
    stamp = datetime.strptime(text, "%Y-%m-%dT%H:%M:%S.%fZ").replace(tzinfo=timezone.utc)
    require(stamp.isoformat(timespec="milliseconds").replace("+00:00", "Z") == text,
            "Expected UTC with millisecond precision")
    return stamp


def approved(n):
    return (1896,) + tuple(int(i == 4) for i in range(1, n + 1))


def correction(n, k):
    # Flipping the first k-1 borders toggles membership of Plate IV.
    marked = set(range(1, k)) ^ {4}
    return (1897,) + tuple(int(i in marked) for i in range(1, n + 1))


def wire(route, base, target):
    if route == "R":
        return ["R", 1, *target]
    prefix = ["X", 1, 1] if route == "X" else ["P", 1]
    return prefix + [[i, value] for i, value in enumerate(target) if base[i] != value]


def outcome(packet, q, base, target):
    """Interpret the recorded grammar as a partial function on field indices."""
    if type(packet) is not list:
        return "format", base
    # A stale guard takes precedence over any error in the request body.
    if len(packet) < 2 or type(packet[1]) is not int or packet[1] != 1:
        return "stale", base
    route, _, *body = packet
    if route not in ("R", "P", "X"):
        return "method", base
    if route == "R":
        if len(body) != len(base):
            return "incomplete", base
        pairs = [[i, value] for i, value in enumerate(body)]
    else:
        if route == "X":
            if not body or type(body[0]) is not int or body[0] != 1:
                return "source", base
            body = body[1:]
        pairs = body
    updates = {}
    previous = -1
    for pair in pairs:
        if type(pair) is not list or len(pair) != 2:
            return "format", base
        i, value = pair
        if type(i) is not int or i not in range(len(base)):
            return "field", base
        if i <= previous:
            return "order", base
        if type(value) is not int or value not in ((1896, 1897) if i == 0 else range(q)):
            return "range", base
        updates[i] = value
        previous = i
    result = tuple(updates.get(i, v) for i, v in enumerate(base))
    matches = len(target) == len(result) and all(
        type(t) is int and t == v for t, v in zip(target, result))
    return ("pass" if matches else "wrong"), result


def scope():
    rows = []
    for n in range(1, 13):
        base = approved(n)
        target = tuple(7 if i == min(4, n) else v for i, v in enumerate(base))
        for label, q, route in (("A", 2, "R"), ("B", 2, "P"), ("C", 8, "R"), ("D", 8, "P")):
            status, final = outcome(wire(route, base, target), q, base, target)
            require(final == (target if q == 8 else base), "Palette exception")
            rows.append([n, label, q ** n, status == "pass"])
    return rows


def sweep():
    rows = []
    for n in range(1, 13):
        m, base = n + 1, approved(n)
        for k in range(1, m + 1):
            target = correction(n, k)
            require(sum(a != b for a, b in zip(base, target)) == k, "Wrong edit distance")
            row = [n, k]
            for route in "RPX":
                packet = wire(route, base, target)
                for q in (2, 8):
                    require(outcome(packet, q, base, target) == ("pass", target),
                            "Shared edit failed")
                encoded = json.dumps(packet, separators=(",", ":")).encode("utf-8")
                supplied = m if route == "R" else k
                copied = m if route == "X" else 0
                row.append(dict(wire=packet, values=supplied, bytes=len(encoded),
                                copied=copied, writes=supplied + copied, retained=m - supplied,
                                restated=supplied - k, final=list(target)))
            rows.append(row)
    return rows


def expected_histogram(q, n, route):
    # Count editions at each distance from approval. Each changed border
    # contributes q−1 choices. Either the year also changes or it does not.
    if route == "R":
        return [0] * (n + 1) + [2 * q**n]
    fixed_year = [comb(n, k) * (q - 1)**k for k in range(n + 1)]
    return [a + b for a, b in zip(fixed_year + [0], [0] + fixed_year)]


def exhaustive():
    rows = []
    for q, n in product((2, 8), range(1, 4)):
        base = approved(n)
        # A column of None means that field was not supplied. Enumerate forms
        # directly, then project to outcomes, independently of serialization.
        alphabets = [(None, 1896, 1897)] + [(None, *range(q))] * n
        for route in "RPX":
            forms = accepted = 0
            minima = {}
            for proposal in product(*alphabets):
                forms += 1
                omissions = proposal.count(None)
                if route == "R" and omissions:
                    continue
                accepted += 1
                final = tuple(v if v is not None else old for v, old in zip(proposal, base))
                values = n + 1 - omissions
                minima[final] = min(values, minima.get(final, n + 1))
            for edition, lowest in minima.items():
                distance = sum(a != b for a, b in zip(base, edition))
                require(lowest == (n + 1 if route == "R" else distance), "Incorrect minimum")
            distribution = Counter(minima.values())
            histogram = [distribution[i] for i in range(n + 2)]
            equal(histogram, expected_histogram(q, n, route), "combinatorial histogram")
            require(forms == 3 * (q + 1)**n and len(minima) == 2 * q**n,
                    "Missing form or result")
            rows.append([q, n, route, forms, accepted, len(minima), histogram])
    return rows


def prices():
    rows = []
    for k, fee, full, extension, c in product(range(1, 8), range(9), (0, 1), (0, 1), (0, 1)):
        # Replace always charges 7 supplied + 7 checks. A delta pays k supplied
        # and k checks plus any unchanged fields subject to full validation.
        delta = 2*k + full*(7-k)
        copy = 1 + delta + 7*c
        use_copy = extension and copy < 14
        rows.append([k, fee, full, extension, c, "X" if use_copy else "R",
                     copy if use_copy else 14, delta + fee])
    return rows


def controls():
    base = approved(6)
    target = correction(6, 1)
    all_changed = correction(6, 7)
    probes = [
        ["R", 1, 1897, 0, 0, 0, 0, 0, 0],
        ["P", 1, [0, 1897], [4, 0]],
        ["R", 1, 1897],
        ["P", 0, [0, 1897]],
        ["P", 1, [4, 7]],
        ["P", 1, [0, 1897], [0, 1897]],
        ["P", 1, [7, 1]],
        ["X", 1, 0, [0, 1897]],
        ["X", 1, 1],
        wire("P", base, all_changed),
    ]
    rows = []
    for packet, goal in zip(probes, [target] * 8 + [base, all_changed]):
        status, final = outcome(packet, 2, base, goal)
        rows.append([packet, status, list(final)])
    return rows


def reconstruct(seal):
    catalogue, edits, small, fees, probes = scope(), sweep(), exhaustive(), prices(), controls()
    six = [r for r in catalogue if r[0] == 6]
    date = next(row[2:] for row in edits if row[:2] == [6, 1])
    price = {tuple(r[:5]): r[6:] for r in fees}

    def break_even(extension):
        return next(f for f in range(9) if len(set(price[1, f, 1, extension, 0])) == 1)

    observed = dict(
        editions=[r[2] for r in six],
        exception=[r[3] for r in six],
        correction={key: [entry[measure] for entry in date] for key, measure in
                    (("supplied", "values"), ("bytes", "bytes"), ("copied", "copied"))},
        sweep=dict(targets=len(edits), bothPalettesPass=True,
                   fullTies=sum(r[2]["values"] == r[3]["values"] for r in edits),
                   plate12=sorted({r[2] for r in catalogue if r[0] == 12})),
        exhaustive=dict(forms=sum(r[3] for r in small), distinctSum=sum(r[5] for r in small),
                        rejected=sum(r[3] - r[4] for r in small), allMinima=True),
        price=dict(rows=len(fees), fullBreakEven=break_even(0), fullWithFreeCopy=break_even(1),
                   atEight=price[1, 8, 1, 0, 0]),
        controls=[r[1] for r in probes],
    )
    return dict(seal=seal, scope=catalogue, sweep=edits, exhaustive=small,
                price=fees, controls=probes, observed=observed)


def discrepancies(observed, forecast):
    require(forecast.keys() == observed.keys(), "Forecast groups changed")
    errors = []
    for key, expected in forecast.items():
        try:
            equal(observed[key], expected, key)
        except ValueError:
            errors.append(dict(name=key, actual=observed[key], predicted=expected))
    return errors


def audit(fetch=read):
    lock = decode(fetch("lock.json"))
    equal(lock, LOCK, "lock")
    manifest = fetch("freeze.sha256")
    equal(digest(manifest), lock["seal"], "seal")
    rebuilt = "".join(f"{digest(fetch(name))}  {name}\n" for name in SOURCES).encode()
    require(manifest == rebuilt, "Sealed input mismatch")
    start, receipt = decode(fetch("run-start.json")), decode(fetch("receipt.json"))
    equal(start, dict(utc=start["utc"], seal=lock["seal"]), "start")
    require(utc(lock["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede collection and completion")
    raw = fetch("results.json")
    equal(receipt["results"], digest(raw), "result digest")
    expected = reconstruct(lock["seal"])
    equal(decode(raw), expected, "results")
    errors = discrepancies(expected["observed"], decode(fetch("predictions.json")))
    equal(receipt, dict(seal=lock["seal"], started=start["utc"], ended=receipt["ended"],
                        results=digest(raw), errors=errors), "receipt")
    return expected, errors


if __name__ == "__main__":
    record, errors = audit()
    print("Independent Printing House audit passed for",
          len(record["scope"]), "palette checks,",
          len(record["sweep"]), "shared edits,",
          record["observed"]["exhaustive"]["forms"], "forms,",
          len(record["price"]), "prices and",
          len(record["controls"]), "control submissions. Seals and chronology verified.")
    print("Recorded forecast discrepancies:", [e["name"] for e in errors])
