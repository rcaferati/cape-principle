"""Exact finite examples for CAPE revision 2. Run with python3 -B scripts/formalism.py."""

import unittest
from fractions import Fraction
from itertools import combinations, product


def average(values):
    values = tuple(values)
    return Fraction(sum(values), len(values))


class FormalismRevision(unittest.TestCase):
    def test_forecast_population(self):
        # Same observation and publish command, different earlier preparations.
        for weights in ((1, 1), (99, 1)):
            policies = ("draft A", "draft B")
            targets = {draft for draft, w in zip(policies, weights) if w > 0}
            self.assertEqual(len(targets), 2)
            for known in policies:
                self.assertEqual({t for t in targets if t == known}, {known})

    def test_restricted_attribution(self):
        # Each program includes its unreachable entries. Only Play can reveal the bit.
        programs = (("Collect", (0, 1)), ("Play", (0, 0)), ("Play", (1, 1)))

        def reward(program, bit):
            first, guesses = program
            return 1 if first == "Collect" else Fraction(4, 5) * (guesses[bit] == bit)

        def score(program):
            return average(reward(program, bit) for bit in (0, 1))

        plays = [p for p in programs if p[0] == "Play"]
        actual = plays[0]
        delivered = score(actual)
        optimum = max(map(score, programs))
        feasible_play = max(map(score, plays))
        local = [max(reward(p, bit) for p in plays) for bit in (0, 1)]
        relaxed_play = average(local)
        relaxed_root = max(score(programs[0]), relaxed_play)
        losses = (relaxed_root - relaxed_play,
                  average(local[b] - reward(actual, b) for b in (0, 1)))
        self.assertEqual((relaxed_play, feasible_play), (Fraction(4, 5), Fraction(2, 5)))
        self.assertEqual(losses, (Fraction(1, 5), Fraction(2, 5)))
        self.assertEqual((optimum - feasible_play, feasible_play - delivered), (Fraction(3, 5), 0))
        self.assertEqual(sum(losses), optimum - delivered)
        self.assertEqual(score(("Play", (0, 1))), relaxed_play)  # If the selector fits.

    def test_joint_selector_and_relaxed_excess(self):
        # Each row records the two successes of one program on the revealed goals.
        constants = ((1, 0), (0, 1))
        for rows in (constants, constants + ((1, 1),)):
            for weights in ((1, 1), (2, 1), (1, 0), (0, 1)):
                def mean(row):
                    return Fraction(sum(w * s for w, s in zip(weights, row)), sum(weights))

                best = tuple(map(max, zip(*rows)))
                optimum = max(map(mean, rows))
                relaxed = mean(best)
                delivered = mean(constants[0])
                summed_loss = mean([v - s for v, s in zip(best, constants[0])])
                selector = any(all(w == 0 or s == v for w, s, v in zip(weights, row, best))
                               for row in rows)
                self.assertLessEqual(optimum, relaxed)
                self.assertEqual(optimum == relaxed, selector)
                self.assertEqual(summed_loss, (optimum - delivered) + (relaxed - optimum))
                if rows == constants and weights == (1, 1):
                    self.assertEqual((optimum - delivered, relaxed - optimum), (0, Fraction(1, 2)))

    def test_deferred_requests_and_fallback(self):
        # A response is (cost, delivers). Test every admitted branch, even at zero weight.
        x, y, refuse = (1, True), (2, True), (0, False)

        def menus(requests, policies):
            result = set()
            for policy in policies:
                if all(policy[g][0] <= 1 for g in requests):
                    served = [g for g in requests if policy[g][1]]
                    for size in range(len(served) + 1):
                        result.update(combinations(served, size))
            return result

        both = ("x", "y")
        required = {"x": x, "y": y}
        fallback = {"x": x, "y": refuse}
        self.assertEqual(menus(("x",), [required]), {(), ("x",)})
        self.assertEqual(menus(both, [required]), set())
        self.assertEqual(menus(both, [required, fallback]), {(), ("x",)})
        # In a second model both deliveries cost one, but only constant choices fit.
        other = {"x": refuse, "y": (1, True)}
        self.assertEqual(menus(both, [fallback, other]), {(), ("x",), ("y",)})

    def test_allowance_reversal(self):
        def trials(minimum, work):
            return [(cap, cap >= minimum, work if cap >= minimum else 0) for cap in (1, 2, 3)]

        reference, comparison = trials(3, 1), trials(2, 2)
        for runs in (reference, comparison):
            self.assertTrue(all(work <= cap for cap, _, work in runs))
            self.assertEqual([ok for _, ok, _ in runs], sorted(ok for _, ok, _ in runs))
        first = [next((cap, work) for cap, ok, work in runs if ok)
                 for runs in (reference, comparison)]
        self.assertEqual(tuple(new - old for old, new in zip(*first)), (-1, 1))

    def test_loss_interval_and_eight_covers(self):
        for saving, increase in product(range(1, 5), range(-3, 6)):
            old, new = saving + 3, 3 + increase
            lost = [b for b in range(10) if old <= b < new]
            self.assertEqual(len(lost), max(0, increase - saving))

        distances = [sum(bits) for bits in product((0, 1), repeat=3)]
        unsaved = [36 + 3 * d + 2 for d in distances]
        saved = [37 + min(3 * d, 1 + 3 * (3 - d)) + 2 for d in distances]
        self.assertEqual((max(unsaved), max(saved)), (47, 43))
        self.assertEqual([sum(c <= 43 for c in costs) for costs in (unsaved, saved)], [4, 8])
        self.assertEqual([b for b in range(48) if max(saved) <= b < max(unsaved)], [43, 44, 45, 46])

    def test_t6_bounded_estimates(self):
        # Enumerate all permitted true costs, independently of the predicted band.
        for estimates in product(range(4), repeat=3):
            for error in (0, 1, 2):
                costs = list(product(*(range(max(0, e - error), e + error + 1) for e in estimates)))
                for budget in range(5):
                    counts = [sum(c <= budget for c in row) for row in costs]
                    low = sum(e <= budget - error for e in estimates)
                    high = sum(e <= budget + error for e in estimates)
                    self.assertEqual((min(counts), max(counts)), (low, high))
                    self.assertEqual(high - low, sum(budget - error < e <= budget + error
                                                     for e in estimates))

    def test_interaction_depends_on_zero(self):
        for shift, expected in ((0, Fraction(-1, 2)), (2, Fraction(1, 2))):
            base, agent, interface, joint = (s + shift for s in (1, 2, 2, Fraction(7, 2)))
            self.assertEqual(joint - agent - interface + base, Fraction(1, 2))
            self.assertEqual(joint * base - agent * interface, expected)

    def test_named_reads_and_aggregate_queries(self):
        # On the all-pass input, any skipped coordinate can hide a different answer.
        inputs = list(product((0, 1), repeat=5))
        for size in range(6):
            for reads in combinations(range(5), size):
                possible = [row for row in inputs if all(row[i] for i in reads)]
                answers = {(all(row[:3]), row[3:]) for row in possible}
                self.assertEqual(len(answers) == 1, size == 5)
        # An unrestricted Boolean query can replace the first three named reads.
        for row in inputs:
            answers = (int(sum(row[:3]) == 3), row[3], row[4])
            self.assertEqual((bool(answers[0]), answers[1:]), (all(row[:3]), row[3:]))

    def test_cost_of_restricting_requests(self):
        costs = {"x": 1, "y": 2}

        def promises(exclusion_cost):
            return {menu for size in (1, 2) for menu in combinations(costs, size)
                    if (exclusion_cost if size < 2 else 0) + max(costs[g] for g in menu) <= 1}

        self.assertEqual(promises(0), {("x",)})
        self.assertEqual(promises(1), set())

    def test_free_information_without_constant_checked_rule(self):
        weights = (Fraction(3, 4), Fraction(1, 4))
        unchecked = ((0, 0), (1, 1))
        checked = ((0, 1), (1, 0))  # Copy or invert the signal.

        def score(rule):
            return sum(w * (rule[x] == x) for x, w in enumerate(weights))

        self.assertTrue(set(unchecked).isdisjoint(checked))
        self.assertEqual([set(column) for column in zip(*checked)], [{0, 1}, {0, 1}])
        best_fixed = max(unchecked, key=score)
        gains = [max(rule[x] == x for rule in checked) - (best_fixed[x] == x) for x in (0, 1)]
        self.assertEqual(gains, [0, 1])
        gain = max(map(score, checked)) - score(best_fixed)
        self.assertEqual(gain, sum(w * d for w, d in zip(weights, gains)))
        self.assertEqual(gain, Fraction(1, 4))

    def test_first_crossing_does_not_translate_the_curve(self):
        # Rates are successes out of ten at successive integer budgets.
        def first(rates, target):
            return next(b for b, rate in enumerate(rates, 1) if rate >= target)

        for reference, alternative, attained in (((8, 10, 10), (0, 9, 10), 9),
                                                 ((8, 10, 10, 10), (0, 8, 9, 10), 8)):
            for rates in (reference, alternative):
                self.assertEqual(tuple(sorted(rates)), rates)
            old, new = first(reference, 8), first(alternative, 8)
            self.assertEqual(new - old, 1)
            self.assertEqual((reference[old - 1], alternative[new - 1]), (8, attained))
            self.assertNotEqual(reference[:-1], alternative[1:])


if __name__ == "__main__":
    unittest.main()
