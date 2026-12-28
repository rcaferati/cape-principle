"""Offline S06.4 calibration replay, Python 3.9+ standard library only."""
from collections import Counter, defaultdict
from fractions import Fraction
from hashlib import sha256
from itertools import combinations, permutations, product
import json
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))
import verify as original
from verify import POLICIES, WRITERS, history, mask, play, require, same, unique


L1_SHA256 = "e4ad50aec3872ec88a0fc68e93635408b83c501062e98c6f613343a40024e10b"
LEVELS = {"L1": (6, 2), "L2": (9, 3), "L3": (9, 3)}


def read_original():
    raw = (ROOT.parent / "offline.json").read_bytes()
    same(sha256(raw).hexdigest(), L1_SHA256, "Original offline.json")
    data = json.loads(raw, object_pairs_hook=unique)
    original.check_archive(data)
    return {task["id"]: task for task in data["tasks"]}


def check_program(task, trials):
    """All five policies occur once. The grouped reference defaults to M."""
    goal = task["id"]
    require(type(goal) is str and sorted(goal) == sorted(POLICIES),
            f"{goal} expected one writer per policy")
    patches = {}
    for layout in ("guarded", "distributed"):
        patch = {}
        for w, policy in enumerate(goal, 1):
            rule = " || ".join(f'r.mode === "{mode}"' for mode in POLICIES[policy])
            if layout == "distributed":
                rule = "r.epoch === v.epoch && r.ok && r.rev > v.rev && (" + rule + ")"
            patch["all" if policy == "M" else f"w{w}"] = rule
        patches[layout] = patch
    same(task["patches"], patches, f"{goal} grouped reference")

    def trace(key):
        return bytes(play(key, trial) for trial in trials)

    reference = trace(goal)
    same(task["reference"], sha256(reference).hexdigest(), f"{goal} reference")
    original.check_safety(goal, trials, reference)
    mutations = []
    for changed in original.substitutions(goal):
        observed = trace(changed)
        extra, missed = original.errors(trials, reference, observed)
        require(extra + missed, f"{goal} to {changed} has no reserved witness")
        mutations.append(dict(id=changed, trace=sha256(observed).hexdigest(),
                              wrong=extra + missed, extra=extra, missed=missed))
    same(task["mutations"], mutations, f"{goal} substitutions")


def winners(scores):
    best = max(scores.values())
    return [p for p, score in scores.items() if score == best]


def greedy(hits, budget):
    # Merge paths only after splitting each prefix's probability equally
    # among *its* maximum-gain continuations.
    paths = {(): Fraction(1)}
    for _ in range(budget):
        step = defaultdict(Fraction)
        for chosen, weight in paths.items():
            seen = set().union(*(hits[i] for i in chosen))
            ties = winners({i: len(s - seen) for i, s in enumerate(hits) if i not in chosen})
            for i in ties:
                step[tuple(sorted((*chosen, i)))] += weight / len(ties)
        paths = step
    return paths


def check_strategies(actual, counts, hits, writes, modes, static, success, budget, label):
    # Each proxy selects subsets in its own units. Score the selected subsets
    # against the actual differences, including any blocked replies.
    ranks = {
        "random": {p: 0 for p in counts},
        "individual": {p: sum(len(hits[i]) for i in p) for p in counts},
        "publish": {p: len(set.union(*(writes[i] for i in p))) for p in counts},
        "contrast": {p: sum(len({w in writes[i] for i in p}) == 2 for w in WRITERS)
                     for p in counts},
        "diversity": {p: sum(len({modes[i][w] for i in p}) for w in WRITERS) for p in counts},
        "static": {p: len(set.union(*(static[i] for i in p))) for p in counts},
        "successOnly": {p: len(set.union(*(success[i] for i in p))) for p in counts},
        "optimal": counts,
    }
    distributions = {"greedy": greedy(hits, budget)}
    for name, scores in ranks.items():
        ties = winners(scores)
        distributions[name] = dict.fromkeys(ties, Fraction(1, len(ties)))
    same(sorted(actual), sorted(distributions), f"{label} strategy names")
    best = max(counts.values())
    for name, distribution in distributions.items():
        result = actual[name]
        same(sorted(result), ["attain", "complete", "score"], f"{label} {name} fields")
        score = attain = complete = Fraction(0)
        for subset, weight in distribution.items():
            count = counts[subset]
            score += count * weight
            attain += (count == best) * weight
            complete += (count == 20) * weight
        for field, expected in dict(score=score, attain=attain, complete=complete).items():
            same(result[field], expected, f"{label} {name} {field}")


