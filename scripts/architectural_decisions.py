"""Retrospective controls for design decisions. No fitting on reserved outcomes."""

from fractions import Fraction
from itertools import permutations, product
import json
from math import ceil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "experiments/prediction"
ORDERS = tuple(permutations(range(3)))
SLACK = (0, 2, 5)


def read(study, name):
    return json.loads((ROOT / study / "evidence" / (name + ".json")).read_bytes())


def check(value, expected, label):
    if value != expected:
        raise AssertionError(f"{label}: {value!r} != {expected!r}")


def leaders(values):
    return tuple(i for i, v in enumerate(values) if v == max(values))


def decision(actual, forecast):
    # Break forecast ties in menu order. Credit any actual maximizer.
    pick = leaders(forecast)[0]
    return pick, pick in leaders(actual), max(actual) - actual[pick]


def assess(lower, upper, margin, protection, cost):
    """Classify a registered interval in points and two independently checked limits."""
    if not lower <= upper or not margin > 0:
        raise ValueError("Expected an ordered interval and a positive margin")
    if not {protection, cost} <= {"pass", "fail", "unknown"}:
        raise ValueError("Expected pass, fail or unknown")
    gain = "above" if lower > margin else "below" if upper < margin else "unresolved"
    limits = (protection, cost)
    compliance = "fail" if "fail" in limits else "unknown" if "unknown" in limits else "pass"
    return gain, compliance, gain == "above" and compliance == "pass"


def check_decision_rule():
    # A point can lie below, at or above the margin. Enumerate every interval
    # on these three points and every completion of missing compliance evidence.
    count = 0
    states = {"pass": (True,), "fail": (False,), "unknown": (True, False)}
    for lo, hi in ((4, 4), (4, 5), (4, 6), (5, 5), (5, 6), (6, 6)):
        for p, c in product(states, repeat=2):
            values = range(lo, hi + 1)
            outcomes = {a and b for a, b in product(states[p], states[c])}
            status = "unknown" if len(outcomes) == 2 else "pass" if True in outcomes else "fail"
            gain = "unresolved" if 5 in values else "above" if 6 in values else "below"
            supported = all(ok and value > 5 for ok, value in product(outcomes, values))
            check(assess(lo, hi, 5, p, c), (gain, status, supported), (lo, hi, p, c))
            count += 1
    check(count, 54, "decision boundaries")
    print("Checked 54 interval, protection and cost cases, including unresolved requirements.")


def menu(site, design, slack):
    def work(pace):
        x = site["goal"][0]
        if site["family"] == 2:
            return ceil(min(x, 24 - x) / pace)
        if site["family"] == 3:
            n = 0
            while pace ** n < x:
                n += 1
            return n
        return sum(ceil(target / pace) for target in site["goal"])

    gear = site["gear"]
    units = [work(g["pace"]) for g in gear]
    budget = min(g["fit"] + g["load"] + u + 1 for g, u in zip(gear, units)) + slack
    features, masks = [], []
    for g, u in zip(gear, units):
        setup = g["fit"] + g["load"] + (0, 0, 1, 2)[design]
        if design == 1:
            setup = ceil(g["fit"] / 2) + ceil(g["load"] / 2)
        ticks = 1 + (ceil(u / 2) if design == 2 else u)
        delay = ceil(g["delay"] / 3) if design == 3 else g["delay"]
        remaining = budget - setup - ticks
        features.append((setup, 4 * ticks, delay, max(0, delay - remaining)))
        masks.append(sum(1 << j for j in range(4) if j * delay <= 3 * remaining))
    return features, masks


def predict(offers, params):
    a, b, c, p = params
    prices = [a*h + k + b*d + c*l + p*i for i, (h, k, d, l) in enumerate(offers)]
    return prices.index(min(prices))


def fit(sites, labels):
    training = []
    loss = 0
    for f, d, t in product(range(2), range(2), SLACK):
        for n in range(1, 25):
            offers, masks = menu(sites[f, n], d, t)
            for order in ORDERS:
                position = labels[len(training)]
                training.append(([offers[j] for j in order], position))
                loss += max(map(int.bit_count, masks)) - masks[order[position]].bit_count()
    check((len(labels), len(training), loss), (1728, 1728, 18), "calibration")
    rules = product(range(1, 8), range(7), (0, 2, 6, 14), (0, 1, 3, 6))
    errors = {r: sum(predict(xs, r) != y for xs, y in training) for r in rules}
    best = min(errors.values())
    minimizers = [k for k, v in errors.items() if v == best]
    check((len(errors), best, minimizers), (784, 156, [(5, 2, 0, 0)]), "11D fit")
    return minimizers[0], loss


