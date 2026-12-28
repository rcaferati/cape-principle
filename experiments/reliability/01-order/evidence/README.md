# CAPE 01 · One request, six timelines

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/reliability/01-order` from the repository root. This uses the recorded inputs and checks the result offline.

**Which differences should the caller have to care about?**

Imagine three cards with distinct IDs. The person asking for the row chooses `B C A`. The data arrives in the order `C A B`. Every card is correct. Is the operation correct?

It depends on the objective. If we only need all three cards, either order works. If the user specified a ranking, order matters. If the user also asked to publish once, every intermediate write matters.

Open [the interactive example](index.html) locally and switch the objective. The same JavaScript runs once for all 144 cases. Changing the objective changes which differences count. No network, Figma, or third-party package is needed.

## The interface determines where order is handled

In [JavaScript](demo.js), this implementation makes each completion a visible side effect.

```js
const row = []
await Promise.all(ids.map(async id => {
  const card = await load(id)
  row.push(card)
  publish(row)
}))
```

For our example the user sees `C → CA → CAB`. Waiting for the callbacks to finish cannot undo what they published.

Move publication to the single point where all values have been collected in request order.

```js
const cards = await Promise.all(ids.map(load))
publish(cards)
```

The user sees `BCA` once. The [Python equivalent](demo.py) has the same behavior.

```python
cards = await asyncio.gather(*(load(i) for i in ids))
publish(cards)
```

Both [JavaScript Promise.all](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all) and [Python asyncio.gather](https://docs.python.org/3.14/library/asyncio-task.html#asyncio.gather) preserve input order in the collected results. Neither controls the order of side effects performed inside the individual reads. Here, each read returns one value and only the publishing code can change the visible row.

## A small mathematical model

Let **i** be a requested ordering of **n** distinct cards and **s** a completion order. All reads start before the first completion. Each succeeds exactly once. The scheduler may deliver them in any of the **n!** orders. The event loop processes each specified sequence deterministically in this example.

Let **W(i, s)** be the sequence of published snapshots and **π** the part of that sequence relevant to the objective. For membership, keep only the set of IDs in the last snapshot. For ordering, keep the last snapshot in order. For single publication, keep the entire sequence.

For one fixed request, count how many distinguishable results can come from timing alone.

```text
K(i, π) = |{ π(W(i, s)) for all completion orders s }|
U(i, π) = log₂ K(i, π)
```

**K** is a count. **U** is its logarithm in bits, with no assumption about which schedules are likely. They describe one source of complexity exposed to the caller. They do not measure execution time, memory, intelligence, or how hard a program is to understand.

Predictability by itself is easy. A function that always sorts alphabetically produces one result for every schedule and ignores almost every requested ordering. We also count **G**, the number of requests guaranteed to meet the objective under every schedule.

```text
G(π) = |{ i such that π(W(i, s)) = π([i]) for every s }|
```

Here `[i]` means one publication of the complete requested row. For the ordering and single-publication objectives there are **n!** distinct desired results. For membership alone all orders express the same goal.

## Proof for any n ≥ 2

| Interface | Distinct final orders per request | Distinct write histories per request | Requests guaranteed the right final order | Requests guaranteed one correct publication |
| --- | ---: | ---: | ---: | ---: |
| Append on arrival | n! | n! | 0 | 0 |
| Place by index and republish | 1 | n! | n! | 0 |
| Always sort alphabetically | 1 | 1 | 1 | 1 |
| Collect in request order, then publish | 1 | 1 | n! | n! |

1. **Append on arrival.** The final row is exactly the completion order. Every permutation gives a distinct final row. For each request precisely one schedule matches, so no request works under every schedule.
2. **Place by index.** Each update shows the cards received so far in their requested relative order. The final row is always correct. Comparing successive snapshots reveals which ID arrived next, so all **n!** histories remain distinguishable.
3. **Always sort.** One fixed sequence is published. Only the alphabetical request is guaranteed to match.
4. **Collect, then publish.** The collector stores the value for position **j** at position **j**, however late it arrives. Every position is correct when publication occurs. All **n!** requests are possible and each has exactly one visible history.

Under the membership objective all four methods have **K = 1**. Under the ordering objective, appending on arrival has **K = n!**. At ten cards that is 3,628,800 possible final orders, about 21.79 bits of variation. The ordered collector still gives **K = 1** and **U = 0** for every fixed request.

### Where did the complexity go?

Suppose a downstream function sees only `CAB` and has lost the request. All six original requests are compatible with that arrival order. The function cannot recover the correct intention by reasoning harder. For **n** cards it needs access to enough information to distinguish **n!** intentions, at least **⌈log₂(n!)⌉** bits in a fixed-length encoding if it has no other clues. The ordered collector retains that information through the positions of its inputs.

The interface absorbs the bookkeeping. The agent supplies an intention and can rely on a documented ordering guarantee. All the scheduling variation still exists underneath.

## Reproduce the check

The [Python runner](demo.py) starts the [Node implementation](demo.js), exercises the same cases in Python, and checks each visible snapshot against a prediction derived from the four rules. The harness controls when pending reads complete. It uses no random timing. The three sizes cover 16, 144, and 2,304 cases respectively in each runtime. Run `node demo.js ABC` to inspect the individual JavaScript traces.

This illustration holds the objective and inputs fixed across languages and changes the programming interface within each. It assumes successful reads, distinct IDs, and an in-memory snapshot publisher. It makes no claim about failures, transactional guarantees in a real editor, or the superiority of either language. The [CAPE Principle](../../../../research/mathematics/study-notes.md#the-cape-principle) motivates what we want to preserve.

**Keep the variation the person requested. Eliminate the variation the scheduler introduced wherever it affects the objective.**
