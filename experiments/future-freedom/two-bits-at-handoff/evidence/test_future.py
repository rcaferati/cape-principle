"""Post-run checks of the claims in README.md and RESULTS.md, with no file writes."""

import hashlib
import json
import unittest
from collections import Counter, defaultdict
from copy import deepcopy
from fractions import Fraction
from itertools import combinations, product
from math import comb, factorial
from pathlib import Path

import verify


HERE = Path(__file__).resolve().parent
REPORT = json.loads((HERE / 'results.json').read_bytes())
N = 20160


class FutureFreedom(unittest.TestCase):
    def test_only_prediction_amended(self):
        frozen = (HERE / 'replay.mjs').read_bytes()
        corrected = (HERE / 'replay-v2.mjs').read_bytes()
        self.assertNotEqual(frozen, corrected)
        self.assertEqual(frozen.replace(b'[20160, 11760, 11760]', b'[18960, 11760, 11760]'),
                         corrected)
        manifest = (HERE / 'freeze.sha256').read_bytes()
        self.assertEqual(hashlib.sha256(manifest).hexdigest(),
                         'b60fae041ca4a0699b88ecdbb99600b1d76beae8d7f4abc6b4df8eefbc234f1d')
        for line in manifest.decode().splitlines():
            digest, file = line.split()
            self.assertEqual(hashlib.sha256((HERE / file).read_bytes()).hexdigest(), digest)

    def test_exhaust_one_bit_encoders(self):
        # Order of the five visible IDs distinguishes the audit, but has
        # no effect on the set of possible first IDs or on the runner-up.
        triples = Counter()
        totals = Counter()
        for visible in combinations(range(1, 9), 5):
            remaining = sorted(set(range(1, 9)) - set(visible))
            by_max = defaultdict(list)
            for x in remaining:
                by_max[max(*visible, x)].append(x)
            for missing in by_max.values():
                answers = [sorted((*visible, x))[-2] for x in missing]
                size = len(answers)
                weight = factorial(5)
                triples[size, len(set(answers))] += weight

                def score(code):
                    replies = [{a for a, tag in zip(answers, code) if tag == t}
                               for t in code]
                    return (sum(len(r) == 1 for r in replies),
                            sum(code.count(t) == 1 for t in code))

                scores = [score(bits) for bits in product(range(2), repeat=size)]
                best = tuple(map(max, zip(*scores)))
                largest = score([x == max(missing) for x in missing])
                smallest = score([x == min(missing) for x in missing])
                self.assertEqual(largest, best)
                for i, name in enumerate(('withdraw', 'both')):
                    totals['largest', name] += weight * largest[i]
                    totals['smallest', name] += weight * smallest[i]
        self.assertEqual(triples[3, 3], 600)
        self.assertEqual(triples[3, 2], 1200)
        self.assertEqual(triples[3, 1], 2400)
        row = next(x for x in REPORT['frontier'] if x['reads'] == 5 and x['bits'] == 1)
        self.assertEqual((totals['largest', 'withdraw'], totals['largest', 'both']),
                         (row['withdraw'], row['both']))
        self.assertEqual((totals['smallest', 'withdraw'], totals['smallest', 'both']),
                         (16560, 11760))
        self.assertEqual(N - row['withdraw'], 600 * 2)

    def test_f09_from_geometry(self):
        # Each bit in a mask is a cut immediately after that screen.
        rows = Counter()
        for mask in range(128):
            cuts = [0] + [i + 1 for i in range(7) if mask & (1 << i)] + [8]
            widths = [1140 * (j - i) - 140 for i, j in zip(cuts, cuts[1:])]
            g = len(widths)
            fits_top = 98706 + 134 + widths[0] <= 100000
            below = sum(widths) + 134 * (g - 1)
            self.assertLessEqual(below, 9400)
            native = below - widths[0] - 134 <= widths[0] if fits_top else True
            rows[g, 'native'] += int(native)
            rows[g, 'reserve'] += 1
        expected = [dict(groups=g, sequences=comb(7, g - 1), native=rows[g, 'native'],
                         reserve=rows[g, 'reserve'], completeCost=32 + 20*g)
                    for g in range(1, 9)]
        self.assertEqual(expected, REPORT['f09'])
        self.assertEqual(sum(r['reserve'] - r['native'] for r in expected
                             if r['completeCost'] <= 132), 42)

    def test_no_history_leak_in_promise(self):
        source = json.loads(verify.E03.read_bytes())
        counts = Counter()
        for order, display, ranks, writes, w, a in source['rows']:
            if len(order) != 6:
                continue
            counts['index_writes'] += writes
            counts['forced'] += int(display[-1] == '6')
            counts['both'] += int(w <= 5 and a <= 5)
            counts['leader', ranks[0]] += int(a <= 5)
        self.assertEqual(counts['index_writes'], 272160)
        self.assertEqual(counts['forced'], 720)
        self.assertEqual([counts['leader', str(i)] for i in [6, 7, 8]], [720, 720, 2520])
        log = REPORT['frontier'][75]
        self.assertEqual(log['promised'], counts['forced'])
        mean = Fraction(log['withdraw'] + log['audit'], 2 * N)
        full = Fraction(counts['both'], N)
        gap = Fraction(1, 2) - mean
        self.assertEqual(gap / (gap + full), Fraction(1, 4))

    def test_cover_cost(self):
        # End on 000. The saved opposite is 111. Hamming weight prices a return.
        for save, threshold, choices in [(False, 47, 4), (True, 43, 8)]:
            prep = 7 * 3 + 8 + 7 + int(save)
            totals = []
            for cover in product(range(2), repeat=3):
                k = sum(cover)
                move = min(3*k, 1 + 3*(3-k)) if save else 3*k
                totals.append(prep + move + 2)
            self.assertEqual(max(totals), threshold)
            self.assertEqual(sum(t <= 43 for t in totals), choices)

    def test_corruptions(self):
        for key, value in [('withdraw', N), ('both', True), ('promised', 0)]:
            bad = deepcopy(REPORT)
            bad['frontier'][76][key] = value
            with self.assertRaises(ValueError):
                verify.verify(bad)
        bad = deepcopy(REPORT)
        bad['cells'][5]['sizes']['3'] -= 1
        with self.assertRaises(ValueError):
            verify.verify(bad)


if __name__ == '__main__':
    unittest.main()
