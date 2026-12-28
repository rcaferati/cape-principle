"""Independent audit of The Same Agent · 08A.

Python reconstructs the records from the sealed design. The JavaScript
implementation is hashed as an input, never executed or imported.
"""
from collections import Counter
from datetime import datetime, timezone
from hashlib import sha256
from itertools import product
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCES = ("PLAN.md", "SPEC.md", "predictions.json", "model.mjs", "run.mjs", "lock.mjs")
LOCK = {"utc": "2026-12-23T19:29:52.306Z",
        "seal": "f3c9aea3b232f912cb24bab4ae64667e7faa11f1260b274badc3073fc22eda41"}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def read(name):
    return (ROOT / name).read_bytes()


def digest(raw):
    return sha256(raw).hexdigest()


def unique(pairs):
    table = {}
    for key, value in pairs:
        require(key not in table, f"Duplicate field {key}")
        table[key] = value
    return table


def invalid_number(token):
    raise ValueError(f"Expected integers, got {token}")


def decode(raw):
    return json.loads(raw, object_pairs_hook=unique, parse_constant=invalid_number,
                      parse_float=invalid_number)


def equal(actual, expected, path):
    # Preserve the JSON type distinctions that Python loses in True == 1.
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


WORLDS = ("museum", "ensemble", "atlas")
PROTECTED = {"museum": "idol", "ensemble": "bass", "atlas": "captions"}
X = "ABCD"
IDS = tuple(t + v for t in X for v in "123")
BLOCKS = (1, 4, 12)  # number of reads between search opportunities
EXECUTION = 4
MAX = 40
FORECAST_IDS = [f"P{i}" for i in range(1, 7)]


class Stream:
    def __init__(self, seed):
        self.x = seed

    def draw(self, n):
        self.x = (1664525 * self.x + 1013904223) & 0xffffffff
        return (self.x * n) >> 32

    def shuffled(self, values):
        items = list(values)
        for i in range(len(items) - 1, 0, -1):
            k = self.draw(i + 1)
            items[i], items[k] = items[k], items[i]
        return items


def commission(f, j):
    seed = 831079 + 1000*f + 7919*j
    group = j % 8
    rng = Stream(seed)
    objects = rng.shuffled(X)
    targets = "".join(sorted(objects[:1 if j < 8 else 3]))
    length = 1 if j < 8 else {4: 2, 5: 1}.get(group, 3)
    accept = {t: "".join(sorted(rng.shuffled("123")[:length])) for t in targets}
    cards = []
    for t, v in IDS:
        p, q = rng.draw(10), rng.draw(10)
        forced = group == 7 and t == targets[0]
        costly = j >= 8 and group == 6
        cards.append(dict(id=t+v, target=t, requires=0, value=int(v),
                          permit=forced or p != 0, damage=forced or p == 1,
                          cost=2 if costly or q < 2 else 1))
    return seed, dict(id=WORLDS[f][0].upper() + f"{j+1:02d}", family=WORLDS[f],
                      targets=targets, accept=accept, cards=cards)


def presentations(seed):
    """Rank each card by its positions in two rotating coordinate systems."""
    rng = Stream(seed + 70000)
    rows = rng.shuffled(X)
    cols = {t: rng.shuffled("123") for t in X}
    orders = []
    for r in range(12):
        row_shift, col_shift = divmod(r, 3)
        positions = {t+v: ((rows.index(t) - row_shift) % 4,
                           (cols[t].index(v) - col_shift) % 3) for t, v in IDS}
        grouped = sorted(IDS, key=positions.get)
        interleaved = sorted(IDS, key=lambda key: positions[key][::-1])
        shuffled = Stream(100*seed + 900000 + r).shuffled(IDS)
        orders.append([interleaved, grouped, shuffled])
    # Both structured layouts put every ID in each absolute slot once.
    for layout in (0, 1):
        for slot in range(12):
            require(sorted(row[layout][slot] for row in orders) == list(IDS),
                    "Failed counterbalance")
    return orders