def resample(blocks, calibration):
    # Same sites across designs, budgets and orders. Keep the fit fixed.
    seed, advantages = 11042026, []
    for _ in range(2000):
        diff = 0
        for f in (2, 3):
            sample = []
            for _ in range(24):
                seed = (1664525 * seed + 1013904223) % (2**32)
                sample.append(24 * seed // (2**32))
            for d, t in product((2, 3), SLACK):
                rows = blocks[f, d, t]
                actual, fitted = (sum(rows[i][k] for i in sample) for k in (0, 1))
                # One cell has 1/12 the exposure count of calibration.
                diff += abs(calibration - 12*actual) - 12*abs(fitted - actual)
        advantages.append(diff)
    return advantages


def deadline_bound(actuals, forecasts):
    """Score fixed gear across deadlines on the joint holdout, after reveal."""
    residuals = {}
    totals = [0, 0, 0, 0]  # attainable, observed, fitted, best fixed total
    groups = switches = unavoidable = fitted_misses = 0
    for f, d in product((2, 3), repeat=2):
        for j in range(144):
            rows = [actuals[f, d, t][j] for t in SLACK]
            pred = [forecasts[f, d, t][j] for t in SLACK]
            # alpine() checks each row's order, option and masks against sites.
            check(len({r[3] for r in pred}), 1, "11D fixed forecast across deadlines")
            groups += 1
            switches += len({r[3] for r in rows}) > 1
            gear = [tuple(r[k].bit_count() for r in rows) for k in (4, 5, 6)]
            actual = tuple(gear["ABC".index(r[3])][b] for b, r in enumerate(rows))
            fitted = gear["ABC".index(pred[0][3])]
            ceiling = tuple(map(max, zip(*gear)))
            for b, (r, p) in enumerate(zip(rows, pred)):
                for row, score in ((r, actual[b]), (p, fitted[b])):
                    check(row[7:10], [ceiling[b], score, ceiling[b] - score],
                          "11D attainable, delivery and gap")
            if (f, d, j) == (2, 2, 30):
                check((gear, actual), ([(1, 1, 2), (0, 4, 4), (0, 2, 4)], (1, 4, 4)),
                      "11D Bearings site 6 ABC")

            def misses(scores):
                return sum(a != b for a, b in zip(actual, scores))

            unavoidable += min(map(misses, gear))
            fitted_misses += misses(fitted)
            # Lexicographic ties favor higher scores at earlier deadlines.
            witness = max(gear, key=lambda scores: (sum(scores), scores))
            for k, scores in enumerate((ceiling, actual, fitted, witness)):
                totals[k] += sum(scores)
            for t, a, w in zip(SLACK, actual, witness):
                key = (f, d, t)
                residuals[key] = residuals.get(key, 0) + a - w

    check((groups, switches, unavoidable, fitted_misses), (576, 111, 96, 102),
          "11D fixed-choice groups, switches and individual score errors")
    check(totals, [4074, 4062, 3960, 3972], "11D panel totals")
    check(list(residuals.values()), [12, 0, 12, 0, 0, 12, 12, 6, 24, 0, 0, 12],
          "11D fixed-choice shortfalls by condition")
    error = sum(map(abs, residuals.values()))
    check(error, totals[1] - totals[3], "11D aggregate bound attained")
    print("11D hindsight, fixed gear: 96 minimum score errors, 3,972 maximum receipts,",
          f"{100*error/6912:.4f} points minimum condition MAE.")


def alpine():
    study = "11d-transfer"
    sites = {(s["family"], s["site"]): s for s in read(study, "sites")}
    params, calibration = fit(sites, read(study, "calibration"))
    pred, run = (read(study, k) for k in ("predictions", "results"))
    check(pred["fitted"]["params"], list(params), "locked predictor")

    def primary(record):
        return {(r["family"], r["design"], r["slack"]): r["rows"]
                for r in record["conditions"] if r["family"] >= 2 and r["design"] >= 2}

    forecasts, actuals = map(primary, (pred, run))
    errors = [0, 0, 0]
    correct = losses = zero_cells = 0
    blocks, delivery, lost_sites = {}, {}, set()
    for key in product((2, 3), (2, 3), SLACK):
        f, d, t = key
        check((len(actuals[key]), len(forecasts[key])), (144, 144), "cell size")
        blocks[key] = []
        ceiling = 0
        for n in range(1, 25):
            offers, masks = menu(sites[f, n], d, t)
            values = list(map(int.bit_count, masks))
            gaps = [0, 0]
            for j, order in enumerate(ORDERS):
                i = 6*(n-1) + j
                position = predict([offers[r] for r in order], params)
                check(forecasts[key][i][2], position, "11D forecast choice")
                correct += actuals[key][i][2] == position
                ceiling += max(values)
                for k, row in enumerate((actuals[key][i], forecasts[key][i])):
                    option = order[row[2]]
                    check(row[:7], [n, "".join("ABC"[r] for r in order), row[2],
                                    "ABC"[option], *masks], "11D display and weather")
                    gap = max(values) - values[option]
                    gaps[k] += gap
                    if k == 0 and gap:
                        losses += 1
                        lost_sites.add((f, d, t, n))
            blocks[key].append(gaps)
        actual, fitted = map(sum, zip(*blocks[key]))
        zero_cells += actual == 0
        errors[0] += abs(fitted - actual)
        errors[1] += abs(Fraction(calibration, 12) - actual)
        errors[2] += actual
        # The carry estimate subtracts the same constant from both ceilings.
        # It provides a ranking index even where the implied delivery is negative.
        delivery[key] = (ceiling - actual, ceiling - fitted, ceiling - Fraction(calibration, 12), ceiling)

    check((correct, losses, zero_cells, len(lost_sites)), (1584, 12, 10, 2), "both unseen")
    check(errors, [102, 24, 12], "gap errors in units of one weather outcome")
    deadline_bound(actuals, forecasts)
    draws = resample(blocks, calibration)
    check(draws == run["bootstrap"], True, "all 2,000 paired resamples")
    interval = [sorted(draws)[j] for j in (49, 1949)]
    check(interval, [-1656, -288], "paired interval")
    check(100 * errors[1] < 6912 and errors[0] > errors[1], True, "unreachable target and loss")
    check(run["pass"], False, "original transfer verdict")
    print("11D gap MAE in points (fit, carry, zero):", *(f"{100*float(x)/6912:.4f}" for x in errors))
    print("Carry minus fit, paired site interval:", *(f"{100*x/(12*6912):.4f}" for x in interval))

    margins = []
    for f, t in product((2, 3), SLACK):
        actual, *scores = zip(delivery[f, 2, t], delivery[f, 3, t])
        margins.append(actual[0] - actual[1])
        for forecast in scores:
            check(decision(actual, forecast), (leaders(actual)[0], True, 0), "delivery regret")
    check(margins, [204, 192, -42, 276, 270, 6], "Tandem minus Shelter")
    print("11D retrospective only. Six dependent margins per 576 outcomes:", *margins)
    print("Fit, carry and zero gap all select an observed winner in each comparison.")


def gallery():
    # conditions_of_optimality.py independently reconstructs these records, including
    # the calibration cells, pricing and counterfactual controls. Use original terms.
    study = "11e-design"
    p, r = (read(study, k) for k in ("predictions", "results"))
    check(p["outcomes"] == r["outcomes"], True, "11E outcome masks")
    check(len(p["outcomes"]), 6912, "11E decisions")
    fit_cells = p["calibration"]["cells"]
    lower, upper = [0]*36, [0]*36
    # Family → 32 albums → 3 deadlines → 6 orders → 4 designs.
    for i, masks in enumerate(p["outcomes"]):
        cell = (i // (32*72))*12 + (i//24 % 3)*4 + i%4
        values = list(map(int.bit_count, masks))
        lower[cell] += min(values)
        upper[cell] += max(values)
    carry = [2*c["delivery"] for c in fit_cells]
    constrained = [min(h, max(l, b)) for l, h, b in zip(lower, upper, carry, strict=True)]
    actual, fitted = ([c["delivery"] for c in z["stats"]["overall"]] for z in (r, p))
    check(actual, [3545, 2897, 4840, 4517], "11E delivery")
    # Same four structurally eligible designs, no mandatory fees. The frozen
    # selection used predicted gap. This follow-up ranks by mean delivery.
    forecasts = [fitted] + [[sum(cells[i::4]) for i in range(4)] for cells in (carry, constrained)]
    check(forecasts, [[3198, 2903, 4901, 4650], [3660, 3036, 4980, 4456],
                      [3582, 2970, 4866, 4402]], "11E forecast totals")
    for forecast in forecasts:
        check(decision(actual, forecast), (2, True, 0), "11E selection and regret")
    check(max(actual) - actual[0], 1295, "available gain over incumbent")
    check((p["selected"], r["comparison"]["primary"], r["comparison"]["numerical"]),
          (2, True, False), "original 11E verdict")
    print("11E one decision. All three rankings select Preview. Gain over incumbent 1,295/6,912.")
    print("Observed regret of either simple ranking is zero, leaving no room to improve delivery.")


if __name__ == "__main__":
    check_decision_rule()

    # Menu-order ties, co-winners, and positive regret when the first tie loses.
    check(decision([4, 4], [1, 2]), (1, True, 0), "observed tie")
    check(decision([2, 4], [2, 2]), (0, False, 2), "forecast tie")
    alpine()
    gallery()
