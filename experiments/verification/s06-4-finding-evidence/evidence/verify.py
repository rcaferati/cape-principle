"""Independent S06.4 design replay. Python 3.9+, standard library only."""
from collections import Counter, defaultdict
from fractions import Fraction
from hashlib import sha256
from itertools import combinations, permutations, product
import json
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parent
POLICIES = {"M": "m", "R": "mr", "F": "mf", "S": "ms", "A": "mrfs"}
ORIGINAL = ("rrrrr", "fffff", "sssss", "rfsrf", "fsrfs", "srfsr")
WORKED = ("rrrrr", "fffff", "sssss", "rfrfs", "fsfsr", "srsrf")
WRITERS = range(5)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    record = dict(pairs)
    require(len(record) == len(pairs), "Duplicate JSON key")
    return record


def same(actual, expected, label):
    # JSON booleans must never stand in for numeric masks, scores or positions.
    if isinstance(expected, Fraction):
        valid = type(actual) in (int, float) and abs(actual - expected) < 1e-12
    else:
        valid = json.dumps(actual, sort_keys=True) == json.dumps(expected, sort_keys=True)
    if not valid:
        raise ValueError(f"{label}: expected {str(expected)[:180]}, got {str(actual)[:180]}")


def history(modes, revisions="12345", order="12345", initial=0, expired="", failed=""):
    events = []
    for writer in order:
        w = int(writer) - 1
        events.append(dict(w=w, mode=modes[w], epoch=0 if writer in expired else 2,
                           ok=writer not in failed, rev=int(revisions[w])))
    return dict(initial=initial, events=events)


def safety(order):
    yield history("mmmmm", order, order, expired="12345")
    yield history("mmmmm", order, order, failed="12345")
    yield history("mmmmm", "55555", order, initial=5)


def reserved():
    # S06.3 order. Revisions belong to writer IDs, even in the permutations.
    for mode in "rfs":
        yield history(mode * 5, "54321", "54321")
    yield from safety("54321")
    for modes, revisions, initial, expired, failed in (
        ("mmmmm", "51423", 0, "", ""),
        ("rfsmm", "35421", 0, "", ""),
        ("mmrfs", "54321", 1, "1", "2"),
    ):
        for order in permutations("12345"):
            yield history(modes, revisions, order, initial, expired, failed)


def play(key, trial, omit=None, site=None):
    # Each writer appears once. With known events, its action bit determines
    # whether that step installs a new revision and writer or preserves both.
    live = trial["initial"]
    mask = 0
    for event in trial["events"]:
        w = event["w"]
        if event["mode"] not in POLICIES[key[w]]:
            continue
        checks = (event["epoch"] == 2, event["ok"], event["rev"] > live)
        if all(passed or (i == omit and site in (None, w)) for i, passed in enumerate(checks)):
            mask |= 1 << w
            live = event["rev"]
    return mask


def substitutions(key):
    for w, original in enumerate(key):
        for replacement in POLICIES:
            if replacement != original:
                yield key[:w] + replacement + key[w + 1:]


def errors(trials, correct, observed):
    # Count only the first differing action per history. The two live rows
    # agree up to that point, even if later overwrites hide a discrepancy.
    extra = missed = 0
    for trial, before, after in zip(trials, correct, observed):
        if before == after:
            continue
        for event in trial["events"]:
            bit = 1 << event["w"]
            if (before ^ after) & bit:
                if after & bit:
                    extra += 1
                else:
                    missed += 1
                break
    return extra, missed


def greedy(exposures):
    # Select uniformly within *each* tie. Weighting all terminal paths
    # equally would favor first choices with more tied continuations.
    def best(available, seen):
        gain = {i: len(exposures[i] - seen) for i in available}
        most = max(gain.values())
        return [i for i in gain if gain[i] == most]

    choices = range(len(exposures))
    starts = best(choices, set())
    total = Fraction(0)
    for i in starts:
        ends = best((j for j in choices if j != i), exposures[i])
        for j in ends:
            total += Fraction(len(exposures[i] | exposures[j]), len(starts) * len(ends))
    return total