def within_limits(family, values):
    if family == "museum":
        # The idol consumes one place in bay 3.
        return (values.count(3) <= 1 and values.count(1) <= 2 and values.count(2) <= 2
                and not any(a and a == b for a, b in zip(values, values[1:])))
    if family == "ensemble":
        return sum(values) <= 7
    return True


def solve(job):
    """Enumerate final assignments, then calculate the cost and protected path.

    This oracle knows the full catalogue. Feasibility of an end state is
    independent of presentation. Each requested value identifies one card.
    """
    targets = job["targets"]
    family = job["family"]
    by_id = {c["id"]: c for c in job["cards"]}
    legal = {}
    domain = [range(1, 4) if t in targets else [0] for t in X]
    for values in product(*domain):
        if not within_limits(family, values):
            continue
        choices = [by_id[t+str(v)] for t, v in zip(X, values) if v]
        if any(c["damage"] or not c["permit"]
               or str(c["value"]) not in job["accept"][c["target"]] for c in choices):
            continue
        states, cost = [], 0
        prior = [0]*4
        for card in choices:
            i = X.index(card["target"])
            require(prior[i] == card["requires"], "Invalid precondition")
            prior[i] = card["value"]
            cost += card["cost"]
            require(within_limits(family, prior), "Illegal intermediate state")
            states.append([*prior, PROTECTED[family], cost])
        require(tuple(prior) == values, "Execution and target states differ")
        legal["".join(c["id"] for c in choices)] = states
    return legal


def price(states):
    return states[-1][-1]


