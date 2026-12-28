"""Independent Python audit of The Observatory. No JavaScript or third-party packages.

All expectations are computed as sums over equiprobable skies. Allocation is
solved by a multiple-choice knapsack on marginal distributions. No hidden
night is supplied to a decision made with a coarser report.
"""
from collections import defaultdict
from datetime import datetime
from functools import lru_cache
from fractions import Fraction
from hashlib import sha256
from itertools import permutations, product
import json
from math import comb
from pathlib import Path


ROOT = Path(__file__).resolve().parent
FIELDS = range(4)
BUDGETS = range(13)
NEEDS = {"paired": (1, 1, 3, 3), "mixed": (1, 3, 5, 7)}
REPORTS = ("none", "count", "ids", "exact", "history")
AGENTS = ("cycle", "finish", "greedy", "lookahead", "optimal")
LOCK = dict(utc="2026-12-23T17:47:53.222Z",
            seal="06658642a5b81f40ca0c3a60364b3af714d00afc873312a8a8b5f4a0dbc3757c")
SOURCES = ("PLAN.md", "predictions.json", "observatory.mjs", "run.mjs", "lock.mjs")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    row = {}
    for key, value in pairs:
        require(key not in row, f"Duplicate field {key}")
        row[key] = value
    return row


def equal(actual, expected, path):
    """Require exact types, including on integer-valued scores."""
    require(type(actual) is type(expected), f"{path} has wrong type")
    if isinstance(expected, dict):
        require(actual.keys() == expected.keys(),
                f"{path} unexpected or missing fields {actual.keys() ^ expected.keys()}")
        for key, item in expected.items():
            equal(actual[key], item, f"{path}.{key}")
    elif isinstance(expected, list):
        require(len(actual) == len(expected), f"{path} wrong length")
        for i, item in enumerate(expected):
            equal(actual[i], item, f"{path}[{i}]")
    else:
        require(actual == expected, f"{path} expected {expected!r}, found {actual!r}")


def load(name):
    return json.loads((ROOT / name).read_bytes(), object_pairs_hook=unique)


def digest(raw):
    return sha256(raw).hexdigest()


def utc(text):
    value = datetime.strptime(text, "%Y-%m-%dT%H:%M:%S.%fZ")
    require(value.isoformat(timespec="milliseconds") + "Z" == text, "UTC precision")
    return value


def partition(rows, signal):
    groups = defaultdict(list)
    for row in rows:
        groups[signal(row)].append(row)
    return [tuple(group) for group in groups.values()]


def skies(needs):
    """Vectors of remaining work after one compulsory exposure per field."""
    return tuple(sorted(set(permutations(n - 1 for n in needs))))


def buckets(worlds, report):
    if report in ("none", "count"):
        return partition(worlds, (lambda w: w.count(0)) if report == "count" else lambda w: 0)
    if report == "ids":
        return partition(worlds, lambda w: tuple(i for i in FIELDS if not w[i]))
    if report in ("exact", "history"):
        return [(w,) for w in worlds]
    raise ValueError(f"Unknown report {report}")


def score(need, assigned):
    return sum(n <= x for n, x in zip(need, assigned))


def waste(need, assigned):
    return sum(max(x - n, 0) for n, x in zip(need, assigned))


@lru_cache(maxsize=None)
def curves(group):
    """Each field trades exposures for resolutions across all consistent skies.
    Tie-break with productive work, equivalent to minimizing waste for fixed k.
    """
    return tuple(tuple((sum(w[i] <= x for w in group), sum(min(x, w[i]) for w in group))
                       for x in BUDGETS) for i in FIELDS)


@lru_cache(maxsize=None)
def optimum(group, k):
    """Assign k slots in total. Each field competes for the same slots.
    The expectation of the sum needs only the per-field marginals, even
    though the possible requirements of different fields are correlated.
    """
    table = {0: (0, 0, ())}
    for values in curves(group):
        previous = table
        table = {}
        for total in range(k + 1):
            choices = []
            for x in range(total + 1):
                if total - x not in previous:
                    continue
                prior_score, used, prior_plan = previous[total-x]
                gain, useful = values[x]
                choices.append((prior_score + gain, used + useful, prior_plan + (x,)))
            table[total] = max(choices)
    value, _, plan = table[k]
    return value, plan


