"""Independent E02 audit. Reconstruct the experiment using only its frozen spec."""

import hashlib
import json
import sys
from collections import Counter
from itertools import product
from pathlib import Path


HERE = Path(__file__).resolve().parent
FROZEN = {'FORECAST.md', 'predictions.json', 'protocol.mjs', 'score.mjs',
          'experiment.mjs', 'verify.py'}
MIXES = {'latest': (1, 1, 1, 1), 'mostly': (1, 1, 1, 2), 'varied': (1, 2, 3, 4)}
PRICES = (1, 4, 16, 64)


def equal(actual, expected, path):
    """Require exact JSON types, lengths, fields and values. Report the first difference."""
    if type(actual) is not type(expected):
        raise ValueError(f"{path}: expected {type(expected).__name__}, got {type(actual).__name__}")
    if isinstance(expected, dict):
        if actual.keys() != expected.keys():
            raise ValueError(f"{path}: differing fields {actual.keys() ^ expected.keys()}")
        for key in expected:
            equal(actual[key], expected[key], f"{path}.{key}")
    elif isinstance(expected, list):
        if len(actual) != len(expected):
            raise ValueError(f"{path}: expected {len(expected)} entries, got {len(actual)}")
        for k, (a, b) in enumerate(zip(actual, expected)):
            equal(a, b, f"{path}[{k}]")
    elif actual != expected:
        raise ValueError(f"{path}: expected {expected!r}, got {actual!r}")


def source(n, order):
    size = n + 8
    if order == 'rising':
        return list(range(1, size + 1))
    if order == 'falling':
        return list(range(size, 0, -1))
    return [(5 * i + 2) % size + 1 for i in range(size)]


def snapshot(prefix, initial):
    # An arrival's rank among its contemporaries tells us the depth of the
    # insertion search. Each better arrival contributes one failed comparison,
    # capped at the number of slots. Compute this from the log, without inserting.
    ranks = [1 + sum(old > value for old in prefix[:k])
             for k, value in enumerate(prefix)]
    board = sorted(prefix, reverse=True)[:4]
    scans = [[len(prefix), sum(min(r, pos) for pos in ranks), 0, 0]
             for r in (1, 2, 3, 4)]
    builds = [[*scans[r - 1][:2], 0, r] for r in (1, 4)]
    updates = None
    if not initial:
        before = sorted(prefix[:-1], reverse=True)
        updates = [[0, min(r, ranks[-1]), r,
                    sum(a != b for a, b in zip(board[:r], before[:r]))]
                   for r in (1, 4)]
    return dict(top=board, scan=scans, build=builds,
                update=updates, answers=[board] * 4)


def replay_log(n, order):
    values = source(n, order)
    steps = [snapshot(values[:n + t], t == 0) for t in range(9)]
    return dict(n=n, order=order, values=values, steps=steps)


def controls(logs):
    scores = [[0, 0] for _ in range(3)]
    for log in logs:
        for step in log['steps']:
            expected = step['top']
            for k, reply in enumerate((expected, [], [0, *expected])):
                scores[k][0] += reply[-1:] == expected[-1:]
                scores[k][1] += reply == expected
    return scores


def crossing(costs, baseline):
    wins = [a < b for a, b in zip(costs, baseline)]
    return [next((k for k, win in enumerate(wins) if win), None),
            next((k for k in range(len(wins)) if all(wins[k:])), None)]


def charge(vec, price):
    ledger, comparisons, reads, writes = vec
    return ledger + comparisons + price * reads + writes


def expenses(steps, scheme, price):
    appends = 0 if scheme == 'static' else 8
    totals = [appends] * 3
    for t in range(appends + 1):
        rebuild = (t == 0 or scheme == 'flush' or (scheme == 'periodic' and t % 4 == 0))
        for k, vec in enumerate(steps[t]['build' if rebuild else 'update']):
            totals[k + 1] += charge(vec, price)
    return totals


def lookup_totals(steps, scheme, timing, mix, access, price):
    # Collect the multiset of reads at each snapshot from scratch for each q.
    # Query order cannot affect costs because queries never mutate the summary.
    fixed = expenses(steps, scheme, price)
    ranks = MIXES[mix]
    batches = [0] if scheme == 'static' else range(8)
    positions = {'early': 1, 'late': 8}
    curves = [[], [], []]
    for q in range(33):
        freq = Counter((0 if scheme == 'static' else positions.get(timing, b + 1),
                        ranks[(b + j) % 4])
                       for b in batches for j in range(q))
        full, leader, index = fixed
        for (t, rank), count in freq.items():
            cost = charge(steps[t]['scan'][rank - 1], price)
            full += count * cost
            leader += count * (price if rank == 1 else cost)
            index += count * price * (4 if access == 'block' else 1)
        for series, cost in zip(curves, (full, leader, index)):
            series.append(cost)
    return curves


def records(logs):
    for i, log in enumerate(logs):
        for scheme in ('static', 'steady', 'periodic', 'flush'):
            times = ('even',) if scheme == 'static' else ('even', 'early', 'late')
            for settings in product(times, MIXES, ('slot', 'block'), PRICES):
                full, leader, index = lookup_totals(log['steps'], scheme, *settings)
                yield [i, scheme, *settings, full, leader, index,
                       crossing(leader, full), crossing(index, full)]


