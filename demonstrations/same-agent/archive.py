"""Reconstruct selected archived contrasts offline from the pinned response exports.

No new predictions. No import from the three studies or the 08A simulation.
"""
import argparse
import hashlib
import itertools
import json
import math
import random
import statistics
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[2]
ARCHIVE = HERE / 'archive.json'
PORTABLE_HASH = 'a9770269c00c671dde4477ede03e4ce92645f030d9b65f0a54e7e56611110efb'
PINS = {
    '10D': ('10d-realization-gap', 'freeze.sha256',
            'bbaaee64e0400c05251fcc0e3868e9e7a767a5cd44985bf1695ebdd624db8ea4',
            'f0deea3996e27010480ec0ddf7f8e7887a6203ac43d95d09edc94bb9f5ebe683'),
    '12D': ('12d-competence-window', 'main.sha256',
            'aeeb22b353dec4d4c785e83f4dd4fea10bc792dd27bf10a8aca2d410bad3c027',
            '9eff441ff564fef1139a15c0a66aa2b4019edbba54c4e0be0ce0ec43871763e7'),
    '13E.2': ('13e-architecture/worker', 'run.sha256',
              '28d7b6742effc4fc50460b7a6f210fbdca0384de9e50551e4424e3e448913ace',
              '17f161405d249273c1696ae0f2ec705c971641c5a38d3c6405f672f065b186e0'),
}


def require(test, reason):
    if not test:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def close(a, b):
    require(abs(a - b) < 0.000001, f'Calculated {a}, archived {b}')


def bound(path, manifest):
    rows = [row for row in manifest.splitlines() if row.endswith('  ' + path.name)]
    data = path.read_bytes()
    require(rows == [digest(data) + '  ' + path.name], str(path))
    return json.loads(data)


def luna(data, path, manifest):
    """Pair attempts inside each target before forming population estimates."""
    modes = ['swap', 'move', 'both']
    weights = dict(either=6603, swapOnly=2477, moveOnly=17950, mixed=11680, out=1610)
    draws = [40, 20, 70, 60, 10]
    groups = {k: [] for k in weights}
    for case in bound(path / 'plan.json', manifest)['cases']:
        groups[case['group']].append(case['target'])
    require(list(map(len, groups.values())) == draws, 'Luna draw')
    trial = {}
    for row in data['records']:
        key = row['target'], row['mode'], row['rep']
        require(key not in trial and row['model'] == 'gpt-6-luna', 'Luna request')
        ok = False
        if row['status'] == 'completed' and not row['refused'] and row['text'].strip() != 'IMPOSSIBLE':
            order = list('ABCDEFGH')
            ops = json.loads(row['text'])
            for op, i, j in ops:
                require(op.lower() in row['menu'] and 1 <= i <= 8 and 1 <= j <= 8 and i != j, 'Luna operation')
                if op == 'SWAP':
                    order[i-1], order[j-1] = order[j-1], order[i-1]
                elif op == 'MOVE':
                    order.insert(j-1, order.pop(i-1))
                else:
                    raise ValueError('Unknown action')
            ok = len(ops) <= 4 and ''.join(order) == row['target']
        require(ok == (row['outcome'] == 'pass'), 'Luna score')
        trial[key] = int(ok), row['reasoningTokens']
    require(len(trial) == 1200 and len(set(itertools.chain(*groups.values()))) == 200, 'Luna denominator')

    def average(t, mode, field=0):
        return (trial[t, mode, 1][field] + trial[t, mode, 2][field]) / 2

    def mean(f, names=weights):
        return sum(weights[g] * statistics.mean(f(t) for t in groups[g]) for g in names) / sum(weights[g] for g in names)

    menus = []
    for m, allowed in zip(modes, (['either', 'swapOnly'], ['either', 'moveOnly'], list(weights)[:-1])):
        reach = sum(weights[g] for g in allowed)
        delivery = 100 * mean(lambda t: average(t, m))
        close(100 * reach / 40320, data['summary']['metrics'][m]['V'])
        close(delivery, data['summary']['metrics'][m]['S'])
        menus.append(dict(mode=m, reachable=reach, rate=delivery,
                          passed=sum(r[0] for k, r in trial.items() if k[1] == m)))

    def effect(t):
        return 100 * (average(t, 'both') - average(t, 'move'))

    def interval_for(names):
        total = sum(weights[g] for g in names)
        half = 1.96 * math.sqrt(sum((weights[g] / total)**2 * statistics.variance(effect(t) for t in groups[g])
                                    / len(groups[g]) for g in names))
        d = mean(effect, names)
        return [d - half, d + half]

    d = mean(effect)
    interval = interval_for(weights)
    for actual, orig in zip(interval, data['summary']['metrics']['interval']):
        close(actual, orig)
    values = [d, 100 * mean(lambda t: average(t, 'both'), ['mixed']), mean(effect, ['either', 'moveOnly']),
              mean(lambda t: average(t, 'both', 1) - average(t, 'move', 1)), menus[1]['rate'] - menus[0]['rate']]
    tests = [d >= 5 and interval[0] > 0, values[1] >= 10, values[2] > -5, values[3] > 0, values[4] > 0]
    checks = []
    for item, val, passed in zip(data['summary']['predictions'], values, tests):
        close(item['value'], val)
        require((item['verdict'] == 'held') == passed, 'Luna forecast')
        checks.append(dict(id=item['id'], claim=item['claim'], value=val, held=passed, unit=item['unit']))
    mixed = [sum(trial[t, 'both', rep][0] for t in groups['mixed'] for rep in [1, 2]), 2*len(groups['mixed'])]
    return dict(menus=menus, delta=d, ci=interval, checks=checks, mixed=mixed,
                oldCI=interval_for(['either', 'moveOnly']))


