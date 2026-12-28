"""Retally E06 decisions and eligibility using stage-level outcomes."""
from pathlib import Path
from itertools import product
import json
import math


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def same(x, y, reason):
    require(json.dumps(x, sort_keys=True) == json.dumps(y, sort_keys=True), reason)


base = Path(__file__).resolve().parent
data = json.loads((base / 'data.json').read_bytes())
ranges = json.loads((base / 'predictions.json').read_bytes())
arms = ['rescan', 'running', 'discover']
tasks = ['base', 'gap', 'rise', 'window', 'second']
remaining = set(product(arms, range(1, 7)))
changes = {a: 0 for a in arms}
retries = second = usable = correct = efficient = 0
for s in data['sessions']:
    arm, jobs = s['arm'], s['jobs']
    remaining.remove((arm, s['round']))
    same([j['task'] for j in jobs], tasks, 'Task sequence')
    for i, job in enumerate(jobs):
        success = job['ok']
        require(type(success) is bool and type(job['meter']) is bool, 'Stage flags')
        attempts = job['attempts']
        supplied = not i and arm != 'discover'
        require(attempts == len(job['hiddenReads']), 'Attempt count')
        require(attempts == 0 if supplied else attempts in (1, 2), 'Retry rule')
        lo, hi = job['boundsJ']
        require(math.isfinite(lo) and lo >= 0 and (hi is None or math.isfinite(hi) and hi >= lo), 'Interval')
        if job['meter']:
            require(lo == hi and lo > 0, 'Qualified window')
        retries += attempts == 2
        if i:
            changes[arm] += success
            second += success and job['task'] == 'second'
        elif not supplied and success:
            correct += 1
            efficient += job['hiddenReads'][-1] <= 1343
    usable += jobs[-1]['meter']
require(not remaining, 'Missing arm or round')


def eligible(arm, n):
    return all(s['jobs'][n]['meter'] and all(j['ok'] for j in s['jobs'][:n+1])
               for s in data['sessions'] if s['arm'] in ('rescan', arm))


require(not eligible('running', 2) and not eligible('discover', 4), 'Paired eligibility')
require(not eligible('discover', 1), 'First payback cannot be settled')
expected = dict(valid=246, silent=0, extra=0, extraEnding=246)
same(data['controls'], expected, 'Reported control totals')
# P2 (supplied program acceptance) is reported, not re-executed.
observed = [len(expected), 2, correct, efficient, *changes.values(), second, retries, usable, None, None, None]
same(observed, data['observed'], 'Scorecard')
passed = [None if n is None else q[0] <= n <= q[1] if isinstance(q, list) else n == q
          for n, q in zip(observed, ranges, strict=True)]
same(passed, data['passed'], 'Forecasts')
same([sum(changes.values()), retries, usable], [46, 27, 17], 'Totals')
print('46 of 72 changes, 27 retries, 17 eligible full windows. Energy payback unresolved.')