def score(logs, curves, checks):
    counts = {f'P{k}': 0 for k in range(1, 13)}
    counts['P1'] = sum(reply != step['top'] for log in logs
                       for step in log['steps'] for reply in step['answers'])
    counts['P2'] = sum(got == want for got, want in
                       zip(checks, [[81, 81], [0, 0], [81, 0]]))
    table = {tuple(row[:6]): row[6:] for row in curves}
    for (i, scheme, timing, mix, access, p), row in table.items():
        full, leader, index, cross_max, cross_idx = row
        initial = logs[i]['steps'][0]
        block = access == 'block'
        fee = p * (4 if block else 1)
        static = scheme == 'static'
        if static and mix == 'latest':
            reconstruct = charge(initial['scan'][0], p)
            for k, (series, lookup) in enumerate(((leader, p), (index, fee))):
                setup = charge(initial['build'][k], p)
                for q, (cost, baseline) in enumerate(zip(series, full)):
                    predicted = q * (reconstruct - lookup) > setup
                    counts['P3'] += predicted != (cost < baseline)
        if not block:
            peer = table[i, scheme, timing, mix, 'block', p]
            for q in range(33):
                extra = 3 * p * q * (1 if static else 8)
                counts['P4'] += (full[q], leader[q], index[q] + extra) != (
                    peer[0][q], peer[1][q], peer[2][q])
            if (not static and p == 16 and index[8] < min(full[8], leader[8])
                    and peer[2][8] > max(full[8], leader[8])):
                counts['P8'] += 1
        if not static and timing == 'even':
            first = [table[i, scheme, when, mix, access, p][4][0]
                     for when in ('early', 'late')]
            counts['P10'] += first[0] != first[1]
        wins = [a < b for a, b in zip(index, full)]
        counts['P11'] += any(win and not all(wins[j:]) for j, win in enumerate(wins))
        if not static:
            # Eight requests, with every phase of the mix used twice.
            frozen_log = 2 * sum(charge(initial['scan'][r - 1], p) for r in MIXES[mix])
            frozen_index = charge(initial['build'][1], p) + 8 * fee
            counts['P12'] += frozen_index < frozen_log and index[1] >= full[1]
    focus = next(i for i, log in enumerate(logs) if (log['n'], log['order']) == (16, 'stride'))
    for key, scheme in [('P5', 'steady'), ('P6', 'flush')]:
        first = table[focus, scheme, 'even', 'latest', 'slot', 16][3][0]
        counts[key] = first if first is not None else -1
    full, leader, index = table[focus, 'periodic', 'even', 'mostly', 'slot', 4][:3]
    counts['P7'] = next((q for q in range(33) if index[q] < min(full[q], leader[q])), -1)
    for i in range(len(logs)):
        fixed = [table[i, s, 'even', 'latest', 'slot', 16][2][0]
                 for s in ('flush', 'steady')]
        counts['P9'] += fixed[0] < fixed[1]
    return counts


def manifest():
    data = (HERE / 'freeze.sha256').read_bytes()
    lines = data.decode('ascii').splitlines()
    equal(len(lines), len(FROZEN), 'freeze.sha256 count')
    names = {}
    for line in lines:
        digest, filename = line.split('  ')
        names[filename] = digest
    equal(sorted(names), sorted(FROZEN), 'freeze.sha256 names')
    for filename, expected in names.items():
        digest = hashlib.sha256((HERE / filename).read_bytes()).hexdigest()
        equal(digest, expected, 'commitment ' + filename)
    return hashlib.sha256(data).hexdigest()


def unique(pairs):
    d = dict(pairs)
    if len(d) != len(pairs):
        raise ValueError("duplicate JSON key")
    return d


def verify(directory):
    seal = manifest()
    text = (directory / 'results.json').read_bytes()
    evidence = json.loads(text, object_pairs_hook=unique)
    equal(evidence['seal'], seal, 'seal')
    logs = [replay_log(n, order)
            for n, order in product((4, 16, 64), ('rising', 'falling', 'stride'))]
    curves = list(records(logs))
    checks = controls(logs)
    observed = score(logs, curves, checks)
    bounds = json.loads((HERE / 'predictions.json').read_bytes(), object_pairs_hook=unique)
    equal(sorted(bounds), sorted(observed), 'forecast IDs')
    passed = {k: lo <= observed[k] <= hi for k, (lo, hi) in bounds.items()}
    expected = dict(seal=seal, logs=logs, curves=curves, controls=checks,
                    observed=observed, passed=passed)
    equal(evidence, expected, 'results')
    wrapper = b'window.E02=' + text.removesuffix(b'\n') + b';\n'
    if (directory / 'evidence.js').read_bytes() != wrapper:
        raise ValueError('evidence.js differs from verified results')
    return dict(logs=len(logs), snapshots=sum(len(log['steps']) for log in logs),
                curves=len(curves), totals=len(curves) * 3 * 33,
                misses=[k for k in passed if not passed[k]], seal=seal)


if __name__ == '__main__':
    if len(sys.argv) > 2:
        sys.exit("usage: python3 -B verify.py [evidence-directory]")
    print(json.dumps(verify(Path(sys.argv[1]) if sys.argv[1:] else HERE)))
