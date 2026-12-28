# 04 · The predictability threshold

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/reliability/x04-predictability` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction and competing explanation

Written before measuring. A single unreliable batch may beat many dependable calls even under worst-case accounting when failure is bounded. I expect the lead to disappear when enough uncertain writes require inspection. If an identical delivery failure becomes cheap under replay with stable request IDs, uncertainty about delivery alone is insufficient to explain the loss.

## What stays fixed and what changes

[Open the map](index.html) · [Verified sweep](results.json) · [Return to gallery](../../../../docs/series/explorations/index.html)

An ordered page needs seals `1…n`, each once. A marginal note must survive. An independent final audit costs one unit on every path. The same action budget and the same allowed fault histories apply to each procedure. Only batch writes are vulnerable. Atomic one-line writes, inspections, key registration, receipt retrieval after completion and the audit are reliable. Reliability of the small operation is the treatment here.

## Model, costs and excluded work

Each attempted write costs one unit. The sender sees a receipt or “unknown”. It cannot see the cut position. These are fixed controllers, with no discovery charge. No hybrid strategy is optimized here.

- **Serial** writes one line per call and receives a definitive response.
- **Inspect** sends all pending lines. Each missing reply triggers a progress inspection costing $p$, then a suffix retry only if needed. A blind retry after a partial write can duplicate seals.
- **Replay key** pays $h$ once to register a stable ID. After an unknown response, retrying with this ID costs one and skips previous seals. If already complete, that call retrieves the receipt.

A history $e$ records the absolute completed prefix at each missing reply. The sequence is nondecreasing, can repeat zero and has length $f\le k$. A final lost receipt, represented by $n$, ends the sequence. The next attempt after the last event works. The empty history is clean. Each protocol faces the same labels, even though serial ignores them. We exclude storage, implementation effort, time and any independent cost of coordinating a key service.

Counting unfinished prefix multiplicities and an optional terminal $n$ gives $\binom{n+k}{k}+\mathbf1_{k>0}\binom{n+k-1}{k-1}$ histories. The exact costs are

$$
 C_S=n+1,\qquad C_I=2+f(1+p)-\mathbf1_{e_{\rm last}=n},\qquad C_K=2+h+f.
$$

Replace $f$ by $k$ and drop the discount for worst cases. Repeated zero-progress interruptions attain all three maxima. At budget $b$, a guarantee requires $\max_e C(e)\le b$. The separate coverage statistic counts histories with $C(e)\le b$ and divides by their total. A different encoding of histories could alter that fraction.

## Smallest example and independent check

For $n=1,\ k=0,\ h=0$ all three cost 2. Permit one missing reply with $p=1$ and inspection costs 4 in the worst case. With these prices and $k=1$, inspection ties serial at three lines. Four lines is the first strict win for inspection. Keyed replay with free registration ties serial at two lines and wins at three.

The simulator [executes the controllers](model.js) against a recursively generated list of prefix sequences. The [verifier](verify.mjs) independently enumerates multiplicities, checks each schedule identity and binomial count, and reconstructs every intermediate seal, preserved note, observation, charge and final audit. It compares cost histograms and maximizing witnesses against the formulas. Tests inject a duplicate, a changed note, a false receipt, a corrupted charge and a changed histogram.

## Results, ties and reversals

The sweep spans $n=1…8,\ k=0…5,\ p=1…3,\ h=0…3$. The 576 settings pair 83,928 histories across 251,784 checked traces. Histograms retain counts at every cost, enough to reconstruct all integer budgets.

With eight lines, inspections priced at 2, and registration at 1, serial always costs 9. At two interruptions inspection costs at most 8. At three, the maximum rises to 11, while keyed replay needs only 6. At budget 9 inspection succeeds in 54 of 210 histories. Raising the budget to 10 admits 36 more final-receipt losses and still leaves 120 histories uncovered. At 11 it guarantees delivery.

## What surprised us

The same missing reply can be cheaper when it hides a complete write than when it hides a partial one. Inspection then rules out a retry. Under keyed replay both events cost exactly the same. The worst-case crossover between recoveries is $h=kp$. With no losses, any positive registration cost is wasted.

## Limits and possible implications for CAPE

This contradicts the blanket preference for the most predictable operation in this finite model. A candidate refinement is to compare the **cost of restoring certainty** against the work a shortcut saves. If key records can expire, replies to inspections can also vanish, or failures have no bound, these guarantees need another model. No schedule count here is a failure probability.

## How to reproduce

Use the [verification command](../README.md) for this study.