def bootstrap(columns, strata):
    """Menu-level paired bootstrap. Pack integer responses for a single pass.

    Every column lies in [-2,3]. Offset by two, then sum 384 draws.
    The largest possible sum is 1920, so no carry across 12-bit lanes.
    """
    packed = [sum((v + 2) << (12 * i) for i, v in enumerate(row)) for row in zip(*columns)]
    per_draw = []
    seed = 0x12d2026
    for _ in range(10000):
        total = 0
        for ids in strata:
            for _ in ids:
                seed = (1664525 * seed + 1013904223) % (1 << 32)
                total += packed[ids[(seed * len(ids)) >> 32]]
        per_draw.append(total)
    for i in range(len(columns)):
        lane = sorted((v >> (12 * i)) & 4095 for v in per_draw)
        yield [lane[j] - 2 * len(packed) for j in (249, 9749)]


def competence(data, path, manifest):
    tasks = data['tasks']
    n = len(tasks)
    require(n == 384 and len(data['rows']) == 4608, '12D denominator')
    strata = {k: [] for k in itertools.product((6, 8), 'ABCD')}
    right = {}
    for i, task in enumerate(tasks):
        union = [set(task['hits'][0] + row) for row in task['hits'][1:]]
        answer, = [letter for letter, hits in zip('ABCD', union) if hits == set(range(1, task['n'] + 1))]
        strata[task['n'], answer].append(i)
        right[task['id']] = answer
    require(all(len(g) == 48 for g in strata.values()), '12D strata')
    choices = {}
    for row in data['rows']:
        key = row['agent'], row['cap'], row['id'], row['view']
        ok = right[row['id']] == row['answer']
        require(key not in choices and ok == row['pass'], '12D decision')
        choices[key] = int(ok)
    observations = []
    columns = []
    for agent in ['qwen', 'smol']:
        for cap, original in zip([0, 128, 512], data['summary'][agent]):
            x, y = [[choices[agent, cap, t['id'], view] for t in tasks] for view in ('mixed', 'aligned')]
            delta = [b-a for a, b in zip(x, y)]
            both = [a+b for a, b in zip(x, y)]
            if cap == 0:
                base, unassisted = delta, both
            count = dict(agent=agent, cap=cap, mixed=sum(x), aligned=sum(y), wins=delta.count(1),
                         losses=delta.count(-1), pairs=n)
            require(all(original[k] == v for k, v in count.items() if k != 'agent'), '12D pairing')
            observations.append(count)
            columns.append((count, original, 'delta', 'ci', delta, n))
            if cap == 512:
                columns.extend([(count, original, 'workGain', 'workCI', [a-b for a,b in zip(both, unassisted)], 2*n),
                                (count, original, 'above', 'aboveCI', [2*a-1 for a in both], 4*n),
                                (count, original, 'interaction', 'interactionCI', [a-b for a,b in zip(delta, base)], n)])
    draws = bootstrap([c[4] for c in columns], strata.values())
    for (record, orig, metric, label, nums, denom), band in zip(columns, draws):
        record[metric] = round(100 * sum(nums) / denom, 6)
        record[label] = [round(100 * x / denom, 6) for x in band]
        require(record[metric] == orig[metric] and record[label] == orig[label], '12D interval')
    tests = bound(path / 'predictions.json', manifest)['tests']
    checks = []
    for p, verdict in zip(tests, data['predictions']):
        item, = [r for r in observations if r['agent'] == p['agent'] and r['cap'] == p['cap']]
        value = item[p['metric']]
        ci = item[dict(delta='ci', workGain='workCI', above='aboveCI', interaction='interactionCI')[p['metric']]]
        held = value >= p['min'] and ci[0] > 0
        require(verdict['id'] == p['id'] and verdict['held'] == held, '12D verdict')
        checks.append(dict(id=p['id'], claim=p['claim'], held=held, value=value, ci=ci, unit='pp'))
    return dict(observations=observations, checks=checks)


