"""Reconstruct the 11E controller and evaluate five forecasts with the fit held fixed."""

import json
from collections import Counter
from fractions import Fraction
from hashlib import sha256
from itertools import permutations, product
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "experiments/prediction/11e-design/evidence"
FAMILIES = ("reprint", "retouch", "recut")
TICKS = (6, 9, 12)
ARMS = ("Original", "Default", "Preview", "Recovery")
ORDERS = tuple(permutations(range(3)))


def read(name):
    return json.loads((ROOT / (name + ".json")).read_bytes())


def album_inputs(family, name):
    """Derive all costs and observations. Neither chooser uses portrait identities."""
    prefix = ("CAPE-11E-gallery/v1/" + name + "/").encode()

    def draw(key, modulus):
        word = sha256(prefix + key.encode()).digest()[:4]
        return int.from_bytes(word, "big") % modulus

    start = 3 + draw("start", 4)
    routes = []
    for r, extra in enumerate((0, 1 + draw("transfer", 2), 3 + draw("rebind", 2))):
        def pick(field, n):
            return draw(f"{r}/{field}", n)

        hint = int(r == 0) + pick("past", (7, 6, 4)[r])
        if family == "reprint":
            center = hint + pick("shift", 3) - 1
        elif family == "retouch":
            center = pick("fresh", 10 - 2 * r)
        elif r == 0:
            hint, center = pick("rush", 3), 8 + pick("tear", 4)
        else:
            center = pick("safe", 4 - r)
        resets = [min(11, max(0, center + d + pick(f"noise/{p}", 3) - 1))
                  for p, d in enumerate((-2, -1, 1, 2))]
        routes.append((start + extra, hint, resets))
    return 3 + draw("archive", 3), routes


def decisions(routes, restore, deadline, arm):
    cap = restore if arm == "Recovery" else 11
    estimates, penalties, masks = [], [], []
    for r, (base, hint, resets) in enumerate(routes):
        summary = sorted(resets)[2] if arm == "Preview" else min(hint, cap)
        estimates.append(base + summary)
        # Fixed prediction rule, in sixteenths of a tick, before display position.
        work = sum(resets) if arm == "Preview" else 4 * min(hint, cap)
        late = max(0, 4 * base + work - 4 * deadline)
        credit = 48 if arm == "Default" and r == 0 else 0
        penalties.append(16 * base + 3 * work + 16 * late - credit)
        masks.append(sum(1 << p for p, n in enumerate(resets) if base + min(n, cap) <= deadline))

    for order in ORDERS:
        # Both choices precede the press draw. Ties go to the first displayed route.
        if arm == "Default" and estimates[0] <= deadline:
            chosen = 0
        else:
            chosen = next((r for r in order if estimates[r] < deadline), None)
            if chosen is None:
                chosen = min(order, key=estimates.__getitem__)
        prediction = min(range(3), key=lambda i: penalties[order[i]] + 8 * i)
        yield order.index(chosen), prediction, masks


