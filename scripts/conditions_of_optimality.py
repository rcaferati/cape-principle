"""Independent reconstruction of The Conditions of Optimality from raw 11E records."""

import argparse
from collections import Counter
from fractions import Fraction
from itertools import permutations
import json
from pathlib import Path
from typing import NamedTuple

EVIDENCE = Path(__file__).resolve().parents[1] / "experiments/prediction/11e-design/evidence"
ORIGINAL, DEFAULT, PREVIEW, RECOVERY = ARMS = range(4)
FAMILIES = ("Reprint", "Retouch", "Recut")
DEADLINES = (6, 9, 12)


def check(actual, expected, where):
    if actual != expected:
        raise AssertionError(f"{where}: {actual!r} != {expected!r}")


def read(name):
    return json.loads((EVIDENCE / (name + ".json")).read_bytes())


class Route(NamedTuple):
    costs: tuple
    hint: int
    summary: int
    repair4: int


def routes(album, arm):
    """For each ABC route derive costs, controller estimates and frozen model inputs."""
    for offer in album["offers"]:
        base = offer["base"]  # includes publication and receipt
        resets = [mask.bit_count() for mask in offer["masks"]]
        cap = album["restore"] if arm == RECOVERY else 11
        costs = tuple(base + min(n, cap) for n in resets)
        summary = sorted(costs)[2]
        hint = base + min(offer["hint"], cap)
        # The selected model uses the arithmetic mean in Preview, in quarter ticks.
        repair4 = sum(resets) if arm == PREVIEW else 4 * (hint - base)
        yield Route(costs, hint, summary, repair4)


def choose(menu, order, arm, deadline, free=False):
    """Choose a route identity before seeing the press, breaking ties by display."""
    times = [row.summary if free or arm == PREVIEW else row.hint for row in menu]
    if arm == DEFAULT and times[0] <= deadline:
        return 0
    # All finishes strictly before the deadline tie for first consideration.
    return min(order, key=lambda r: max(times[r], deadline - 1))


def predict(album, menu, order, arm, deadline):
    # DESIGN.md score × 16 for the locked coefficients (3,16,12,2,4,cap).
    def score(route):
        base = album["offers"][route]["base"]
        work = menu[route].repair4
        late = max(0, 4 * (base - deadline) + work)
        return (16 * base + 3 * work + 16 * late + 8 * order.index(route)
                - 48 * (arm == DEFAULT and route == 0))

    return min(order, key=score)


def outcomes(menu, deadline):
    return [sum(1 << p for p, cost in enumerate(row.costs) if cost <= deadline)
            for row in menu]


def counterfactual(row, menu, order, arm, deadline, chosen, original, fee=0, free=False):
    # Reconsider the route after charging the fee. Loss counts all route–press
    # pairs made impossible, even if the controller never selected that route.
    route = choose(menu, order, arm, deadline - fee, free)
    after = outcomes(menu, deadline - fee)
    delivered = after[route].bit_count()
    maximum = max(m.bit_count() for m in after)
    lost = sum((old & ~new).bit_count() for old, new in zip(original, after))
    row.update(actual=delivered, hi=maximum, sure=int(delivered == 4),
               possibleSure=int(maximum == 4), changed=int(route != chosen), lost=lost)


def reconstruct():
    albums, calibration = read("albums"), read("calibration")
    observed, forecast = read("results"), read("predictions")
    check(len(calibration), 3456, "calibration labels")
    for record in (observed, forecast):
        check((len(record["choices"]), len(record["outcomes"])), (6912, 6912), "reserved rows")
    cells = [Counter() for _ in range(36)]
    fees, free = [Counter() for _ in range(3)], [Counter() for _ in ARMS]
    counts = Counter()
    for album in albums:
        split = album["split"]
        menus = [list(routes(album, arm)) for arm in ARMS]
        for deadline in DEADLINES:
            group = 3 * FAMILIES.index(album["family"]) + DEADLINES.index(deadline)
            for order in permutations(range(3)):
                for arm, menu in enumerate(menus):
                    i = counts[split]
                    counts[split] += 1
                    cell = cells[group * 4 + arm]
                    selected = choose(menu, order, arm, deadline)
                    modeled = predict(album, menu, order, arm, deadline)
                    masks = outcomes(menu, deadline)
                    values = [m.bit_count() for m in masks]
                    # Stored choices index the displayed order. Masks index ABC.
                    if split == "fit":
                        check(order.index(selected), calibration[i], f"fit choice {i}")
                        counts["misses"] += modeled != selected
                        cell["carry"] += 2 * values[selected]  # 16 fit vs 32 test albums
                        continue
                    check(order.index(selected), observed["choices"][i], f"choice {i}")
                    check(order.index(modeled), forecast["choices"][i], f"prediction {i}")
                    for record in (observed, forecast):
                        check(masks, record["outcomes"][i], f"route masks {i}")
                    counts["correct"] += modeled == selected
                    cell.update(lo=min(values), hi=max(values), actual=values[selected],
                                forecast=values[modeled], sure=int(values[selected] == 4),
                                predSure=int(values[modeled] == 4), possibleSure=int(4 in values))
                    if arm == PREVIEW:
                        for fee, row in enumerate(fees):
                            counterfactual(row, menu, order, arm, deadline, selected, masks, fee)
                    counterfactual(free[arm], menu, order, arm, deadline, selected, masks, free=True)
    check(counts, Counter(fit=3456, test=6912, misses=610, correct=5629), "decisions")
    for cell in cells:
        cell["clipped"] = sorted((cell["lo"], cell["carry"], cell["hi"]))[1]
    return cells, fees, free


