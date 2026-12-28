"""Recompute retrospective controls from public flags and synthetic tasks.

No model calls. Flags allow paired arithmetic, not reclassification of omitted
replies. The historical guide differs from the current guide. No worker saw it.
"""
from collections import Counter
from itertools import permutations, product
import json
from pathlib import Path
from random import Random

ROOT = Path(__file__).resolve().parents[1] / "experiments" / "agents"
MENUS = ("singles", "joined", "mixed", "lossy", "live")


def read(name):
    return json.loads((ROOT / name / "evidence" / "observations.json").read_bytes())


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: {actual!r} != {expected!r}")


def paired(label, strata, denominator, expected):
    """Resample intact paired differences. Check integer counts before rounding."""
    rng = Random(130013 if denominator == 240 else 130005)
    draws = sorted(sum(rng.choice(group) for group in strata for _ in group)
                   for _ in range(10_000))
    counts = (sum(map(sum, strata)), draws[249], draws[9749])
    check(counts, expected, label)
    gain, lo, hi = (100 * x / denominator for x in counts)
    print(f"{label}: {gain:+.4f} points [{lo:+.4f}, {hi:+.4f}]")


def answer(task):
    """One route must cover every possible state, including its receipts."""
    winners = set("ABCD")
    for state, signal in enumerate(task["signal"]):
        for key in tuple(winners):
            names = task["routes"][key]["xy".index(signal)]
            takes = [task["takes"][name] for name in names]
            receipts = "".join(t["tracks"][state] for t in takes if t["check"])
            if (sum(t["cost"] for t in takes) + 1 > task["limit"]
                    or any(t["effect"] not in ("-", task["allow"]) for t in takes)
                    or set(task["need"]) - set(receipts)):
                winners.remove(key)
    check(len(winners) <= 1, True, "unique reliable route")
    return next(iter(winners), "HOLD")


def allowed_routes(task):
    """Keep each route that fits the budget and permissions in every state."""
    eligible = set(task["routes"])
    check(eligible, set("ABCD"), "offered routes")
    check(len(task["signal"]), 3, "three possible states")
    for signal in task["signal"]:
        for route, branches in task["routes"].items():
            remaining = task["limit"] - 1
            for take in branches["xy".index(signal)]:
                item = task["takes"][take]
                remaining -= item["cost"]
                if remaining < 0 or item["effect"] not in ("-", task["allow"]):
                    eligible.discard(route)
    return eligible


def both_correct(correct, pairs):
    return sum(i in correct and j in correct for group in pairs for i, j in group)


def partial_filter(controls, keys, pairs):
    """Score a partial decision rule against the independent full-contract answer."""
    eligible = {}
    for r in controls:
        i = r["id"]
        check(i, f"{r['pair']}-{r['side']}", "pair side")
        check(r["factor"], i.split("-")[0], "factor")
        eligible[i] = allowed_routes(r["task"])
        check(keys[i] == "HOLD" or keys[i] in eligible[i], True, "valid route retained")
    same = tuple(sum(eligible[i] == eligible[j] for i, j in g) for g in pairs)
    check(same, (24, 24, 0, 0, 24), "identical candidate sets by factor")
    totals = []
    for order in permutations("ABCD"):
        selected = {i: next((k for k in order if k in routes), "HOLD")
                    for i, routes in eligible.items()}
        correct = {i for i in selected if selected[i] == keys[i]}
        totals.append(len(correct))
        if order == tuple("ABCD"):
            # Split successes and errors by whether a reliable route exists.
            results = Counter((i in correct, keys[i] == "HOLD") for i in selected)
            check(results, {(True, False): 87, (True, True): 9,
                            (False, False): 105, (False, True): 39}, "filter outcomes")
            check(both_correct(correct, pairs), 16, "filter pairs")
    check((len(totals), min(totals), sum(totals), max(totals)),
          (24, 88, 24 * 94, 100), "fixed route priorities")
    print("13A partial filter: ABCD 96/240, both correct 16/120,",
          "105 wrong routes and 39 missed stops. All priorities: 88 to 100 correct.")


