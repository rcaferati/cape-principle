"""Read-only checks for the three empirical protocols. No trial is launched."""

from collections import Counter
from fractions import Fraction
from itertools import combinations_with_replacement, product
import json
from math import comb
from pathlib import Path
import subprocess
import sys

SCRIPTS = Path(__file__).resolve().parent
AGENTS = SCRIPTS.parent / "experiments/agents"


def check(actual, expected, label):
    if actual != expected:
        raise AssertionError(f"{label}: {actual!r} != {expected!r}")


def bounds():
    # Exhaust a small grid including signed effects exactly at either threshold.
    points = [Fraction(i, 4) for i in range(-4, 5)]
    checks = 0
    for d, lo, hi in product(points[5:], points, points):
        if lo > hi:
            continue
        classifications = {abs(v) >= d for v in points if lo <= v <= hi}
        check(lo >= d or hi <= -d, all(classifications), "definitely large")
        check(hi >= d or lo <= -d, any(classifications), "possibly large")
        checks += 1
    check(checks, 180, "effect intervals")
    # An aggregate effect of zero can hide two large effects.
    check((abs(sum((-1, 1))), sum(map(abs, (-1, 1)))), (0, 2), "aggregation order")

    scores = points[4:]
    for values in product(scores, repeat=3):
        best = max(values)
        for base, method in product(range(3), repeat=2):
            regret = best - values[base]
            gain = values[method] - values[base]
            check(gain, regret - (best - values[method]), "regret identity")
            check(gain <= min(regret, int(base != method)), True, "decision bounds")
    intervals = list(combinations_with_replacement(scores, 2))
    # Enclose regret for both possible selections, including ties and singleton intervals.
    for (a, b), (c, d) in product(intervals, repeat=2):
        lower, upper = max(0, c - b), max(b, d) - a
        for x, y in product((a, b), (c, d)):
            check(lower <= max(x, y) - x <= upper, True, "regret interval")
    # A positive interaction need not be an improvement over either control.
    control, guide = (4, 3), (1, 2)
    effects = [g - c for c, g in zip(control, guide)]
    check((effects, effects[1] - effects[0]), ([-3, -1], 2), "interaction")
    print("Checked 180 interval classifications and 1,125 selection pairs and 225 interval pairs, including ties.")


def observations(study):
    return json.loads((AGENTS / study / "evidence/observations.json").read_bytes())


def paired_signs(pairs):
    """Discordant counts and conditional two-sided probability under fair signs."""
    signs = Counter(int(b) - int(a) for a, b in pairs)
    wins, losses = signs[1], signs[-1]
    n = wins + losses
    tail = sum(comb(n, i) for i in range(min(wins, losses) + 1))
    return wins, losses, min(Fraction(1), Fraction(2 * tail, 2 ** n))


def check_replication(later):
    """Each target retains both prompts at four ceilings, including failures."""
    check(len(later), 178, "10F replication denominator")
    labels = {"pass", "wrong", "false-abstain", "invalid", "cutoff", "over-budget", "unverified"}
    for number, row in enumerate(later, 1):
        check(len(row), 8, f"10F attempts for target {number}")
        check(all(v in labels for v in row), True, f"10F outcome codes for target {number}")
    check([column.count("unverified") for column in zip(*later)],
          [0, 0, 1, 1, 0, 0, 0, 0], "10F unverified attempts by condition")
    check(paired_signs((r[2] == "pass", r[3] == "pass") for r in later)[:2],
          (30, 26), "10F at 2,048")
    check(paired_signs((r[3] == "pass", r[7] == "pass") for r in later)[:2],
          (31, 27), "10F raising the confirmed cap")


def additional_controls():
    # The displacement rule and the audit of paired signs were chosen after reveal.
    path = AGENTS / "10e-1-recognition/recognition/data.js"
    orders = json.loads(path.read_text().removeprefix("window.CapeReplay=").strip().rstrip(";"))["orders"]
    check(len({r["target"] for r in orders}), 400, "10E orders")
    correct = Counter()
    for r in orders:
        target = r["target"]
        check(sorted(target), list("ABCDEFGH"), "card permutation")
        displacement = sum(abs(i - ord(letter)) for i, letter in enumerate(target, ord("A")))
        depth = len(r["optimal"])
        if (displacement <= 26) == (depth <= 4):
            correct[depth] += 1
    check(correct, {4: 153, 5: 156}, "10E fixed recognition rule")
    check(sum(r["recognize"] in ("hit", "correct-no") for r in orders), 253, "10E decisions")
    feasible = [r for r in orders if len(r["optimal"]) == 4]
    check(len(feasible), 200, "planning cases")
    wins, losses, p = paired_signs((r["baseline"]["outcome"] == "pass",
                                    r["confirmed"]["outcome"] == "pass") for r in feasible)
    check((wins, losses, round(float(p), 3)), (21, 38, .036), "10E planning")
    check_replication(observations("10f-replication"))
    print("10E recognition 253 vs retrospective 309 of 400. Paired gains/losses",
          f"10E.2 {wins}/{losses}, 10F same cap 30/26, higher confirmed cap 31/27.")

    panel = observations("12d-competence-window")
    rows = {(i, model, view, cap): flag for i, model, view, cap, flag in panel["rows"]}
    check((len(rows), len(panel["tests"])), (4608, 8), "12D panel")
    for model, expected in (("qwen", (116, 55, True)), ("smol", (76, 50, False))):
        wins, losses, p = paired_signs((rows[i, model, "mixed", 512], rows[i, model, "aligned", 512])
                                       for i in range(1, 385))
        check((wins, losses, p < Fraction(1, 160)), expected, "12D paired signs")
        print(f"12D {model} at 512: {wins} gains, {losses} losses, conditional p={float(p):.7f}.")


if __name__ == "__main__":
    bounds()
    additional_controls()
    sys.stdout.flush()
    for stem in ("environmental_effects", "architectural_decisions", "guide_efficacy"):
        subprocess.run([sys.executable, "-B", str(SCRIPTS / (stem + ".py"))], check=True)