def sensitive_mixes():
    # Reconstruct the pool from all 1,500 three-policy assignments, without
    # importing the earlier study's results. Uniform probes cover all in three.
    minima = defaultdict(set)
    for key in product(POLICIES, repeat=5):
        if len(set(key)) != 3:
            continue
        hits = []
        for modes in ORIGINAL:
            hits.append({(w, other) for w, mode in enumerate(modes) for other in POLICIES
                         if (mode in POLICIES[key[w]]) != (mode in POLICIES[other])})
        least = next(n for n in range(1, 4) if any(
            len(set.union(*group)) == 20 for group in combinations(hits, n)))
        minima["".join(sorted(key))].add(least)
    return {mix for mix, values in minima.items() if len(values) > 1}


def check_safety(key, trials, reference):
    require(31 in reference[6:126], f"{key} lacks five interacting writes")
    # Unscored competition controls from S06.3. A leading manual write can
    # block a later writer who would otherwise have published.
    for first in "12345":
        order = first + "12345".replace(first, "")
        revisions = "".join(str(5 - order.index(w)) for w in "12345")
        wins = history("mmmmm", revisions, order)
        fails = history("mmmmm", revisions, order, failed=first)
        same(play(key, wins), 1 << (int(first) - 1), f"{key} writer {first} influence")
        same(play(key, fails), 1 << (int(order[1]) - 1), f"{key} writer {first} failure")
    # At the shared commit, omitting a check affects every writer. A local
    # omission in the distributed program only affects the selected writer.
    for omit, probe in enumerate(safety("12345")):
        for trial in (probe, trials[3 + omit]):
            same(play(key, trial), 0, f"{key} accepted a blocked manual reply")
            for w in WRITERS:
                same(play(key, trial, omit, w), 1 << w, f"{key} local omission {omit}/{w}")
            same(play(key, trial, omit), 31, f"{key} shared omission {omit}")


def check_patches(task):
    # Recognize the reference patches only. The oracle never evaluates JS.
    key = task["id"]
    for layout in ("guarded", "distributed"):
        patch = task["patches"][layout]
        require("all" in patch and set(patch) <= {"all", "w1", "w2", "w3", "w4", "w5"},
                f"{key} invalid grouped reference")
        for w, letter in enumerate(key, 1):
            rule = 'r.mode === "m" || r.mode === "' + letter.lower() + '"'
            if layout == "distributed":
                rule = "r.epoch === v.epoch && r.ok && r.rev > v.rev && (" + rule + ")"
            same(patch.get(f"w{w}", patch["all"]), rule, f"{key} {layout} w{w}")


def check_programs(task, trials):
    key = task["id"]
    check_patches(task)
    correct = bytes(play(key, trial) for trial in trials)
    same(task["reference"], sha256(correct).hexdigest(), f"{key} reference")
    check_safety(key, trials, correct)
    changes = list(substitutions(key))
    records = task["mutations"]
    require(type(records) is list and len(records) == len(set(changes)) == 20,
            f"{key} requires all 20 single-writer changes")
    for record, changed in zip(records, changes):
        trace = bytes(play(changed, trial) for trial in trials)
        extra, missed = errors(trials, correct, trace)
        require(extra + missed > 0, f"{key} to {changed} lacks a reserved witness")
        expected = dict(id=changed, trace=sha256(trace).hexdigest(), wrong=extra + missed,
                        extra=extra, missed=missed)
        for field, value in expected.items():
            same(record[field], value, f"{key} to {changed} {field}")
    return changes


def mask(hits):
    return sum(1 << i for i in hits)