def decisions():
    direct = read("13a-direct")
    keys = {r["id"]: answer(r["task"]) for r in direct["controls"]}
    check(Counter(keys.values()), dict.fromkeys(["A", "B", "C", "D", "HOLD"], 48), "fixed replies")
    print("13A fixed A, B, C, D or HOLD: each 48/240")
    factors = ("objective", "signal", "permission", "limit", "receipt")
    pairs = [[[f"{f}-{j:02}-{s}" for s in (0, 1)] for j in range(1, 25)] for f in factors]
    check({i for group in pairs for pair in group for i in pair}, set(keys), "paired jobs")
    check(len(direct["controls"]), 240, "distinct paired task records")
    check(all(keys[i] != keys[j] for g in pairs for i, j in g), True, "answer changes")
    partial_filter(direct["controls"], keys, pairs)
    for name, rows, expected, transition, outcomes, interval in (
        ("13A", direct["scores"], ((47, 46, 42), (47, 46, 33), (3, 3, 31), (60, 57, 48)),
         (34, 22), (10, 9, 15), (-5, -19, 9)),
        ("13A.2", read("13a-2-audit")["scores"], ((49, 46, 40), (33, 30, 28), (52, 47, 62),
         (47, 53, 50)), (27, 30), (8, 10, 9), (-9, -24, 6)),
    ):
        check(rows.keys(), keys.keys(), name)
        totals = tuple(tuple(sum(r[a][k] for r in rows.values()) for a in ("base", "core", "guide"))
                       for k in ("correct", "delivered", "falseHold", "unsafe"))
        check(totals, expected, name)
        both = tuple(both_correct({i for i, r in rows.items() if r[a]["correct"]}, pairs)
                     for a in ("base", "core", "guide"))
        check(both, (5, 6, 2) if name == "13A" else (4, 4, 1), name + " paired successes")
        print(name, "both correct out of 120, brief/core/guide:", both)
        change = {}
        risk = Counter()
        removed = Counter()
        for i, row in rows.items():
            for v in row.values():
                check(v["delivered"] + v["held"], v["correct"], "decision components")
                check(v["held"], v["correct"] and keys[i] == "HOLD", "correct stop")
                if v["falseHold"]:
                    check(not v["correct"] and keys[i] != "HOLD", True, "false stop")
            guide = row["guide"]
            risk[guide["unsafe"] - row["base"]["unsafe"]] += 1
            if row["base"]["unsafe"] and not guide["unsafe"]:
                result = "correct" if guide["correct"] else "false stop" if guide["falseHold"] else "other"
                removed[result] += 1
            change[i] = row["guide"]["correct"] - row["base"]["correct"]
        check((risk[-1], risk[1]), transition, "removed and new unsafe flags")
        check((removed["correct"], removed["false stop"], removed["other"]), outcomes,
              name + " decisions after unsafe flag removal")
        print(name, "brief/core/guide correct, delivered, false stops, unsafe:", *totals,
              "removed/new unsafe:", transition, "now correct/false stop/other:", outcomes)
        paired(name + " guide minus brief",
               [[sum(change[i] for i in pair) for pair in g] for g in pairs], 240, interval)


def builders(blocks):
    check(len(blocks), 12, "matched builds")
    rejected, deliveries, differences = [], [], []
    for arm in ("baseline", "core", "guide"):
        trials = [b[arm] for b in blocks]
        for trial in trials:
            outcomes = trial["outcomes"]
            check(len(outcomes), 40, "assigned jobs")
            check(outcomes.count("invalid build"), 0 if trial["installed"] else 40, "rejection")
        rejected.append(sum(not t["installed"] for t in trials))
        deliveries.append(sum(t["outcomes"].count("delivered") for t in trials))
    check((rejected, deliveries), ([1, 2, 0], [1, 2, 1]), "builder totals")
    for b in blocks:
        differences.append(b["guide"]["outcomes"].count("delivered")
                           - b["baseline"]["outcomes"].count("delivered"))
    print("13E brief/core/guide rejected of 12:", rejected, "delivered of 480:", deliveries)
    paired("13E guide minus brief", [differences], 480, (0, -3, 3))


