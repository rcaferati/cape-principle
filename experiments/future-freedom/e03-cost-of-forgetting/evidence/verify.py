"""Independent E03 audit. Derive the information bounds without grouping traces."""

import hashlib
import json
import sys
from collections import Counter
from itertools import permutations
from math import comb, factorial, perm
from pathlib import Path


HERE = Path(__file__).resolve().parent
FROZEN = {'FORECAST.md', 'predictions.json', 'protocol.mjs', 'score.mjs',
          'experiment.mjs', 'verify.py'}
LENGTHS = range(2, 7)
BUDGETS = range(7)
TASKS = ('arrive', 'withdraw', 'audit')
STORES = ('max', 'log', 'index')


def equal(actual, expected, path):
    """Reject missing or extra data, wrong JSON types and any numerical drift."""
    if type(actual) is not type(expected):
        raise ValueError(f'{path}: expected {type(expected).__name__}, got {type(actual).__name__}')
    if isinstance(expected, dict):
        if actual.keys() != expected.keys():
            raise ValueError(f'{path}: differing fields {actual.keys() ^ expected.keys()}')
        for k in expected:
            equal(actual[k], expected[k], f'{path}.{k}')
    elif isinstance(expected, list):
        if len(actual) != len(expected):
            raise ValueError(f'{path}: expected {len(expected)} entries, got {len(actual)}')
        for j, (a, b) in enumerate(zip(actual, expected)):
            equal(a, b, f'{path}[{j}]')
    elif actual != expected:
        raise ValueError(f'{path}: expected {expected!r}, got {actual!r}')