def check_probes(probes, level, label):
    size, _ = LEVELS[level]
    require(type(probes) is list and len(probes) == size, f"{label} requires {size} probes")
    for probe in probes:
        same(sorted(probe), ["failed", "modes", "rev"], f"{label} probe fields")
        for field, pattern in (("modes", "[RFS]{5}"), ("rev", "[1-5]{5}"),
                               ("failed", "1?2?3?4?5?")):
            require(type(probe[field]) is str and re.fullmatch(pattern, probe[field]),
                    f"{label} invalid {field}")
        if level != "L3":
            require(probe["rev"] == "12345" and not probe["failed"], f"{label} non-fresh probe")
        else:
            require(probe["rev"] != "12345", f"{label} no revision tie or inversion")
    require(len({(p["modes"], p["rev"], p["failed"]) for p in probes}) == size,
            f"{label} duplicate probe")
    modes = [p["modes"] for p in probes]
    columns = [Counter(column) for column in zip(*modes)]
    expected = [2, 2, 2] if level == "L1" else [2, 3, 4]
    require(sorted(columns[0].values()) == expected and all(c == columns[0] for c in columns),
            f"{label} mode balance")
    return modes


def reference_blocks(goal, trial, action):
    # Only count cases where removing the named check alone permits a write.
    live = trial["initial"]
    for event in trial["events"]:
        w, rev = event["w"], event["rev"]
        if action & (1 << w):
            live = rev
        elif event["mode"] in POLICIES[goal[w]]:
            if not event["ok"] and rev > live:
                yield "failure"
            if event["ok"] and rev <= live:
                yield "tie" if rev == live else "stale"


def check_menu(task, name):
    level, goal = task["level"], task["id"]
    label = f"{level} {task['key']} {name}"
    size, budget = LEVELS[level]
    menu = task["menus"][name]
    probes = menu["probes"]
    modes = check_probes(probes, level, label)
    programs = [goal, *original.substitutions(goal)]
    hits, actions, static, success = [], [], [], []
    active_blocks = set()

    def exposed(outcomes):
        return {i for i, action in enumerate(outcomes[1:]) if action != outcomes[0]}

    for probe in probes:
        row = probe["modes"].lower()
        trial = history(row, probe["rev"], failed=probe["failed"])
        # One reply per writer. Action bits record every step, even writes
        # later overwritten. Given the trial they also determine every state.
        outcomes = [play(key, trial) for key in programs]
        actions.append(outcomes[0])
        hits.append(exposed(outcomes))
        fresh = history(row)
        static.append(exposed([play(key, fresh) for key in programs]))
        failures = history(row, failed=probe["failed"])
        success.append(exposed([play(key, failures) for key in programs]))
        if level == "L3":
            active_blocks.update(reference_blocks(goal, trial, outcomes[0]))
    if level == "L3":
        require(active_blocks == {"failure", "tie", "stale"},
                f"{label} requires effective failure, tie and stale checks")
    require(set.union(*hits) == set(range(20)), f"{label} invisible mutation")
    same(menu["actions"], actions, f"{label} actions")
    same(menu["masks"], list(map(mask, hits)), f"{label} single masks")

    unions = {p: set.union(*(hits[i] for i in p)) for p in combinations(range(size), budget)}
    counts = {p: len(union) for p, union in unions.items()}
    require(type(menu["sets"]) is list and len(menu["sets"]) == len(counts),
            f"{label} missing or extra sets")
    for (p, union), record in zip(unions.items(), menu["sets"]):
        same(record, dict(p=list(p), mask=mask(union), count=counts[p]), f"{label} set {p}")
    best = max(counts.values())
    same(best, 19 if name == "A" else 20, f"{label} design maximum")
    same(menu["best"], best, f"{label} maximum")
    same(menu["min"], min(counts.values()), f"{label} minimum")
    same(menu["optima"], winners(counts), f"{label} ties")
    same(menu["histogram"], Counter(map(str, counts.values())), f"{label} distribution")
    if name != "A" and level == "L2":
        require(len(winners(counts)) >= 3, f"{label} too few complete triples")
    if name != "A" and level == "L3":
        require(len(winners(counts)) == 1, f"{label} ambiguous complete triple")
        ignoring_rev = sum(len(set.union(*(success[i] for i in p))) == 20 for p in counts)
        require(ignoring_rev >= 2, f"{label} ordering does not distinguish complete triples")
    writes = [{w for w in WRITERS if action & (1 << w)} for action in actions]
    check_strategies(menu["strategies"], counts, hits, writes, modes, static, success, budget, label)
    return modes, sum(counts.values())