def schedule(group, k, worker):
    """Use field caps from the evidence and a payoff vector per field.
    Greedy needs only investments ending at a threshold. A longer investment
    with no further resolution cannot improve its gain per tick.
    """
    if worker == "optimal":
        plan = optimum(group, k)[1]
        return plan, [i for i in FIELDS for _ in range(plan[i])]
    limits = [max(w[i] for w in group) for i in FIELDS]
    if worker in ("finish", "cycle"):
        if worker == "finish":
            timeline = [i for i in FIELDS for _ in range(limits[i])]
        else:
            # Layer the first exposures in field order, then the seconds, etc.
            timeline = [i for layer in range(max(limits)) for i in FIELDS if layer < limits[i]]
        order = (timeline + [0] * k)[:k]
        return tuple(order.count(i) for i in FIELDS), order
    plan = [0] * 4
    order = []
    payoff = curves(group)

    def resolved(i, distance):
        return payoff[i][plan[i] + distance][0] - payoff[i][plan[i]][0]

    while k:
        active = [i for i in FIELDS if plan[i] < limits[i]]
        if not active:
            plan[0] += k
            order.extend([0] * k)
            break
        distance = 1
        if worker == "greedy":
            options = []
            for i in active:
                for target in {w[i] for w in group}:
                    span = target - plan[i]
                    if 1 <= span <= k:
                        options.append((Fraction(resolved(i, span), span), -span, -i))
            if options:
                _, negative_span, negative_index = max(options)
                distance, index = -negative_span, -negative_index
            else:
                index = active[0]
        elif worker == "lookahead":
            # A two-slot horizon either visits the same field twice or
            # collects the two distinct one-slot payoffs.
            def preference(i):
                gain = resolved(i, 1)
                if k > 1:
                    gain = max(resolved(i, 2),
                               gain + max(resolved(j, 1) for j in FIELDS if j != i))
                return gain, -plan[i], -i
            index = max(active, key=preference)
        else:
            raise ValueError(f"Unknown agent {worker}")
        plan[index] += distance
        order.extend([index] * distance)
        k -= distance
    return tuple(plan), order


def allocation(group, k, worker):
    return schedule(group, k, worker)[0]


def summary(groups, k, worker):
    hist = [0] * 5
    redundant = 0
    for group in groups:
        plan = allocation(group, k, worker)
        require(sum(plan) == k and min(plan) >= 0, "Schedule violates budget")
        for need in group:
            hist[score(need, plan)] += 1
            redundant += waste(need, plan)
    return {"sum": sum(i * n for i, n in enumerate(hist)), "waste": redundant, "hist": hist}


def grid_for(worlds):
    output = {}
    for report in REPORTS:
        groups = buckets(worlds, report)
        rows = []
        for k in BUDGETS:
            agents = {worker: summary(groups, k, worker) for worker in AGENTS}
            require(all(a["sum"] <= agents["optimal"]["sum"] for a in agents.values()),
                    "Feasible schedule beat the dynamic program")
            rows.append(dict(groups=len(groups), agents=agents))
        output[report] = rows
    return output


def stopping_rule(group, k, cap, forced):
    """Exhaust whole stopping rules, rather than scoring each night with
    knowledge of what the analysis would have revealed. Every observed
    answer to the first reading has its own stop/continue decision. Keep
    the chosen scan depths in answer order. An empty tuple means stop now.
    """
    if forced and cap > k:
        return None
    options = []
    if not forced or cap == 0:
        options.append((optimum(group, k)[0], 0, ()))
    if k and cap:
        first, second, _ = [i for i, n in enumerate(group[0]) if n]
        answers = partition(group, lambda w: w[first])
        for decisions in product((1, 2), repeat=len(answers)):
            if max(decisions) > min(k, cap) or (forced and min(decisions) < cap):
                continue
            total = expense = 0
            for depth, batch in zip(decisions, answers):
                expense += depth * len(batch)
                leaves = [batch] if depth == 1 else partition(batch, lambda w: w[second])
                total += sum(optimum(leaf, k - depth)[0] for leaf in leaves)
            options.append((total, expense, decisions))
    return max(options, key=lambda x: (x[0], -x[1]))


def diagnosis(group, k, cap, forced):
    policy = stopping_rule(group, k, cap, forced)
    return policy[:2] if policy is not None else None


def diagnostic_table():
    groups = buckets(skies(NEEDS["mixed"]), "ids")

    def totals(k, cap, forced):
        pairs = [diagnosis(group, k, cap, forced) for group in groups]
        if None in pairs:
            require(all(pair is None for pair in pairs), "Inconsistent scan feasibility")
            return None
        return [sum(items) for items in zip(*pairs)]

    return [{label: [totals(k, cap, label == "forced") for cap in range(3)]
             for label in ("optional", "forced")} for k in BUDGETS]