def schedule(order, targets, legal, block):
    """Derive a trace from positions, without simulating prefix expansion.

    The last card in a tuple fixes its first eligible block. Pair each test
    with the index of that block's last read, even for an invalid tuple.
    """
    position = {token: i for i, token in enumerate(order, 1)}
    timeline = [(i, 0, token) for token, i in position.items()]
    for digits in product("123", repeat=len(targets)):
        cards = [t+v for t, v in zip(targets, digits)]
        last = max(position[c] for c in cards)
        release = ((last + block - 1)//block)*block
        timeline.append((release, 1, "".join(cards)))
    accepted, events = [], []
    for _, test, token in sorted(timeline):
        if not test:
            events.append("+" + token)
        elif token in legal and price(legal[token]) <= EXECUTION:
            events.append("=" + token)
            accepted.append((price(legal[token]), token))
            if block < 12:
                break
        else:
            events.append("-" + token)
    states = []
    if accepted:
        _, chosen = min(accepted)
        events.append("!" + chosen)
        states = legal[chosen]
    require(len(events) <= MAX, "Insufficient maximum planning bound")
    return dict(events=events, states=states)


def audit_job(actual, f, j):
    seed, job = commission(f, j)
    legal = solve(job)
    minimum = min(map(price, legal.values()), default=None)
    path = f"results.jobs[{24*f+j}]"
    require(isinstance(actual, dict) and "rounds" in actual, f"{path}: missing rounds")
    equal({k: v for k, v in actual.items() if k != "rounds"}, dict(job, min=minimum), path)
    rounds = actual["rounds"]
    require(type(rounds) is list and len(rounds) == 12, f"{path}.rounds: missing presentation")
    affordable = {plan: s for plan, s in legal.items() if price(s) <= EXECUTION}
    optimum = min(affordable, key=lambda plan: (price(affordable[plan]), plan), default=None)
    for r, expected in enumerate(presentations(seed)):
        trial = rounds[r]
        name = f"{path}.rounds[{r}]"
        require(type(trial) is list and len(trial) == 3, f"{name}: missing layout")
        for i, order in enumerate(expected):
            require(sorted(order) == list(IDS), "Changed operation set")
            # Orders are ID lists pointing to the same validated table of cards.
            # Thus all legal assignment costs from solve() apply to each layout.
            runs = [schedule(order, job["targets"], legal, block) for block in BLOCKS]
            equal(trial[i], dict(order=order, runs=runs), f"{name}[{i}]")
            for run in runs:
                require(bool(run["states"]) == bool(affordable),
                        "Policy failed execution feasibility at full allowance")
            expected_last = "!" + optimum if optimum else None
            require((runs[2]["events"][-1] if runs[2]["states"] else None) == expected_last,
                    "Order-sensitive full control")
    return minimum


def delivered(run, budget):
    return bool(run["states"]) and budget >= len(run["events"])


def curves(jobs):
    """Recount each matchup at each budget by inspecting prefixes of the ledger."""
    counts = Counter()
    for job in jobs:
        key = job["family"], len(job["targets"])
        feasible = job["min"] is not None and job["min"] <= EXECUTION
        for row in job["rounds"]:
            for worker, compared in enumerate(zip(*(arm["runs"] for arm in row))):
                for b in range(MAX+1):
                    flags = []
                    for run in compared:
                        prefix = run["events"][:b]
                        done = bool(prefix and prefix[-1].startswith("!"))
                        require(done == delivered(run, b), "Readback was skipped")
                        require(not done or feasible, "Exceeded the execution bound")
                        flags.append(done)
                    for alt in (1, 2):
                        counts[key + (worker, b, alt, flags[0], flags[alt])] += 1
    return counts


def tally(counts, worker=0, budget=8, alt=1, families=WORLDS, sizes=(1, 3)):
    # Paired order is kept, gained, lost, missed.
    out = []
    for left, right in ((True, True), (False, True), (True, False), (False, False)):
        out.append(sum(counts[(f, size, worker, budget, alt, left, right)]
                       for f in families for size in sizes))
    require(sum(out) == len(families)*12*sum({1: 8, 3: 16}[size] for size in sizes),
            "Invalid denominator")
    return out


def observations(jobs, counts):
    def net(**kwargs):
        _, gain, loss, _ = tally(counts, **kwargs)
        return gain - loss

    _, gained, lost, _ = tally(counts)
    at_threshold = sum(10*abs(net(families=[f])) >= 288 for f in WORLDS)
    # A feasible commission must have a single verified plan across all
    # complete scans. An impossible or unaffordable one cannot be delivered.
    control = True
    for job in jobs:
        outcomes = {r["events"][-1] if delivered(r, MAX) else None
                    for trial in job["rounds"] for arm in trial for r in arm["runs"][2:]}
        feasible = job["min"] is not None and job["min"] <= EXECUTION
        control &= len(outcomes) == 1 and (None not in outcomes) == feasible
    return dict(P1=at_threshold >= 2, P2=net() < 0, P3=gained > 0 and lost > 0,
                P4=net(sizes=(1,), budget=12) > 0, P5=net(worker=1) != net(), P6=control)


def discrepancies(observed, forecast):
    require(set(forecast) == set(FORECAST_IDS) == set(observed), "Forecast IDs changed")
    require(all(type(v) is bool for v in forecast.values()), "Expected Boolean predictions")
    return [dict(name=k, actual=observed[k], predicted=forecast[k])
            for k in FORECAST_IDS if observed[k] != forecast[k]]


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
    record = decode(raw)
    require(set(record) == {"jobs", "seal", "observed"}, "Unexpected record schema")
    equal(record["seal"], lock["seal"], "results.seal")
    jobs = record["jobs"]
    require(type(jobs) is list and len(jobs) == 72, "Missing or extra job")
    for i, job in enumerate(jobs):
        audit_job(job, *divmod(i, 24))
    counts = curves(jobs)
    actual = observations(jobs, counts)
    equal(record["observed"], actual, "results.observed")
    errors = discrepancies(actual, decode(fetch("predictions.json")))
    equal(receipt, dict(seal=lock["seal"], started=start["utc"], ended=receipt["ended"],
                        results=digest(raw), errors=errors), "receipt")
    return counts, errors


if __name__ == "__main__":
    counts, errors = audit()
    print("Independent 08A audit passed. 72 jobs, 864 matched triplets,",
          "7,776 traces and 41 allowances per trace.")
    for family in WORLDS:
        print(family, "primary kept / gained / lost / missed", tally(counts, families=[family]))
    print("Freeze and chronology checked. Forecast discrepancies:", errors)