def check_menus(task, source):
    level, key, menus = task["level"], task["key"], task["menus"]
    label = f"{level} {key}"
    same(sorted(menus), list("ABC"), f"{label} conditions")
    same(menus["B"], menus["C"], f"{label} B/C equivalence")
    (a, total_a), (b, total_b) = (check_menu(task, name) for name in "AB")
    same(total_a, total_b, f"{label} matched random means")
    # The entire column multiset must match, not just each row's mode counts.
    require(Counter(zip(*a)) == Counter(zip(*b)), f"{label} A/B writer permutation")
    timing = {name: [(p["rev"], p["failed"]) for p in menus[name]["probes"]] for name in "AB"}
    same(timing["A"], timing["B"], f"{label} A/B schedules")
    for name, modes in zip("AB", (a, b)):
        if level == "L1":
            same(modes, source["menus"][name]["modes"], f"{label} {name} original inputs")
        elif level == "L3":
            prior = source["menus"][name]["probes"]
            same(modes, [p["modes"] for p in prior], f"{label} {name} L2 modes")


def check_archive(data):
    same(data["phase"], "offline", "phase")
    same(data["l1Sha256"], L1_SHA256, "L1 provenance")
    originals = read_original()
    trials = list(original.reserved())
    tasks = data["tasks"]
    require(type(tasks) is list and len(tasks) == 18, "Expected 18 tasks")
    index = {(task["level"], task["key"]): task for task in tasks}
    require(set(index) == set(product(LEVELS, originals)), "Incomplete or duplicate matched tasks")
    frequencies = set()
    for key, source in originals.items():
        l2 = index["L2", key]
        check_program(l2, trials)
        for level in LEVELS:
            task = index[level, key]
            for field in ("title", "roles"):
                same(task[field], source[field], f"{level} {key} {field}")
            prior = source if level == "L1" else l2
            if level != "L2":
                for field in ("id", "patches", "reference", "mutations"):
                    same(task[field], prior[field], f"{level} {key} {field}")
            check_menus(task, prior)
        # All writers and matched menus have the same counts within a key.
        counts = Counter(p["modes"][0] for p in l2["menus"]["A"]["probes"])
        frequencies.add(tuple(counts[m] for m in "RFS"))
    require(frequencies == set(permutations((2, 3, 4))), "Unbalanced mode frequencies across keys")
    menus = [m for task in tasks for m in task["menus"].values()]
    return dict(tasks=len(tasks), reserved=len(trials), mutations=20 * len(tasks),
                menus=len(menus), sets=sum(len(m["sets"]) for m in menus),
                strategies=sum(len(m["strategies"]) for m in menus))


def audit(path):
    return check_archive(json.loads(Path(path).read_bytes(), object_pairs_hook=unique))


if __name__ == "__main__":
    require(len(sys.argv) <= 2, "Usage: python3 -B verify_levels.py [offline.json]")
    print(json.dumps(audit(sys.argv[1] if len(sys.argv) == 2 else ROOT / "offline.json")))
