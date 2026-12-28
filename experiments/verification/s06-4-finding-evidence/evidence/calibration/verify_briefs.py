"""Decode the L2/L3 participant text independently of the JavaScript renderer."""
import argparse
from collections import Counter
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))
from verify import require, same, unique


POLICY = {"manual only": "M", "retry": "R", "refresh": "F", "restore": "S", "all three": "A"}
IDS = [f"P{i}" for i in range(1, 10)]
# Pin the reviewed scenarios, instructions, legends and submission rules. Matching
# alone would allow hints inserted identically in all three presentations.
PROSE = {
    "L2": "f09d05cf7a2ef4a465f22078ca3e52d7c79fb3bb16050ad31fe8f2a1f1d2b5fb",
    "L3": "12bbcfb161ef7fd5595975608af1940409a6924c342d83dbb2af7732b65f0b89",
}


def check_goal(intro, task, label):
    before, rest = intro.split("Writer | Source | Automatic mode\n")
    table, after = rest.split("\n\n", 1)
    same(before.split("\n", 1)[0], "# " + task["title"], f"{label} title")
    rows = table.split("\n")
    require(len(rows) == 5, f"{label} writer count")
    roles, goal = [], []
    for w, row in enumerate(rows, 1):
        writer, role, rule = row.split(" | ")
        require(writer == f"w{w}" and rule in POLICY, f"{label} writer {w}")
        roles.append(role)
        goal.append(POLICY[rule])
    same(roles, task["roles"], f"{label} roles")
    same("".join(goal), task["id"], f"{label} policy assignment")
    same(sorted(goal), sorted(POLICY.values()), f"{label} policy mix")
    return before, after


def decode_menu(block, level, name, probes, label):
    # Exact whitespace matters. Extra emphasis on even one cell is a cue.
    require(block.startswith("\n") and block.endswith("\n"), f"{label} menu framing")
    lines = block[1:-1].split("\n")
    detailed = level == "L3"
    cell = r"[RFS][1-5][+-]" if detailed else r"[RFS]"
    if name == "C":
        gap, space = ("   ", "  ") if detailed else ("  ", "   ")
        require(len(lines) == 6 and re.fullmatch("    " + gap.join([r"P[1-9]"] * 9), lines[0]),
                f"{label} matrix header")
        ids = lines[0].split()
        for w, line in enumerate(lines[1:], 1):
            require(re.fullmatch(f"w{w}  " + space.join([cell] * 9), line),
                    f"{label} matrix writer {w}")
        rows = zip(*(line.split()[1:] for line in lines[1:]))
    else:
        pattern = r"(P[1-9])" + "".join(f"  w{w}=({cell})" for w in range(1, 6))
        ids, rows = [], []
        for line in lines:
            match = re.fullmatch(pattern, line)
            require(match, f"{label} list syntax")
            ids.append(match[1])
            rows.append(match.groups()[1:])
    same(sorted(ids), IDS, f"{label} preview IDs")
    order = []
    for pos, row in enumerate(rows):
        modes = "".join(entry[0] for entry in row)
        rev = "".join(entry[1] for entry in row) if detailed else "12345"
        failed = "".join(str(w) for w, entry in enumerate(row, 1) if entry.endswith("-"))
        probe = dict(modes=modes, rev=rev, failed=failed)
        require(probe in probes, f"{label} {ids[pos]} unexpected inputs {probe}")
        order.append(dict(position=pos, label=ids[pos], index=probes.index(probe)))
    require(len(probes) == 9 and sorted(item["index"] for item in order) == list(range(9)),
            f"{label} repeated or missing probes")
    return order


