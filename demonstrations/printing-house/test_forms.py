"""Compare every serializable small form with its own intended edition.

The original record contains counts and minima. Here the sealed executor is
replayed against a Python construction indexed by supplied positions.
"""
from itertools import product
import json
import unittest

import verify
from test_identity import replay, snapshot


def forms(q, n, route):
    """Choose the supplied positions first, then their values, including repeats."""
    m = n + 1
    base = list(verify.approved(n))
    for mask in range(1 << m):
        indices = [i for i in range(m) if mask & (1 << i)]
        domains = [(1896, 1897) if i == 0 else range(q) for i in indices]
        for values in product(*domains):
            if route == 'R' and len(values) < m:
                # No positional packet can encode a missing field.
                yield None
                continue
            assignments = [[i, v] for i, v in zip(indices, values)]
            if route == 'R':
                packet = ['R', 1, *values]
            else:
                prefix = ['X', 1, 1] if route == 'X' else ['P', 1]
                packet = prefix + assignments
            final = base.copy()
            for i, v in assignments:
                final[i] = v
            size = len(json.dumps(packet, separators=(',', ':')).encode('utf-8'))
            copied = m if route == 'X' else 0
            detail = dict(wire=packet, values=len(values), bytes=size, copied=copied,
                          writes=len(values) + copied, retained=m - len(values),
                          restated=sum(v == base[i] for i, v in assignments), final=final)
            yield detail


def check_form(case, expected, actual):
    n, press, packet = case
    source = snapshot(n, verify.approved(n), 1)
    result = dict(code='accepted', book=snapshot(n, expected['final'], 2), detail=expected)
    verify.equal(actual, [source, source, result], f"{n} plates, press {press}, {packet}")


def minima(cases, results):
    by_edition = {}
    for (n, press, packet), (_, _, result) in zip(cases, results):
        key = n, press, packet[0], tuple(result['book']['fields'])
        by_edition[key] = min(by_edition.get(key, n + 1), result['detail']['values'])
    return by_edition


class SmallForms(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        record, _ = verify.audit()
        cls.cases, cls.expected = [], []
        omitted = 0
        for q, n, route, total, accepted, _, _ in record['exhaustive']:
            press = {2: 'AB', 8: 'CD'}[q][int(route == 'P')]
            skipped = sent = 0
            for detail in forms(q, n, route):
                if detail is None:
                    skipped += 1
                    continue
                cls.cases.append((n, press, detail['wire']))
                cls.expected.append(detail)
                sent += 1
            verify.equal([sent + skipped, sent], [total, accepted], f"q={q}, n={n}, {route}")
            omitted += skipped
        verify.equal([len(cls.cases), omitted], [6344, 1378], "serialized and incomplete")
        cls.results = replay(cls.cases)

    def test_every_packet_delivers_its_own_edition_with_exact_work(self):
        for case, detail, actual in zip(self.cases, self.expected, self.results):
            check_form(case, detail, actual)

    def test_swapping_two_copy_borders_preserves_all_minima_but_changes_deliveries(self):
        altered = []
        caught = 0
        for case, detail, actual in zip(self.cases, self.expected, self.results):
            before, after, result = actual
            fields = result['book']['fields']
            if case[2][0] == 'X' and (2 in fields or 3 in fields):
                swapped = [{2: 3, 3: 2}.get(v, v) for v in fields]
                # Keep both reported copies of the output consistent.
                actual = [before, after, dict(result,
                          book=dict(result['book'], fields=swapped),
                          detail=dict(result['detail'], final=swapped))]
                with self.assertRaisesRegex(ValueError, r'\.book\.fields\['):
                    check_form(case, detail, actual)
                caught += 1
            altered.append(actual)
        baseline = minima(self.cases, self.results)
        self.assertEqual(len(baseline), 3588)
        self.assertEqual(minima(self.cases, altered), baseline)
        self.assertEqual(caught, 1260)


if __name__ == '__main__':
    unittest.main()