def check_menu(key, name, menu, changes):
    label = f"{key} {name}"
    modes = menu["modes"]
    require(type(modes) is list and len(modes) == 6 and
            all(type(row) is str and len(row) == 5 and set(row) <= set("RFS") for row in modes)
            and len(set(modes)) == 6, f"{label} expected six distinct five-mode probes")
    for w, column in enumerate(zip(*modes)):
        require(Counter(column) == Counter("RRFFSS"), f"{label} writer {w + 1} mode balance")
    exposures = []
    for row in modes:
        trial = history(row.lower())
        reference = play(key, trial)
        exposures.append({i for i, change in enumerate(changes) if play(change, trial) != reference})
    require(set.union(*exposures) == set(range(20)), f"{label} leaves mutations invisible")
    same(menu["masks"], list(map(mask, exposures)), f"{label} single exposures")

    pairs = []
    for i, j in combinations(range(6), 2):
        union = exposures[i] | exposures[j]
        pairs.append(dict(i=i, j=j, mask=mask(union), count=len(union)))
    counts = [p["count"] for p in pairs]
    best = max(counts)
    optima = [[p["i"], p["j"]] for p in pairs if p["count"] == best]
    random = Fraction(sum(counts), len(pairs))
    require(type(menu["pairs"]) is list and len(menu["pairs"]) == 15,
            f"{label} requires 15 unordered pairs")
    for i, pair in enumerate(pairs):
        same(menu["pairs"][i], pair, f"{label} pair {i}")
    expected = dict(best=best, min=min(counts), optima=optima,
                    histogram=Counter(map(str, counts)), random=random, greedy=greedy(exposures))
    for field, value in expected.items():
        same(menu[field], value, f"{label} {field}")
    require(best == (19 if name == "A" else 20) and random == 17,
            f"{label} violates the target maximum or random-pair mean")
    disjoint = sum(all(x != y for x, y in zip(a, b)) for a, b in combinations(modes, 2))
    require(disjoint >= 3, f"{label} too few pairs without repeated modes")
    if name != "A":
        require(len(optima) == 1, f"{label} ambiguous best pair")
    if key == "RRRFS":
        rows = ORIGINAL if name == "A" else WORKED
        same(modes, [r.upper() for r in rows], f"{label} worked example inputs")
        require(len(optima) == 5 if name == "A" else optima == [[3, 5]],
                f"{label} worked example ties")
    return modes


def decode_menu(block, name, canonical, label):
    # Read the preformatted block as shown. The exact grammar excludes hints,
    # comments, emphasis, and even unusual spacing on an individual preview.
    lines = block.split("\n")
    require(len(lines) == 8 and lines[0] == lines[-1] == "", f"{label} menu framing")
    lines = lines[1:-1]
    if name == "C":
        require(re.fullmatch(r"    P[1-6](?:  P[1-6]){5}", lines[0]), f"{label} matrix header")
        ids = lines[0].split()
        for w, line in enumerate(lines[1:], 1):
            require(re.fullmatch(f"w{w}  " + r"[RFS](?:   [RFS]){5}", line),
                    f"{label} matrix writer {w}")
        columns = zip(*(line.split()[1:] for line in lines[1:]))
        rows = ["".join(column) for column in columns]
    else:
        pattern = r"(P[1-6])" + "".join(f"  w{w}=([RFS])" for w in range(1, 6))
        ids, rows = [], []
        for line in lines:
            match = re.fullmatch(pattern, line)
            require(match, f"{label} list syntax")
            ids.append(match[1])
            rows.append("".join(match.groups()[1:]))
    require(sorted(ids) == [f"P{i}" for i in range(1, 7)], f"{label} preview IDs")
    require(sorted(rows) == sorted(canonical), f"{label} rendered writer inputs")
    return [dict(position=i, label=ids[i], index=canonical.index(row))
            for i, row in enumerate(rows)]


def check_goal(intro, task, label):
    title, request, rest = intro.split("\n\n", 2)
    require(title.startswith("# ") and title[2:] and request, f"{label} request")
    _, table = rest.split("Writer | Source | Automatic mode\n")
    records = table.split("\n\n", 1)[0].split("\n")
    require(len(records) == 5, f"{label} writer count")
    roles, goal = [], []
    for w, record in enumerate(records, 1):
        match = re.fullmatch(f"w{w}" + r" \| ([^|]+) \| (retry|refresh|restore)", record)
        require(match, f"{label} writer {w} rule")
        roles.append(match[1])
        goal.append({"retry": "R", "refresh": "F", "restore": "S"}[match[2]])
    same("".join(goal), task["id"], f"{label} rendered goal")
    for field, value in dict(title=title[2:], request=request, roles=roles).items():
        same(value, task[field], f"{label} {field}")