def check_briefs(data):
    original = json.loads((ROOT.parent / "offline.json").read_bytes(), object_pairs_hook=unique)
    domains = {t["id"]: t for t in original["tasks"]}
    starters = {(b["layout"], b["lang"]): b["text"].split("```")[1] for b in original["briefs"]}
    editor = original["briefs"][0]["text"].split("```")[2].split("## Regression checks")[0]
    tasks = {(t["level"], t["key"]): t for t in data["tasks"]}
    require(set(tasks) == set(product(("L1", "L2", "L3"), domains)) and len(data["tasks"]) == 18,
            "Incomplete calibration tasks")
    for level, key in product(PROSE, domains):
        task = tasks[level, key]
        for field in ("title", "roles"):
            same(task[field], domains[key][field], f"{level} {key} original {field}")
        same(task["id"], tasks["L2", key]["id"], f"{level} {key} shared target")
        menus = task["menus"]
        for field in ("probes", "optima"):
            same(menus["C"][field], menus["B"][field], f"{level} {key} B/C {field}")

    pending = set(product(PROSE, domains, ("distributed", "guarded"), ("js", "ts"), "ABC"))
    require(type(data["briefs"]) is list and len(data["briefs"]) == len(pending) == 144,
            "Expected 144 new briefs")
    wording = {level: {} for level in PROSE}
    placements, mandatory = {}, {}
    winners = {"label": [], "position": []}
    for b in data["briefs"]:
        case = tuple(b[k] for k in ("level", "key", "layout", "lang", "menu"))
        level, key, layout, lang, name = case
        label = " ".join(case)
        require(case in pending, f"{label} duplicate or unexpected brief")
        pending.remove(case)
        task = tasks[level, key]
        same(b["id"], task["id"], f"{label} target ID")
        intro, source, body, block, footer = b["text"].split("```")
        same(source, starters[layout, lang], f"{label} starter")
        same(body.split("## Regression checks")[0], editor, f"{label} editor")
        prose = (*check_goal(intro, task, label), body, footer)
        same(prose, wording[level].setdefault(key, prose), f"{label} shared prose")
        menu = task["menus"][name]
        order = decode_menu(block, level, name, menu["probes"], label)
        same(b["order"], order, f"{label} label mapping")
        # This key deliberately omits both menu and level.
        same(order, placements.setdefault((key, layout, lang), order), f"{label} matched order")

        # Include every tie in the intersection. Only L3 B (and hence C)
        # was designed to balance a unique winning triple across the 24 trios.
        by_index = {item["index"]: item for item in order}
        balanced = level == "L3" and name == "B"
        require(menu["optima"], f"{label} missing optima")
        if balanced:
            require(len(menu["optima"]) == 1, f"{label} requires a unique winning triple")
        for triple in menu["optima"]:
            require(len(set(triple)) == len(triple) == 3 and set(triple) <= by_index.keys(),
                    f"{label} invalid optimum")
            for field in winners:
                values = {by_index[i][field] for i in triple}
                mandatory.setdefault((level, name, field), values).intersection_update(values)
                if balanced:
                    winners[field].append(tuple(sorted(values)))
    require(not pending and len(placements) == 24, "Incomplete matched presentations")
    for field, triples in winners.items():
        counts = Counter(v for triple in triples for v in triple)
        require(len(set(triples)) == 24, f"L3 B repeated winning {field} triple")
        require(len(counts) == 9 and set(counts.values()) == {8}, f"L3 B {field} counts {counts}")
    for level, texts in wording.items():
        digest = sha256(json.dumps(texts, sort_keys=True).encode()).hexdigest()
        same(digest, PROSE[level], f"{level} reviewed wording")
    unavoidable = [dict(level=level, menu=name, field=field, values=sorted(values))
                   for (level, name, field), values in sorted(mandatory.items()) if values]
    return dict(briefs=len(data["briefs"]), trios=2 * len(placements), unavoidable=unavoidable)


def selftest(data):
    """Alter copies of valid presentations in memory and require rejection."""
    rows = data["briefs"]
    simple = next(b for b in rows if b["level"] == "L2" and b["menu"] == "A")
    matrix = next(b for b in rows if b["level"] == "L3" and b["menu"] == "C")
    pieces = matrix["text"].split("```")
    pieces[3] = re.sub(r"[+-]", lambda m: "-" if m[0] == "+" else "+", pieces[3], count=1)
    cases = [
        (simple, dict(text=simple["text"].replace("  w1=", "   w1=", 1))),
        (simple, dict(text=simple["text"].replace(" | manual only", " | retry", 1))),
        (simple, dict(order=list(reversed(simple["order"])))),
        (matrix, dict(text="```".join(pieces))),
        (matrix, dict(text=matrix["text"].replace("P1", "P2"))),
        (matrix, dict(text=matrix["text"].replace("function publish", "function write"))),
    ]
    variants = [[dict(b, **change) if b is target else b for b in rows] for target, change in cases]
    variants.append([dict(b, text=b["text"] + "Choose P1.") for b in rows])
    for i, briefs in enumerate(variants, 1):
        try:
            check_briefs(dict(data, briefs=briefs))
        except ValueError:
            continue
        raise AssertionError(f"Accepted altered presentation {i}")
    return len(variants)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", type=Path, default=ROOT / "offline.json")
    parser.add_argument("--selftest", action="store_true", help="also run tampering controls")
    args = parser.parse_args()
    archive = json.loads(args.path.read_bytes(), object_pairs_hook=unique)
    result = check_briefs(archive)
    if args.selftest:
        result["rejected"] = selftest(archive)
    print(json.dumps(result))