def panel(split, size):
    cells = {key: Counter() for key in product(FAMILIES, TICKS, ARMS)}
    pairs = {f: [] for f in FAMILIES}
    if split != "audit":
        albums = {a["id"]: a for a in read("albums") if a["split"] == split}
        actual = read("calibration") if split == "fit" else read("results")["choices"]
    if split == "test":
        predicted, observed = read("predictions"), read("results")
        assert predicted["model"]["selected"] == dict(repair=3, late=16, credit=12,
                                                       primacy=2, proof=4, cap=True)
        assert len(predicted["choices"]) == len(predicted["outcomes"]) == 6912
        assert predicted["outcomes"] == observed["outcomes"]

    matches = 0
    for f, i in product(FAMILIES, range(1, size + 1)):
        name = f"{split}-{f}-{i:02d}"
        restore, routes = album_inputs(f, name)
        if split != "audit":
            album = albums.pop(name)
            assert album["restore"] == restore and album["family"].lower() == f
            assert routes == [(o["base"], o["hint"], [m.bit_count() for m in o["masks"]])
                              for o in album["offers"]]
        wins = losses = 0
        for deadline in TICKS:
            selected = {}
            for a, arm in enumerate(ARMS):
                cell = cells[f, deadline, arm]
                selected[arm] = []
                for k, (pos, pred, masks) in enumerate(decisions(routes, restore, deadline, arm)):
                    if split != "audit":
                        # Stored records interleave arms after each ordering.
                        idx = ((FAMILIES.index(f) * size + i - 1) * 3 + TICKS.index(deadline)) * 24
                        idx += 4 * k + a
                        assert actual[idx] == pos
                        if split == "test":
                            assert predicted["choices"][idx] == pred
                            assert observed["outcomes"][idx] == masks
                    matches += pos == pred
                    selected[arm].append(masks[ORDERS[k][pos]])
                    values = [m.bit_count() for m in masks]
                    s, p = values[ORDERS[k][pos]], values[ORDERS[k][pred]]
                    cell.update(actual=s, fitted=p, low=min(values), high=max(values),
                                sure=4 * (s == 4), fitted_sure=4 * (p == 4))
            for p, r in zip(selected["Preview"], selected["Recovery"]):
                wins += (p & ~r).bit_count()
                losses += (r & ~p).bit_count()
        pairs[f].append((wins, losses))
    if split != "audit":
        assert not albums and len(actual) == 3 * size * 72
    assert matches == {"fit": 2846, "test": 5629, "audit": 178226}[split]
    return {key: {m: Fraction(v, size * 24) for m, v in cell.items()}
            for key, cell in cells.items()}, pairs


def forecasts(fit, rows):
    for key, x in rows.items():
        origin = fit[key]
        b = origin["actual"]
        lo, hi = x["low"], x["high"]
        width = origin["high"] - origin["low"]
        assert width > 0  # Every calibration cell here has a nondegenerate interval.
        share = (b - origin["low"]) / width
        x["carry"] = b
        x["carry_sure"] = origin["sure"]
        x["constrained"] = min(hi, max(lo, b))
        x["shortfall"] = max(lo, hi - (origin["high"] - b))
        x["share"] = lo + share * (hi - lo)
        assert all(lo <= x[m] <= hi for m in ("actual", "fitted", "constrained", "shortfall", "share"))
        assert abs(x["actual"] - x["constrained"]) <= abs(x["actual"] - b)


def without_recut(pairs):
    """Replay the paired album resampling stream, omitting Recut only from the score."""
    state, margins = 11005, []
    for _ in range(2000):
        delta = 0
        for family in FAMILIES:
            for _ in range(32):
                state = (1664525 * state + 1013904223) % (2 ** 32)
                gain, loss = pairs[family][state >> 27]
                if family != "recut":
                    delta += gain - loss
        margins.append(delta)
    margins.sort()
    assert (margins[49], margins[1949]) == (-90, 163)  # denominator 4,608