def forecast(record):
    paired = record["grid"]["paired"]
    mixed = record["grid"]["mixed"]
    readings = record["diagnosis"]
    worlds = skies(NEEDS["paired"])
    n = len(worlds)
    blind = paired["none"][4]["agents"]
    adaptive = paired["ids"][4]["agents"]
    primary = (blind, blind, blind, adaptive)
    sample = [score(w, (2, 2, 0, 0)) for w in worlds]
    fees = [paired["ids"][4-fee]["agents"]["optimal"] for fee in range(5)]
    levels = (2, 3, 4, 12)

    def floor(row):
        return next(i for i, count in enumerate(row["hist"]) if count)

    def mean(row):
        value, remainder = divmod(row["sum"], n)
        require(not remainder, "Non-integer mean in primary or price forecast")
        return value

    def agents(rows):
        return [rows[worker]["sum"] for worker in AGENTS]

    delivered = [mean(arm["cycle"]) for arm in primary]
    attainable = [mean(arm["optimal"]) for arm in primary]
    a, b, c, d = delivered
    return dict(
        primary=dict(nights=n, allocations=comb(4 + 3, 3),
                     blindPairHistogram=[sample.count(i) for i in range(5)],
                     cycleMean=delivered, bestMean=attainable,
                     gap=[v-s for v, s in zip(attainable, delivered)],
                     interaction=(d-c)-(b-a)),
        price=dict(mandatoryMean=list(map(mean, fees)),
                   optionalMean=[mean(max((row, blind["optimal"]),
                                          key=lambda r: (mean(r), floor(r)))) for row in fees],
                   mandatoryFloor=list(map(floor, fees)), blindFloor=floor(blind["optimal"])),
        information=dict(
            pairedGroups=[paired[r][0]["groups"] for r in REPORTS],
            mixedGroups=[mixed[r][0]["groups"] for r in REPORTS],
            mixedAtTwoSums=[mixed[r][2]["agents"]["optimal"]["sum"] for r in REPORTS],
            countEqualsNone=all(grid["none"] == grid["count"] for grid in (paired, mixed)),
            historyEqualsExact=all(grid["history"] == grid["exact"] for grid in (paired, mixed)),
            pairedIdsEqualExact=paired["ids"] == paired["exact"]),
        reasoning=dict(at=list(levels),
                       forcedSums=[[pair[0] for pair in readings[k]["forced"]] for k in levels],
                       optionalPairsAtCapTwo=[readings[k]["optional"][2] for k in levels]),
        agents=dict(pairedBlindAtFourSums=agents(blind),
                    pairedAdaptiveAtFourSums=agents(adaptive),
                    mixedExactAtSixSums=agents(mixed["exact"][6]["agents"])))


def reconstruct():
    record = dict(seal=LOCK["seal"],
                  grid={name: grid_for(skies(needs)) for name, needs in NEEDS.items()},
                  diagnosis=diagnostic_table())
    record["observed"] = forecast(record)
    return record


def check_lock():
    equal(load("lock.json"), LOCK, "lock")
    manifest = (ROOT / "freeze.sha256").read_bytes()
    require(digest(manifest) == LOCK["seal"], "Freeze manifest mismatch")
    rebuilt = "".join(f"{digest((ROOT / name).read_bytes())}  {name}\n" for name in SOURCES)
    require(manifest == rebuilt.encode("ascii"), "Frozen file mismatch")


def discrepancies(observed, predictions):
    require(observed.keys() == predictions.keys(), "Forecast groups changed")
    errors = []
    for name in observed:
        try:
            equal(observed[name], predictions[name], name)
        except ValueError:
            errors.append(dict(name=name, actual=observed[name], predicted=predictions[name]))
    return errors


def check_receipt(start, receipt, raw, errors):
    equal(start, {"seal": LOCK["seal"], "utc": start["utc"]}, "start")
    equal(receipt, dict(seal=LOCK["seal"], started=start["utc"], ended=receipt["ended"],
                        errors=errors, results=digest(raw)), "receipt")
    require(utc(LOCK["utc"]) < utc(start["utc"]) <= utc(receipt["ended"]),
            "Freeze must precede collection and end time must follow the start")


def verify():
    check_lock()
    raw = (ROOT / "results.json").read_bytes()
    actual = json.loads(raw, object_pairs_hook=unique)
    expected = reconstruct()
    equal(actual, expected, "results")
    predictions = load("predictions.json")
    errors = discrepancies(expected["observed"], predictions)
    check_receipt(load("run-start.json"), load("receipt.json"), raw, errors)
    print("Observatory audit passed. Independently checked 30 skies, 130 information/budget rows, "
          "650 worker summaries, 13 diagnostic rows, forecast, digests and chronology.")
    if errors:
        print("Forecast differences retained in the receipt:", ", ".join(e["name"] for e in errors))
    else:
        print("No forecast differences.")


if __name__ == "__main__":
    verify()