def check_briefs(data):
    tasks = {task["id"]: task for task in data["tasks"]}
    pending = set(product(tasks, ("distributed", "guarded"), ("js", "ts"), "ABC"))
    require(type(data["briefs"]) is list and len(data["briefs"]) == len(pending) == 72,
            "Expected 72 rendered briefs")
    wording, sources, placements = {}, {}, {}
    slots, pairs = defaultdict(Counter), defaultdict(Counter)
    for brief in data["briefs"]:
        key, layout, lang, name = (brief[k] for k in ("id", "layout", "lang", "menu"))
        case = (key, layout, lang, name)
        label = " ".join(case)
        require(case in pending, f"{label} duplicate or unexpected brief")
        pending.remove(case)
        task = tasks[key]
        menu = task["menus"][name]
        intro, source, body, block, footer = brief["text"].split("```")
        check_goal(intro, task, label)
        prose = (intro, body, footer)
        same(prose, wording.setdefault(key, prose), f"{label} shared wording")
        require(source.startswith(lang + "\n") and "function publish(" in source and
                ("function commit(" in source) == (layout == "guarded") and
                ("type Reply =" in source) == (lang == "ts"), f"{label} source variant")
        same(source, sources.setdefault((layout, lang), source), f"{label} starter source")
        order = decode_menu(block, name, menu["modes"], label)
        same(brief["order"], order, f"{label} display mapping")
        same(order, placements.setdefault(case[:3], order), f"{label} matched trio")

        # Count all tying optimal pairs in participant-facing coordinates.
        by_index = {item["index"]: item for item in order}
        for field in ("label", "position"):
            for winners in menu["optima"]:
                pair = tuple(sorted(by_index[i][field] for i in winners))
                slots[name, field].update(pair)
                pairs[name, field][pair] += 1
    require(not pending and len(placements) == 24, "Incomplete trios")
    for name in "ABC":
        for field in ("label", "position"):
            counts = slots[name, field]
            require(len(counts) == 6 and set(counts.values()) == {24 if name == "A" else 8},
                    f"{name} optimal {field} slots {counts}")
            if name != "A":
                freq = pairs[name, field]
                require(len(freq) == 15 and set(freq.values()) == {1, 2},
                        f"{name} optimal {field} pairs {freq}")


def audit(path):
    return check_archive(json.loads(path.read_bytes(), object_pairs_hook=unique))


def check_archive(data):
    same(data["phase"], "offline", "phase")
    trials = list(reserved())
    require(type(data["histories"]) is list and len(data["histories"]) == len(trials) == 366,
            "Expected 366 reserved histories")
    for i, trial in enumerate(trials):
        same(data["histories"][i], trial, f"Reserved history {i}")
    tasks = data["tasks"]
    pool = sensitive_mixes()
    require(type(tasks) is list and len(tasks) == len(pool) == 6, "Expected six tasks")
    goals = [task["id"] for task in tasks]
    require(all(type(key) is str for key in goals)
            and {"".join(sorted(key)) for key in goals} == pool, "Wrong placement-sensitive mixes")
    require("RRRFS" in goals, "Missing worked example")
    require(len({task["title"] for task in tasks}) == 6, "Repeated request title")
    same(data["influence"], [[1, 2], [2, 1], [3, 1], [4, 1], [5, 1]], "writer influence")
    for w, column in enumerate(zip(*goals)):
        require(Counter(column) == Counter("RRFFSS"), f"Writer {w + 1} goal imbalance")
    for task in tasks:
        key = task["id"]
        changes = check_programs(task, trials)
        a, b, c = (check_menu(key, name, task["menus"][name], changes) for name in "ABC")
        same(c, b, f"{key} B and C canonical inputs")
        # Equality of the multiset of entire columns witnesses a single writer
        # permutation across all six rows, including repeated column patterns.
        require(Counter(zip(*a)) == Counter(zip(*b)), f"{key} A and B column mismatch")
    check_briefs(data)
    return dict(tasks=len(tasks), reserved=len(trials), mutations=20 * len(tasks),
                menus=3 * len(tasks), pairs=45 * len(tasks), briefs=len(data["briefs"]))


if __name__ == "__main__":
    require(len(sys.argv) <= 2, "Usage: python3 -B verify.py [offline.json]")
    print(json.dumps(audit(Path(sys.argv[1]) if len(sys.argv) == 2 else ROOT / "offline.json")))