def unique(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError('duplicate JSON key')
    return obj


def manifest():
    raw = (HERE / 'freeze.sha256').read_bytes()
    entries = [line.split('  ') for line in raw.decode('ascii').splitlines()]
    equal(sorted(name for digest, name in entries), sorted(FROZEN), 'freeze.sha256 names')
    for digest, name in entries:
        equal(hashlib.sha256((HERE / name).read_bytes()).hexdigest(), digest, 'commitment ' + name)
    return hashlib.sha256(raw).hexdigest()


def possibilities(n, m, suffix):
    """Count orders and bound the second maximum from visible information alone."""
    # The public maximum must occupy one hidden position if still unseen.
    hidden = n - len(suffix)
    missing_max = m not in suffix
    slots = hidden - int(missing_max)
    available = [v for v in range(1, m) if v not in suffix]
    # Pick the remaining lower IDs, then permute ALL hidden IDs including m.
    orders = comb(len(available), slots) * factorial(hidden)
    known = max((x for x in suffix if x < m), default=0)
    # Both bounds are attainable. Choose the smallest possible subset or one
    # containing the largest candidate. Hidden order does not affect the rank.
    lo = max(known, available[slots - 1]) if slots else known
    hi = max(known, available[-1]) if slots else known
    return lo, hi, orders


def record(history):
    n = len(history)
    ranked = sorted(history, reverse=True)
    m = ranked[0]
    withdrawal = audit = None
    for depth in range(n + 1):
        lo, hi, count = possibilities(n, m, history[n-depth:])
        if count < 1 or not lo <= ranked[1] <= hi:
            raise ValueError('Source is inconsistent with visible facts')
        if lo == hi and withdrawal is None:
            withdrawal = depth
        if count == 1:
            audit = depth
            break
    if withdrawal is None or audit is None:
        raise ValueError('Complete log failed to identify a required answer')
    # Each arrival writes itself and shifts every smaller previous ID by one.
    writes = n + sum(a < b for j, b in enumerate(history) for a in history[:j])
    screens = [max(history[:k]) for k in range(1, n+1)]
    return [''.join(map(str, seq)) for seq in (history, screens, ranked)] + [writes, withdrawal, audit]


def guess(n, task, rows):
    # Evaluate the prescribed unguarded replies with the public fields only.
    counts = [0, 0, 0]
    for order, display, ranked, *_ in rows:
        m = int(display[-1])
        if task == 'arrive':
            certain, reply, target = True, max(m, 4), max(int(ranked[0]), 4)
        elif task == 'withdraw':
            certain, reply, target = m == n, m - 1, int(ranked[1])
        else:
            certain = False  # swapping two IDs preserves the maximum
            reply = ''.join(map(str, range(1, n))) + str(m)
            target = order
        if certain and reply != target:
            raise ValueError('A determined public response was inconsistent')
        counts[0 if certain else 1 if reply == target else 2] += 1
    return [n, task, *counts]


def distribution(n, task, store, rows):
    """Frequencies by exact minimum depth. None denotes information loss."""
    total = perm(8, n)
    if task == 'arrive':
        return Counter({0: total})
    if store == 'log':
        column = 4 if task == 'withdraw' else 5
        return Counter(row[column] for row in rows)
    if task == 'audit':
        # Every permutation of a given active set shares the sorted index.
        return Counter({None: total})
    # Exactly n! prefixes have m=n, forcing all lower ranks. When m>n,
    # public information admits two runner-ups. The index can read rank 2.
    forced = factorial(n)
    return Counter({0: forced, 1 if store == 'index' else None: total - forced})


def view(n, b, task, store, freq):
    delivered = lost = priced = spent = bulk_delivered = bulk_spent = 0
    for d, count in freq.items():
        if d is None:
            lost += count
            continue
        if d <= b:
            delivered += count
        else:
            priced += count
        spent += count * min(d, b)
        price = n if d and store == 'log' else d
        if price <= b:
            bulk_delivered += count
            bulk_spent += price * count
    return [n, b, task, store, delivered, lost, priced, spent, bulk_delivered, bulk_spent]


def replay():
    rows, views, guesses = [], [], []
    controls = [[0, 0] for _ in range(3)]
    # Start with the two historical controls, keeping the saved row order.
    anchors = {h: record(h) for h in ((5, 2), (5, 3))}
    for n in LENGTHS:
        group = [anchors[h] if h in anchors else record(h) for h in permutations(range(1, 9), n)]
        rows.extend(group)
        for _, screen, *_ in group:
            for k, emitted in enumerate((screen, '', '0' + screen)):
                controls[k][0] += emitted[-1:] == screen[-1:]
                controls[k][1] += emitted == screen
        guesses.extend(guess(n, task, group) for task in TASKS)
        histograms = {(t, s): distribution(n, t, s, group) for t in TASKS for s in STORES}
        views.extend(view(n, b, task, store, freq) for b in BUDGETS
                     for (task, store), freq in histograms.items())
    return rows, views, guesses, controls


def score(rows, views, guesses, controls):
    N = len(rows)
    by_view = {(n, b, t, s): rest for n, b, t, s, *rest in views}
    violations = 0
    for n, b, t, s, delivered, lost, priced, _, bulk, _ in views:
        all_due = t == 'arrive' or (s == 'log' and b >= n)
        violations += (delivered + lost + priced != perm(8, n) or delivered < bulk
                       or (all_due and delivered != perm(8, n)))
    def coverage(n, b, s):
        return sum(by_view[n, b, t, s][0] for t in ('withdraw', 'audit'))

    # A pair crosses the two-read boundary when exactly one history is
    # affordable. Count opposite-class partners once per affordable order.
    expensive = Counter((screen, ranked) for order, screen, ranked, _, dw, _ in rows
                        if len(order) == 6 and dw > 2)
    mid = by_view[6, 3, 'withdraw', 'log']
    return {
        'P1': sum(order in ('52', '53') and screen == '55' and ranked == order and dw == da == 1
                  for order, screen, ranked, _, dw, da in rows),
        'P2': sum(a == b for a, b in zip(controls, [[N, N], [0, 0], [N, 0]])),
        'P3': violations,
        'P4': sum((dw == 0) != (len(order) == int(ranked[0])) or da < len(order) - 1
                  for order, _, ranked, _, dw, da in rows),
        'P5': by_view[6, 0, 'withdraw', 'max'][1],
        'P6': by_view[6, 2, 'withdraw', 'log'][0],
        'P7': by_view[6, 2, 'withdraw', 'log'][3],
        'P8': by_view[6, 5, 'audit', 'log'][0],
        'P9': next(lucky for n, t, _, lucky, _ in guesses if n == 6 and t == 'withdraw'),
        'P10': sum(coverage(n, b, 'log') > coverage(n, b, 'index') for n in LENGTHS for b in BUDGETS),
        'P11': sum(expensive[screen, ranked] for order, screen, ranked, _, dw, _ in rows
                   if len(order) == 6 and dw <= 2),
        'P12': mid[0] - mid[4],
    }


def verify(directory):
    seal = manifest()
    raw = (directory / 'results.json').read_bytes()
    evidence = json.loads(raw, object_pairs_hook=unique)
    equal(evidence['seal'], seal, 'seal')
    rows, views, guesses, controls = replay()
    observed = score(rows, views, guesses, controls)
    ranges = json.loads((HERE / 'predictions.json').read_bytes(), object_pairs_hook=unique)
    equal(sorted(ranges), sorted(observed), 'prediction IDs')
    passed = {k: lo <= observed[k] <= hi for k, (lo, hi) in ranges.items()}
    expected = dict(seal=seal, rows=rows, views=views, guesses=guesses, controls=controls,
                    observed=observed, passed=passed)
    equal(evidence, expected, 'results')
    if (directory / 'evidence.js').read_bytes() != b'window.E03=' + raw.removesuffix(b'\n') + b';\n':
        raise ValueError('evidence.js differs from verified results')
    return dict(histories=len(rows), steps=sum(len(r[0]) for r in rows),
                views=len(views), outcomes=sum(sum(v[4:7]) for v in views),
                misses=[k for k in passed if not passed[k]], seal=seal)


if __name__ == '__main__':
    if len(sys.argv) > 2:
        sys.exit('usage: python3 -B verify.py [evidence-directory]')
    print(json.dumps(verify(Path(sys.argv[1]) if sys.argv[1:] else HERE)))
