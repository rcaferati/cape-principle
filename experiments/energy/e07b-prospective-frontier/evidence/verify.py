"""Reconstruct the published comparison from stage-level price bounds."""
from pathlib import Path
import json

from frontier import ARMS, recover, same

HERE = Path(__file__).resolve().parent
data = json.loads((HERE / 'data.json').read_bytes())


def decisions(replay, sessions):
    """Evaluate forced, refuted and still-open predictions over the recovered masks."""
    def at(budget, q, arm, policy='shared'):
        rows = replay['frontier']
        point = next(r for r in reversed(rows) if r['budget'] <= budget)
        return point[policy][arm]['coverage'][q-1]

    def above(first, second):
        outcomes = {a.bit_count() > b.bit_count() for a in first for b in second}
        return int(outcomes.pop()) if len(outcomes) == 1 else None

    def exactly(pair, target):
        low, high = pair
        if low == high == target:
            return 1
        if (low & ~target) or (high & target) != target:
            return 0
        return None

    def combine(*values):
        if 0 in values:
            return 0
        return None if None in values else 1

    five = above(at(600, 5, 'discover'), at(600, 5, 'running'))
    four = above(at(600, 4, 'running'), at(600, 4, 'discover'))
    shared = next(r['shared'] for r in reversed(replay['frontier']) if r['budget'] <= 600)
    a, b = (shared[arm]['total'] for arm in ('running', 'discover'))
    distances = {abs(x-y) <= 2 for x in range(a[0], a[1]+1) for y in range(b[0], b[1]+1)}
    return [
        combine(five, four), five, four,
        combine(*(exactly(at(600, 6, arm), 1) for arm in ARMS)),
        combine(*(above(at(800, 6, 'running'), at(800, 6, other)) for other in ('discover', 'rescan'))),
        combine(exactly(at(1200, 6, 'running'), 5), exactly(at(1200, 6, 'discover'), 3)),
        combine(*(above(at(700, 6, arm, 'reset'), at(700, 6, arm)) for arm in ARMS)),
        int(distances.pop()) if len(distances) == 1 else None,
        int(all(s['baseOK'] for s in sessions if s['arm'] == 'discover')),
        int(not any(j['ok'] for s in sessions for j in s['stages'] if j['task'] == 'second')),
    ]



points = recover(data, 91, 44, [[2, 1], [2, 1]])
forecast = json.loads((HERE / 'predictions.json').read_bytes())
same([p['id'] for p in forecast], ['P'+str(i+1) for i in range(10)], 'Forecasts')
values = decisions({'frontier':points}, data['sessions'])
same(values, data['observed'], 'Prospective observations')
passed = [None if x is None else x == target['expected']
          for x, target in zip(values, forecast, strict=True)]
same(passed, data['passed'], 'Forecast verdicts')
same([i+1 for i,p in enumerate(passed) if p is None], [4, 5, 7, 8], 'Open comparisons')
print('Primary reversal missed. P4, P5, P7 and P8 remain open.')
