"""Reconstruct the energy frontier using only published stage bounds and outcomes."""
from itertools import product
import json


ARMS = ('rescan', 'running', 'discover')
POLICIES = ('shared', 'reset')
TASKS = ('gap', 'rise', 'window', 'second')


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def same(a, b, message):
    require(json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True), message)


def groupcheck(rows, policy, budget):
    masks = []
    for s in rows:
        bounds = s[policy]
        masks.append([sum(1 << j for j, stage in enumerate(s['stages'])
                          if stage['ok'] and bounds[j][i] is not None and bounds[j][i] <= budget)
                      for i in (1, 0)])
    hits = [[sum(bool(m[i] & (1 << j)) for m in masks) for i in (0, 1)] for j in range(4)]
    coverage = [[sum(1 << j for j, h in enumerate(hits) if h[i] >= k)
                 for i in (0, 1)] for k in range(1, 7)]
    return dict(masks=masks, hits=hits, coverage=coverage,
                best=[max(m[i].bit_count() for m in masks) for i in (0, 1)],
                total=[sum(m[i].bit_count() for m in masks) for i in (0, 1)])


def recover(data, expected, wins, cutoff_counts):
    sessions = data['sessions']
    remaining = set(product(range(1, 7), ARMS))
    events = {0}
    groups = {a: [] for a in ARMS}
    for s in sessions:
        remaining.remove((s['round'], s['arm']))
        groups[s['arm']].append(s)
        require(tuple(j['task'] for j in s['stages']) == TASKS, 'Task order')
        require(all(type(j['ok']) is bool for j in s['stages']), 'Outcome type')
        for policy in POLICIES:
            require(len(s[policy]) == 4, 'Four changes')
            for floor, ceiling in s[policy]:
                require(type(floor) is int and floor >= 1, 'Lower bound')
                events.add(floor)
                if ceiling is not None:
                    require(type(ceiling) is int and ceiling >= floor, 'Upper bound')
                    events.add(ceiling)
    require(not remaining and len(events) == expected, 'Missing rounds or frontier events')
    same(sorted(events), data['events'], 'Budget breakpoints')
    same(sum(j['ok'] for s in sessions for j in s['stages']), wins, 'Verified stages')
    points = []
    for budget in sorted(events):
        point = dict(budget=budget)
        for policy in POLICIES:
            point[policy] = {a: groupcheck(groups[a], policy, budget) for a in ARMS}
        points.append(point)
    same(points, data['frontier'], 'Frontier across all budgets and thresholds')
    at = next(p['shared'] for p in reversed(points) if p['budget'] <= 600)
    counts = [[[mask.bit_count() for mask in at[a]['coverage'][k-1]]
               for a in ('running', 'discover')] for k in (4, 5)]
    same(counts, [[[x, x] for x in pair] for pair in cutoff_counts], '600 J rankings')
    print(f'{expected} budgets. Running and Discover at 4/6 and 5/6: {cutoff_counts}')
    return points