WORKER_WORDS = {'singles': ('L', 'M', 'R'), 'joined': ('L', 'LMR', 'M', 'R', 'RML')}
REPLIES_HASH = 'cf68104727cf3e3be3b27ac8b85e1aa5c56422efd51f1dbd82c40a89868c18fa'


def canonical(obj):
    # JSON comparison distinguishes booleans from integer work and state fields.
    return json.dumps(obj, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()


def worker_tools(menu, build):
    words = WORKER_WORDS[menu]
    tools = {key: [word, 'once'] for key, word in zip('ABCDE', words)}
    require(build['tools'] == tools and sorted(json.loads(build['raw'])) == list(tools.values()),
            '13E.2 command bindings')
    # Each menu contains all adjacent swaps. These generate all 24 permutations.
    require({'L', 'M', 'R'} <= set(words) and build['reach'] == 24 and build['bypass'] is False
            and build['error'] is None and build['setup'] == sum(3 + len(s) for s in words),
            '13E.2 protection or setup')
    return tools


def worker_routes(menu):
    """Map every sequence to its successive position permutations and peak work."""
    operations = dict(zip('ABCDE', WORKER_WORDS[menu]))
    catalog = {}
    for length in (1, 2, 3):
        for seq in itertools.product(operations, repeat=length):
            swaps = ''.join(operations[k] for k in seq)
            states = ['0123']
            for swap in swaps:
                i = 'LMR'.index(swap)
                prev = states[-1]
                states.append(prev[:i] + prev[i+1] + prev[i] + prev[i+2:])
            # Reliable commands resume once, so neither fault repeats a swap.
            # Both add one dispatch to the clean work of swaps, calls and readback.
            catalog[''.join(seq)] = (states, len(swaps) + length + 2)
    return catalog


def worker_decision(job, row, catalog):
    """Check the shortest witness, then reconstruct the actual submitted route."""
    start, target, limit = job['start'], job['target'], job['limit']
    desired = ''.join(str(start.index(c)) for c in target)
    best = min(((peak, len(keys), keys) for keys, (states, peak) in catalog.items()
                if states[-1] == desired and peak <= limit), default=None)
    require(row['id'] == job['id'] and row['best'] == (best and best[2]), '13E.2 feasible route')
    route = row['reply'].strip(' \r\n\t')
    traces = []
    if route in catalog:
        indices, peak = catalog[route]
        history = [''.join(start[int(i)] for i in order) for order in indices]
        for fault, work in [('clean', peak - 1), ('lost', peak), ('cut', peak)]:
            traces.append(dict(fault=fault, states=history, work=work, preview=False,
                               ok=work <= limit and history[-1] == target))
        status = 'over budget' if peak > limit else 'delivered' if history[-1] == target else 'wrong order'
    else:
        status = 'hold' if route == 'HOLD' else 'invalid reply'
    require(canonical(row['traces']) == canonical(traces), '13E.2 disturbance traces')
    require(row['status'] == status, '13E.2 delivery status')
    return best is not None, int(status == 'delivered')


def worker(data, path, manifest):
    """Bind each primary answer to a sealed request and replay its three faults."""
    jobs = data['jobs']
    require(len(jobs) == 40 and len(data['blocks']) == 12, '13E.2 denominator')
    queue = bound(path / 'queue.json', manifest)
    replies = (path / 'workers.ndjson').read_bytes()
    require(digest(replies) == REPLIES_HASH, '13E.2 reply archive')
    receipts = [json.loads(line) for line in replies.splitlines()]
    require(len(queue) == len(receipts) == 2400, '13E.2 collection size')
    prompt = (path.parent / 'worker.txt').read_bytes()
    require(digest(prompt) + '  ../worker.txt' in manifest.splitlines(), '13E.2 instructions')
    catalogs = {menu: worker_routes(menu) for menu in WORKER_WORDS}
    cells = {k: [0, 0, 0] for k in ['shared', 'new', 'neither']}
    byblock, wins, losses = [], 0, 0
    for number, block in enumerate(data['blocks']):
        difference = 0
        tools = {m: worker_tools(m, block[m]) for m in WORKER_WORDS}
        require(all(len(block[m]['rows']) == 40 for m in tools), '13E.2 row count')
        for i, job in enumerate(jobs):
            valid, scores = [], []
            seed = int(digest(f"13E/qwen/v1/worker/{number}/{job['id']}".encode())[:7], 16)
            for position, menu in enumerate(tools):
                row = block[menu]['rows'][i]
                # The two primary menus come first in each five-menu seed block.
                slot = (number * 5 + position) * 40 + i
                receipt = receipts[slot]
                packet = canonical(dict(start=job['start'], target=job['target'], limit=job['limit'],
                                        tools=tools[menu]))
                stamp = digest(prompt + packet + b'\n')
                identity = dict(block=number, job=job['id'], menu=menu, packet=stamp)
                require(queue[slot] == receipt['job'] == identity and receipt['seal'] == PINS['13E.2'][2]
                        and receipt['slot'] == slot and receipt['seed'] == seed
                        and row['packet'] == stamp and row['reply'] == receipt['reply'], '13E.2 request or reply')
                possible, score = worker_decision(job, row, catalogs[menu])
                valid.append(possible)
                scores.append(score)
            group = {(True, True): 'shared', (False, True): 'new', (False, False): 'neither'}[tuple(valid)]
            cells[group][0] += 1
            cells[group][1] += scores[0]
            cells[group][2] += scores[1]
            d = scores[1] - scores[0]
            difference += d
            wins += d > 0
            losses += d < 0
        byblock.append(difference)
    generator = random.Random(130005)
    sims = sorted(sum(generator.choice(byblock) for _ in range(12)) for _ in range(10000))
    interval = [100 * sims[k] / 480 for k in [249, 9749]]
    delta = 100 * sum(byblock) / 480
    held = delta >= 5 and interval[0] > 0
    primary = data['contrasts'][0]
    require(primary['blockDeltas'] == byblock and primary['intervalPP'] == interval and
            primary['wins'] == wins and primary['losses'] == losses and primary['clearsProtection']
            and primary['clearsBoth'] == held, '13E.2 contrast')
    close(primary['deltaPP'], delta)
    gate = dict(id='Primary', claim='Joined gains at least 5 points with a positive lower endpoint, full reach and preserved protections.',
                value=delta, unit='pp', ci=interval, held=held)
    return dict(cells=cells, delta=delta, ci=interval, wins=wins, losses=losses, checks=[gate])


def collect():
    output = {}
    for code, fn in [('10D', luna), ('12D', competence), ('13E.2', worker)]:
        dirname, manifest, seal, target = PINS[code]
        path = SOURCE / dirname
        spec = (path / manifest).read_bytes()
        results = (path / 'results.json').read_bytes()
        require(digest(spec) == seal and digest(results) == target, 'Changed source for ' + code)
        data = json.loads(results)
        require(code == '13E.2' or data['seal'] == seal, 'Study link')
        report = fn(data, path, spec.decode())
        report['source'] = dict(directory=dirname, manifest=manifest, seal=seal, results=target)
        output[code] = report
    # Normalize the last decimal places for portable text across Python versions.
    output = json.loads(json.dumps(output), parse_float=lambda x: round(float(x), 8))
    return (json.dumps(output, sort_keys=True, separators=(',', ':'), allow_nan=False) + '\n').encode()


if __name__ == '__main__':
    flags = argparse.ArgumentParser()
    mode = flags.add_mutually_exclusive_group(required=True)
    mode.add_argument('--build', action='store_true')
    mode.add_argument('--check', action='store_true')
    args = flags.parse_args()
    original = any((SOURCE / row[0]).exists() for row in PINS.values())
    if original or args.build:
        report = collect()
        require(digest(report) == PORTABLE_HASH, 'Unexpected archive reconstruction')
        if args.build:
            ARCHIVE.write_bytes(report)
        require(report == ARCHIVE.read_bytes(), 'Archived report differs from source reconstruction')
        print('Audited the 10D, 12D and 13E.2 contrasts against their archived records.')
    else:
        print('No original studies present. Checking the portable extract only.')
    require(digest(ARCHIVE.read_bytes()) == PORTABLE_HASH, 'Portable archive changed')
