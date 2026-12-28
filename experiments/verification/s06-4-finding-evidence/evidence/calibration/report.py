"""Compute the design tables or display one isolated brief. No model access."""
import argparse
import json
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parent
RULES = dict(random="Random", individual="Strongest single checks", greedy="Greedy",
             publish="Writers publishing", contrast="Both outcomes", diversity="Mode diversity",
             static="Assume fresh success", successOnly="Respect failures only", optimal="Optimal")
LEVELS = ["L1", "L2", "L3"]


def tables(data, original):
    lines = ["# S06.4 · Offline calibration tables", "",
             "[Interpretation and reproduction](README.md) · [Full calibration archive](offline.json)", "",
             "Each cell averages six objectives equally. All entries are deterministic. "
             "Ties receive equal weight at each choice. B and C share one column because "
             "the rules use decoded inputs and give the same result in both formats."]
    tasks = data["tasks"]
    for metric, title, scale in [
        ("score", "Mean coverage of the 20 policy substitutions", 5),
        ("attain", "Probability of reaching the menu maximum", 100),
    ]:
        lines.extend(["", "## " + title, "",
                      "| Rule | L1 A | L1 B/C | L2 A | L2 B/C | L3 A | L3 B/C |",
                      "| --- | ---: | ---: | ---: | ---: | ---: | ---: |"])
        for rule, name in RULES.items():
            values = []
            for level in LEVELS:
                for menu in "AB":
                    value = mean(t["menus"][menu]["strategies"][rule][metric]
                                 for t in tasks if t["level"] == level)
                    values.append(f"{value * scale:.2f}%")
            lines.append("| " + " | ".join([name, *values]) + " |")
    lines.extend(["", "Maximum coverage is 19/20 on A and 20/20 on B and C in every row. "
                  "Complete verification is impossible on A. On B and C it equals attaining the maximum.",
                  "", "## Per objective", "",
                  "Scores count distinct faults. Wins count all sets attaining that menu's maximum. "
                  "Random is the mean score of the 15 pairs on L1 or the 84 triples on L2 and L3. "
                  "It is matched across A, B and C within each row.", "",
                  "| Scenario | Level | Goal | Random | A range | A wins | B/C range | B/C wins |",
                  "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |"])
    for t in tasks:
        a, b = (t["menus"][menu] for menu in "AB")
        random = a["strategies"]["random"]["score"]
        lines.append(f"| {t['title']} | {t['level']} | `{t['id']}` | {random:.3f} | "
                     f"{a['min']}–{a['best']} | {len(a['optima'])} | "
                     f"{b['min']}–{b['best']} | {len(b['optima'])} |")
    lines.extend(["", "## Presentation length", "",
                  "Mean tokens per complete brief and paired B minus C differences across the 24 trios per level. "
                  "Counts use the local o200k_base tokenizer. These are supplied tokens only.", "",
                  "| Level | A | B | C | B minus C range |",
                  "| --- | ---: | ---: | ---: | ---: |"])
    for level in LEVELS:
        rows = original["briefs"] if level == "L1" else [b for b in data["briefs"] if b["level"] == level]
        groups = {menu: {(b["id"], b["layout"], b["lang"]): b["tokens"]
                         for b in rows if b["menu"] == menu} for menu in "ABC"}
        if groups["A"] != groups["B"] or len(groups["C"]) != 24:
            raise ValueError("Unmatched brief lengths")
        delta = [n - groups["C"][k] for k, n in groups["B"].items()]
        spread = str(min(delta)) if min(delta) == max(delta) else f"{min(delta)}–{max(delta)}"
        means = [f"{mean(groups[m].values()):.2f}" for m in "ABC"]
        lines.append("| " + " | ".join([level, *means, spread]) + " |")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true")
    mode.add_argument("--brief", nargs=5, metavar=("LEVEL", "GOAL", "MENU", "LAYOUT", "LANG"))
    args = parser.parse_args()
    original = json.loads((ROOT.parent / "offline.json").read_bytes())
    data = json.loads((ROOT / "offline.json").read_bytes())
    if args.brief:
        level, goal, menu, layout, lang = args.brief
        bank = original if level == "L1" else data
        rows = [b for b in bank["briefs"] if
                (b.get("level", "L1"), b["id"], b["menu"], b["layout"], b["lang"])
                == (level, goal, menu, layout, lang)]
        if len(rows) != 1:
            parser.error("Expected one brief. Example: --brief L3 MRFSA C distributed js")
        print(rows[0]["text"], end="")
    elif args.check:
        if tables(data, original) != (ROOT / "RESULTS.md").read_text():
            raise ValueError("Calibration tables differ from the archive")
        print("Calibration tables reproduced")
    else:
        print(tables(data, original), end="")