def summarize(rows, pairs, size):
    original = size == 32
    totals = {m: [sum(rows[f, d, a][m] for f in FAMILIES for d in TICKS) / 9
                  for a in ARMS] for m in next(iter(rows.values()))}
    decisions_per_arm = size * 54
    observed = [v * decisions_per_arm * 4 for v in totals["actual"]]
    certain = [v * decisions_per_arm for v in totals["sure"]]
    assert observed == ([3545, 2897, 4840, 4517] if original else [110525, 92833, 153963, 146692])
    assert certain == ([572, 399, 840, 943] if original else [18139, 13687, 27215, 31458])
    by_family = [tuple(map(sum, zip(*pairs[f]))) for f in FAMILIES]
    assert by_family == ([(36, 116), (204, 92), (346, 55)] if original
                         else [(1418, 4134), (7333, 4518), (9818, 2646)])
    assert sum(w - l for w, l in by_family) == observed[2] - observed[3]
    assert sum(w - l for w, l in by_family[:2]) == (32 if original else 99)
    wins, losses = map(sum, zip(*by_family))
    ties = decisions_per_arm * 4 - wins - losses
    assert (wins, losses, ties) == ((586, 263, 6063) if original else (18569, 11298, 191317))
    if original:
        without_recut(pairs)

    # Gain, margin and mean absolute cell error in thousandths of a percentage point.
    # Count correct local rankings separately from the one whole-panel choice.
    checks, errors = [], {}
    for m in ("actual", "carry", "constrained", "fitted", "shortfall", "share"):
        rates = totals[m]
        assert rates[2] > max(rates[0], rates[1], rates[3])
        metrics = (rates[2] - rates[0], rates[2] - rates[3],
                   sum(abs(x[m] - x["actual"]) for x in rows.values()) / 36)
        if m == "actual":
            observed_metrics = metrics
        else:
            errors[m] = tuple(abs(x - y) for x, y in zip(metrics, observed_metrics))
        hits = ties = 0
        for f, d in product(FAMILIES, TICKS):
            estimates = [rows[f, d, a][m] for a in ARMS]
            truth = [rows[f, d, a]["actual"] for a in ARMS]
            ties += estimates.count(max(estimates)) > 1
            hits += truth[estimates.index(max(estimates))] == max(truth)
        assert ties == int(original and m == "fitted")
        checks.append((*[round(100000 * x) for x in metrics], hits))
        print(m, " ".join(f"{float(100*x):.3f}" for x in metrics), f"{hits}/9")
    if original:
        assert checks == [(18736, 4673, 0, 9), (19097, 7581, 3664, 7), (18576, 6713, 2405, 8),
                          (24638, 3631, 3302, 7), (18924, 6539, 2514, 7), (17987, 5373, 2096, 7)]
    else:
        assert checks == [(19639, 3287, 0, 9), (19097, 7581, 3518, 8), (17855, 5891, 2796, 9),
                          (26509, 2880, 2837, 7), (18530, 5774, 2117, 9), (17276, 4739, 2124, 9)]

    closest = [min(errors, key=lambda m: errors[m][i]) for i in range(3)]
    assert closest == (["constrained", "share", "share"] if original else ["carry", "fitted", "shortfall"])

    # Dominance over Original and Default at both endpoints holds throughout the mix.
    for criterion in ("actual", "sure"):
        old, default, preview, recovery = totals[criterion]
        assert min(preview, recovery) > max(old, default)
    lead = totals["actual"][2] - totals["actual"][3]
    deficit = totals["sure"][3] - totals["sure"][2]
    tie = lead / (lead + deficit)
    assert tie == (Fraction(323, 735) if original else Fraction(7271, 24243))
    third = (2 * lead - deficit) / 3
    assert third == (Fraction(13, 1152) if original else -Fraction(15, 4096))
    for m, expected in (("carry", Fraction(131, 187)),
                        ("fitted", Fraction(251, 867) if original else Fraction(245, 1059))):
        mean, all_four = totals[m], totals[m + "_sure"]
        assert min(mean[2:]) > max(mean[:2]) and min(all_four[2:]) > max(all_four[:2])
        margin = mean[2] - mean[3]
        assert margin > 0 and all_four[3] > all_four[2]
        assert margin / (margin + all_four[3] - all_four[2]) == expected
    print(f"Preview and Recovery tie at {tie}. One-third margin {float(100*third):+.3f} points.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O so all checks are enabled.")
    fit, _ = panel("fit", 16)
    for split, size in (("test", 32), ("audit", 1024)):
        rows, pairs = panel(split, size)
        forecasts(fit, rows)
        print(3 * size, "albums. Gain, margin, mean absolute error (points), local matches")
        summarize(rows, pairs, size)
