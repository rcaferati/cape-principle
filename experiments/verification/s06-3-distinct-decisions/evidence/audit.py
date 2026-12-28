"""Post-run checks of the frozen predictions, aggregates and verifier. Requires Python 3.10+."""
from collections import defaultdict
from copy import deepcopy
from hashlib import sha256
from math import isclose
from pathlib import Path
from statistics import mean
from tempfile import TemporaryDirectory
import json

import verify
from verify import ROOT, require


LAYOUTS = ("distributed", "guarded")
POLICY_EDITS = [j for j in range(35) if j % 7 < 4]


def tokens(rows):
    # Sanity check using the single-entry observations as units. In this JSON
    # encoding five named keys cost one extra token compared with an all key
    # and four overrides. Independent tokenizer replay belongs to the JS tests.
    for layout in LAYOUTS:
        unit = {r["id"][0]: r[layout]["grouped"] for r in rows if r["entries"] == 1}
        for r in rows:
            key = r["id"]
            default = max("MRFSA", key=key.count)
            grouped = default + key.replace(default, "")
            require(len(grouped) == r["entries"], key + " entry count")
            for field, letters in (("grouped", grouped), ("explicit", key)):
                n = r[layout][field]
                expected = sum(unit[c] for c in letters) + (field == "explicit")
                require(type(n) is int and n == expected > 0, f"{key} {layout} {field}")


def summary(count, rows):
    result = dict(policies=count, objectives=len(rows), entries=mean(r["entries"] for r in rows),
                  auditMin=mean(r["guarded"]["auditMin"] for r in rows))
    for layout in LAYOUTS:
        values = [r[layout] for r in rows]
        result[layout] = {k: mean(v[k] for v in values) for k in ("min", "explicit", "grouped")}
        result[layout]["certified"] = [sum(v["min"] <= b for v in values) for b in range(10)]
    return result


def hits(row, test):
    return sum(bool(row["mask"][j] & (1 << test)) for j in POLICY_EDITS)


def observations(rows, groups):
    placements = defaultdict(set)
    for r in rows:
        if len(set(r["id"])) == 3:
            placements[tuple(sorted(r["id"]))].add(r["guarded"]["min"])
    explicit = [[s[l]["explicit"] for s in groups.values()] for l in LAYOUTS]
    first, last = groups[1]["guarded"], groups[5]["guarded"]
    return dict(
        growth=last["min"] - first["min"],
        three=groups[3]["guarded"]["min"],
        sensitive=sum(len(v) > 1 for v in placements.values()),
        guard=mean(r["distributed"]["min"] - r["guarded"]["min"] for r in rows),
        audit=sum(r["guarded"]["auditMin"] < r["distributed"]["min"] for r in rows),
        one=100 * mean(max(hits(r, t) for t in range(9)) for r in rows) / len(POLICY_EDITS),
        spread=max(max(v) - min(v) for v in explicit),
        grouped=last["grouped"] / first["grouped"],
        impact=5 * sum(r["wrong"][35] for r in rows) / sum(sum(r["wrong"][4:35:7]) for r in rows),
    )


def tamper(data):
    # Use an actual equal-coverage alternative to exercise the numeric tie-break.
    with TemporaryDirectory() as temp:
        path = Path(temp) / "copy.json"
        for field in ("mask", "trace", "guarded best", "distributed min", "repeated assignment"):
            a, b = deepcopy(data["rows"][:2])
            if field == "mask":
                a["mask"][0] ^= 1
            elif field == "trace":
                a["trace"] = "0" * 64
            elif field == "guarded best":
                winner = a["guarded"]["best"][1].bit_length() - 1
                tie = next(t for t in range(winner + 1, 9) if hits(a, t) == hits(a, winner))
                a["guarded"]["best"][1] = 1 << tie
            elif field == "distributed min":
                a["distributed"]["min"] += 1
            else:
                b["id"] = a["id"]
            path.write_text(json.dumps(dict(data, rows=[a, b, *data["rows"][2:]])))
            try:
                verify.audit(path)
            except ValueError as error:
                require(field in str(error), f"Wrong rejection for {field}: {error}")
            else:
                raise ValueError(f"Accepted changed {field}")


def main():
    path = ROOT / "results.json"
    verify.audit(path)
    data = json.loads(path.read_bytes())
    require(data["forecastSeal"] == sha256((ROOT / "forecast.sha256").read_bytes()).hexdigest(),
            "Forecast seal mismatch")
    rows = data["rows"]
    tokens(rows)
    groups = {k: summary(k, [r for r in rows if len(set(r["id"])) == k]) for k in verify.FRAMES}
    require(data["byCount"] == list(groups.values()), "Incorrect byCount")
    observed = observations(rows, groups)
    forecasts = json.loads((ROOT / "predictions.json").read_bytes())
    require(len(data["verdicts"]) == len(forecasts) == len(observed) == 9, "Verdict count")
    for prediction, actual in zip(forecasts, data["verdicts"]):
        name = prediction["name"]
        value = observed.pop(name)
        require(type(actual["observed"]) in (int, float) and
                isclose(actual["observed"], value, rel_tol=1e-12, abs_tol=1e-12), name)
        match = prediction["lo"] <= value <= prediction["hi"]
        verify.same(actual, dict(prediction, observed=actual["observed"], match=match), name)
    tamper(data)
    print("Verified 9 verdicts, 4 group summaries, token consistency and 5 tamper rejections.")


if __name__ == "__main__":
    main()
