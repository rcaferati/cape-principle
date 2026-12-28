"""Run the Python event loop, derive the expected traces, and compare with Node."""
import asyncio
import itertools
import json
import subprocess
import sys
from pathlib import Path


async def append(ids, load, publish):
    row = []
    for done in asyncio.as_completed([load(i) for i in ids]):
        row.append(await done)
        publish(row)


async def slots(ids, load, publish):
    row = [None] * len(ids)

    async def place(index, pending):
        row[index] = await pending
        publish([card for card in row if card is not None])

    await asyncio.gather(*(place(index, load(i)) for index, i in enumerate(ids)))


async def fixed(ids, load, publish):
    cards = await asyncio.gather(*(load(i) for i in ids))
    publish(sorted(cards))


async def ordered(ids, load, publish):
    cards = await asyncio.gather(*(load(i) for i in ids))
    publish(cards)


async def replay(method, request, completion):
    loop = asyncio.get_running_loop()
    gates, writes = {}, []

    def load(i):
        gates[i] = loop.create_future()
        return gates[i]

    def publish(row):
        writes.append(''.join(row))

    task = asyncio.create_task(method(request, load, publish))
    await asyncio.sleep(0)  # Let the consumer register its reads.
    if len(gates) != len(request) or sorted(request) != sorted(completion):
        raise ValueError('All distinct requested IDs must be pending before the first completion')
    for i in completion:
        gates[i].set_result(i)
        await asyncio.sleep(0)  # Yield one turn, without a clock-based delay.
    await task
    return writes


def expected(method, request, completion):
    # Closed-form predictions for every visible write, independent of either runtime.
    prefixes = [completion[:k] for k in range(1, len(request) + 1)]
    if method == 'append':
        return prefixes
    if method == 'slots':
        return [''.join(i for i in request if i in prefix) for prefix in prefixes]
    if method == 'fixed':
        return [''.join(sorted(request))]
    if method == 'ordered':
        return [request]
    raise ValueError(method)


async def main(ids):
    js = Path(__file__).with_name('demo.js')
    node = json.loads(subprocess.check_output(['node', js, ids, '--json']))
    orders = [''.join(p) for p in itertools.permutations(ids)]
    rows = []
    results = []
    for method in (append, slots, fixed, ordered):
        name = method.__name__
        finals, traces, guaranteed, atomic = set(), set(), 0, 0
        for request in orders:
            outputs = set()
            for completion in orders:
                writes = await replay(method, request, completion)
                if writes != expected(name, request, completion):
                    raise AssertionError((name, request, completion, writes))
                rows.append(dict(method=name, request=request, completion=completion, writes=writes))
                outputs.add(tuple(writes))
            finals.add(len({trace[-1] for trace in outputs}))
            traces.add(len(outputs))
            guaranteed += all(trace[-1] == request for trace in outputs)
            atomic += outputs == {(request,)}
        if len(finals) != 1 or len(traces) != 1:
            raise AssertionError('Counts varied across requests')
        results.append((name, finals.pop(), traces.pop(), guaranteed, atomic))
    if node != rows:
        for pair in itertools.zip_longest(node, rows):
            if pair[0] != pair[1]:
                raise AssertionError(('JavaScript and Python differ', pair))
    print(f'{len(rows)} cases per runtime. Every write matched in JavaScript, Python and the formula.')
    print(f'{len(orders)} requests x {len(orders)} completion orders x 4 interfaces')
    print('           Finals   Traces    Guaranteed orders   Guaranteed single publishes')
    for name, f, t, g, a in results:
        print(f'{name:8} {f:8} {t:8} {g:20} {a:30}')


if __name__ == '__main__':
    values = sys.argv[1:] or ['ABC']
    if len(values) != 1 or values[0] not in ('AB', 'ABC', 'ABCD'):
        raise SystemExit('Use python3 demo.py [AB|ABC|ABCD]')
    asyncio.run(main(values[0]))