def totals(cells, key):
    return [sum(cell[key] for cell in cells[arm::4]) for arm in ARMS]


def family_leads(cells, field, other=RECOVERY):
    rows = [totals(cells[i:i + 12], field) for i in (0, 12, 24)]
    return [r[PREVIEW] - r[other] for r in rows]


def check_boundaries(cells, score, sure, weights, third):

    # Compare the same choices. A sure decision contributes four press units.
    reprint, retouch, recut = family_leads(cells, score)
    mean_lead = reprint + retouch + recut
    sure_lead = 4 * sum(family_leads(cells, sure))
    score_weight = Fraction(mean_lead, mean_lead - sure_lead)
    # Now use mean delivery only and split the non-reprint share equally.
    family_weight = Fraction(retouch + recut, retouch + recut - 2 * reprint)
    check((score_weight, family_weight), weights, f"{score} crossovers")
    check(Fraction(2 * mean_lead + sure_lead, 3), third, f"{score} at one third")
    check(reprint < 0 and reprint > family_leads(cells, "hi")[0], True, f"{score} reprint gap reversal")


def audit(cells, fees, free):
    check(totals(cells, "hi"), [4974, 4974, 4974, 5274], "pre-reveal maxima")
    check(totals(cells, "actual"), [3545, 2897, 4840, 4517], "delivery")
    check(totals(cells, "sure"), [572, 399, 840, 943], "all presses")
    check(totals(cells, "possibleSure"), [906, 906, 906, 1104], "all-press maxima")
    check(totals(cells, "predSure"), [490, 402, 870, 1024], "predicted all presses")
    check_boundaries(cells, "actual", "sure", (Fraction(323, 735), Fraction(403, 563)), 78)
    check_boundaries(cells, "forecast", "predSure",
                     (Fraction(251, 867), Fraction(172, 265)), -38)
    check(family_leads(cells, "actual", ORIGINAL), [58, 387, 850], "gain by family")
    check(family_leads(cells, "actual"), [-80, 112, 291], "mean margins by family")
    check(family_leads(cells, "sure"), [-55, -33, -15], "all-press margins by family")
    for value, ceiling in (("actual", "hi"), ("sure", "possibleSure")):
        for lead, limit in zip(family_leads(cells, value), family_leads(cells, ceiling)):
            check(lead > limit, True, f"smaller Preview shortfall for {value}")

    # Absolute errors are counts. Divide each arm by 6,912, all arms by 27,648.
    check(sum(c["carry"] > c["hi"] for c in cells), 6, "clipped from above")
    check(sum(c["carry"] < c["lo"] for c in cells), 1, "clipped from below")
    for i, c in enumerate(cells):
        check(c["lo"] <= c["actual"] <= c["hi"], True, f"bounds in cell {i}")
        check(abs(c["clipped"] - c["actual"]) <= abs(c["carry"] - c["actual"]),
              True, f"projection in cell {i}")
    for method, expected, errors in (
        ("forecast", [3198, 2903, 4901, 4650], [597, 68, 83, 165]),
        ("carry", [3660, 3036, 4980, 4456], [239, 289, 210, 275]),
        ("clipped", [3582, 2970, 4866, 4402], [161, 187, 96, 221]),
    ):
        check(totals(cells, method), expected, f"{method} delivery")
        check([sum(abs(c[method] - c["actual"]) for c in cells[arm::4]) for arm in ARMS],
              errors, f"{method} absolute errors")

    check([(c["actual"], c["hi"], c["changed"], c["lost"]) for c in fees],
          [(4840, 4974, 0, 0), (4066, 4212, 95, 2034), (3308, 3402, 147, 3966)],
          "mandatory fees and lost capabilities")
    check(fees[1]["hi"] < totals(cells, "actual")[RECOVERY], True, "one-tick ceiling")
    check([c["actual"] for c in free], [4840, 4792, 4840, 5111], "free summaries")
    check([c["hi"] for c in free], totals(cells, "hi"), "summaries preserve maxima")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="emit integer counts for comparison")
    args = parser.parse_args()
    cells, fees, free = reconstruct()
    audit(cells, fees, free)
    if args.json:
        print(json.dumps(dict(cells=cells, fees=fees, free=free)))
        return
    print("Verified 3,456 calibration and 6,912 reserved choices, 82,944 route–press outcomes.")
    print("Score crossovers: 251/867 forecast, 323/735 observed. Reprints: 172/265 and 403/563.")
    print("Preview gain, margin over Recovery and mean absolute error (36 cells, points)")
    for method in ("forecast", "carry", "clipped", "actual"):
        original, _, preview, recovery = totals(cells, method)
        error = sum(abs(c[method] - c["actual"]) for c in cells)
        print(f"{method:10} {100*(preview-original)/6912:.2f}  "
              f"{100*(preview-recovery)/6912:.2f}  {100*error/27648:.2f}")
    print("Preview at 0, 1 and 2 ticks:", *(c["actual"] for c in fees))
    print("Free summaries in arm order:", *(c["actual"] for c in free))


if __name__ == "__main__":
    main()