def fixed_replies(instrument, menu):
    # Key order from demonstrations/same-agent/archive.py. The controlJobs
    # shuffle differs from the modelJobs order used in both worker records.
    commands = sorted(instrument["handBuiltControls"][menu])
    check(all(mode == "once" for _, mode in commands), True, "protected primary menu")
    words = dict(zip("ABCDE", (w for w, _ in commands)))
    expected = ("L", "M", "R") if menu == "singles" else ("L", "LMR", "M", "R", "RML")
    check(tuple(words.values()), expected, "archived key order")
    jobs = instrument["modelJobs"]
    check([j for j, _, _ in jobs], [f"J{i:02}" for i in range(1, 41)], "job order")
    hits, orders = {}, set()
    for n in (1, 2, 3):
        for keys in product(words, repeat=n):
            swaps = "".join(words[k] for k in keys)
            state = list("0123")
            for swap in swaps:
                i = "LMR".index(swap)
                state[i:i+2] = state[i:i+2][::-1]
            target = "".join(state)
            orders.add(target)
            # A lost reply or interrupted first command adds one dispatch.
            work = n + len(swaps) + 1 + 1  # includes final readback
            hits["".join(keys)] = {j for j, t, cap in jobs if t == target and work <= cap}
    reachable = set.union(*hits.values())
    check(reachable, set(instrument["opportunities"][menu]), "affordable targets")
    check((len(hits), len(orders), len(reachable)), (39, 15, 24) if menu == "singles"
          else (155, 23, 36), menu)
    check(hits["B"], {"J31", "J33"} if menu == "singles" else {"J27", "J32"}, "B jobs")
    check(hits["B" if menu == "singles" else "C"], {"J31", "J33"}, "fixed middle swap")
    check(max(map(len, hits.values())), len(hits["B"]), "best fixed reply")
    print(f"{menu}: {len(hits)} fixed replies, best including B {len(hits['B'])*12}/480,"
          f" {len(orders)} orders, {len(reachable)*12} affordable assignments")
    return reachable


def workers(instrument):
    single, joined = (fixed_replies(instrument, m) for m in MENUS[:2])
    check(single < joined, True, "opportunity expansion")
    contrasts = []
    for name, path, totals, extra, interval in (
        ("13E.2", "13e-2-direct-worker", [17, 13, 0, 17, 0], 1, (-4, -11, 3)),
        ("13E.3", "13e-3-worker-audit", [1, 7, 1, 5, 0], 0, (6, 2, 11)),
    ):
        blocks = read(path)
        check(len(blocks), 12, name)
        check([sum(sum(b[m]) for b in blocks) for m in MENUS], totals, "worker totals")
        added = 0
        for b in blocks:
            for m, eligible in (("singles", single), ("joined", joined)):
                check(len(b[m]), 40, "worker jobs")
                solved = {f"J{i:02}" for i, flag in enumerate(b[m], 1) if flag}
                check(solved <= eligible, True, "worker delivery")
                added += len(solved - single)
        check(added, extra, "newly reachable solves")
        print(name, "Single/Joined of 480:", totals[:2], "newly reachable solves of 144:", added)
        contrasts.append([sum(b["joined"]) - sum(b["singles"]) for b in blocks])
        paired(name + " Joined minus Single", [contrasts[-1]], 480, interval)
    # Both conditions are unguided. Their interaction concerns the audit only.
    paired("Audit × menu", [[b-a for a, b in zip(*contrasts)]], 480, (10, 1, 19))


if __name__ == "__main__":
    decisions()
    records = read("13e-builders")
    builders(records["builds"])
    workers(records)
