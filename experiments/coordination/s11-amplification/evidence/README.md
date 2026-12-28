# S11 · The Amplification

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/s11-amplification` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html#replay) · [Overlap curves](index.html#comparison) · [Four matched runs](index.html#interaction) · [Protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Results](results.json) · [Case Study 2](../README.md)

**The same 64 requests produced either 32 duplicate saves or none.** Two listeners, A and B, tried to save the same revision in the same 32 stores. Remembering just the last store worked when the listeners alternated. When A finished before B started, each save by B was a duplicate. Giving each store its own receipt preserved all required saves in every intact two-listener run.

Compare [batches](index.html?line=36732#replay) with [alternating deliveries](index.html?line=36812#replay), then [remove a single request](index.html?line=792#replay). The small number below a store shows which receipt survives. In a cut, the top row shows the original schedule and the bottom row shows the same slots after removing the request. You can step through either case, jump to the first duplicate or export the record.

## Does the harm grow?

Each listener requests saves in $n$ distinct stores. A visits $1$ through $n$. B visits the same first $k$ stores, then its own stores $n+k+1$ through $2n$. There are $2n$ installed stores and $2n$ scheduled slots. Exactly $2n-k$ distinct stores must each save the revision once. Moving a request from a private store to a shared one changes that obligation. At a given overlap we hold the obligation fixed across rules, orders, cuts and listener settings.

For duplicate count $D$, the interaction is

$$
I_D=D(AB)-D(A)-D(B)+D(\varnothing).
$$

Each listener visits each of its own destinations only once. All three control counts are zero, including after cuts. The joint duplicate count therefore measures the interaction exactly. Every intact two-listener history obeys $0\le I_D\le k$. No store can receive more than two requests.

| Intact rule, A then B, 32 stores each | Duplicates at 0 shared | At 2 shared | At 32 shared | Missed at 32 shared |
| --- | ---: | ---: | ---: | ---: |
| [Always](index.html?line=36724#replay) | 0 | 2 | 32 | 0 |
| [One gap](index.html?line=36728#replay) | 0 | 1 | 1 | 0 |
| [Last receipt](index.html?line=36732#replay) | 0 | 2 | 32 | 0 |
| [Per store](index.html?line=36736#replay) | 0 | 0 | 0 | 0 |
| [Global](index.html?line=36740#replay) | 0 | 0 | 0 | 31 |

- **Linear growth.** Always accepts both visits to every shared store. $I_D=k$ at every size and order. Holding $k=2$ fixed gives two duplicates at every tested size from 2 to 32. With full overlap, doubling $n$ doubles the excess.
- **A plateau.** One gap checks every store except store 1. The excess steps from zero to one, then stays there. Overlap always starts at store 1 in this design. Changing which stores overlap could move or remove that step.
- **Order dependence.** Last receipt refuses consecutive visits to the same store. A successful save elsewhere replaces the receipt. With intact routes, both listeners on and a fixed order, increasing $k$ by one adds one duplicate exactly when the newly shared pair is separated.
- **Coverage.** Per store had zero duplicates and zero misses in all 688 intact two-listener histories for that rule. Global accepted just the first save. On [disjoint routes](index.html?line=29140#replay) it hid 63 missed stores behind a duplicate count of zero.

A positive contrast must be interpreted in the units of the outcome. For example, under [Per store, full overlap](index.html?line=36736#interaction), select **Missed stores**. Neither listener enabled leaves 32 stores unsaved. Either listener alone covers them all. Both also cover them all. The contrast is $0-0-0+32=32$ even though the joint run misses zero. This is why the replay shows both absolute outcomes and the contrast.

## How can removing one save affect another store?

The following two comparisons were predicted before execution. The last receipt is the only state shared across stores in the admission rule. The revision, listener order, obligations and slot count remain fixed. A cut leaves an empty slot and leaves the receipt unchanged.

| Last receipt, both on | Original trace | After removing B's request | Duplicates | Missed |
| --- | --- | --- | ---: | ---: |
| [Shared store 1](index.html?line=792#replay) | [`W1 W2 W1 W2`](index.html?line=772#replay) | `W1 W2 C1 R2` | 2 → 0 | 0 → 0 |
| [Private store 4](index.html?line=752#replay) | [`W1 W4 W1 W2`](index.html?line=712#replay) | `W1 C4 R1 W2` | 1 → 0 | 0 → 1 |

**One cut prevented two duplicates.** In the first case, skipping B's save to store 1 preserved the receipt for store 2. The next request to store 2 was refused. In the second case, skipping the private save preserved the receipt for store 1. Store 4 lost its only delivery. The second change improved the duplicate count while breaking a different obligation.

This gives CAPE a concrete design question. **Which other actions can overwrite the evidence a safeguard depends on?** At each store, a local receipt makes the answer independent of unrelated saves. The system still accepts either listener first and permits every tested delivery order. These results establish a mechanism in the model. Measuring the reasoning burden on an agent would require separate evidence.

## Follow-up analysis outside the frozen predictions

[analysis.py](analysis.py) checks these deductions against the archived data. They add no points to the forecast score.

### Why the gap at exactly one duplicate?

With full overlap, both listeners active and intact routes, consider the last-receipt rule. A shared pair produces a duplicate precisely when its visits are separated. Suppose A visits store $j$ before B. Between these two visits, A can only visit stores larger than $j$, and B can only visit stores smaller than $j$. Any intervening visit therefore has its own partner outside the interval, separated by at least one visit to $j$. The same reasoning works with A and B reversed. **The first separated pair implies a second separated pair.** A private store breaks this argument, as shown by [the one-duplicate history](index.html?line=712#replay).

| Duplicates with four fully shared stores | 0 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Number of legal orders | 16 | 0 | 24 | 16 | 14 |

The 16 clean orders and 152 total duplicates were frozen predictions. The full distribution and the no-singleton argument are follow-ups. Clean orders consist entirely of consecutive pairs. Each pair can be AB or BA, so $2^n$ of the $\binom{2n}{n}$ legal orders are clean at full overlap.

For any $k$, the number of orders with adjacent visits to store $j\le k$ is twice the number of ways to arrange the $j-1$ earlier visits of each listener times the number of ways to arrange the $n-j$ later visits of each. Subtracting the adjacent pairs gives the sum over all legal orders $w$.

$$
\sum_w I_D(w)=k\binom{2n}{n}
-2\sum_{j=1}^{k}\binom{2j-2}{j-1}\binom{2n-2j}{n-j}.
$$

At $n=k=4$ this gives $280-128=152$. The formula matched all 14 exhaustive size and overlap combinations through four stores per listener.

### How often did cuts change a different store?

Across the exhaustive sizes, each type of cut has 354 eligible pairs of overlap and order with both listeners enabled under Last receipt.

| Cut | Prevented a duplicate at another store | Created a new duplicate | Lost a required save |
| --- | ---: | ---: | ---: |
| First shared request by B | 23 / 354 | 0 / 354 | 0 / 354 |
| Last private request by B | 9 / 354 | 0 / 354 | 354 / 354 |

The shared cut protected store 2 when $k\ge2$ and the schedule began with AABB. The private cut protected store $n-1$ when $k=n-1$ and the schedule ended with BBAA. The four selected schedules at each larger size exhibited neither pattern. That limited selection cannot establish disappearance at scale. These denominators count distinct configurations, with no assumption about production frequencies.

## Reproduction and independent verification

**All 21 frozen predictions matched.** The protocol and forecasts were sealed before implementing the experiment. The second seal fixed the programs, compiler identifiers, grid, scoring, Python reconstruction and corruption tests before the first execution. These hashes are local integrity records without an external timestamp. The forecasts include related deductions from a known deterministic model.

| Record | SHA-256 |
| --- | --- |
| [Forecast manifest](forecast.sha256) | `a6683e0e7721f24555a607b2ec170ef08bc390f2819b03edc4c3c8d1f35054a4` |
| [Execution manifest](freeze.sha256) | `80a2f34a6baf94d57e7365bc6d9fb14d8b14556533625ea8a818a8798e06870c` |
| [Results](results.json) | `ff3031a7a3ff4e732679a672206c90e24c166ae3faf2955d30df90096e1d0ea7` |

- The [grid](grid.mjs) covers every overlap and every legal interleaving at 1, 2, 3 and 4 stores per listener. At 8, 16 and 32 it uses both batch orders and both alternating orders. Intact routes and all eligible cuts yield 1,844 settings before five policies and four listener masks. That gives **9,220 matched comparisons and 36,880 histories per language** with 827,360 slots each.
- The [erased JavaScript](traces/erased.mjs) and [strict TypeScript](replay.ts) share a source and yield identical normalized compiler output. [Native Koka](replay.kk) implements receipt handling separately. All recordings matched slot for slot. One-based line numbers align [inputs](cases.txt), [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt). The token prefixes mean written (W), refused (R), cut (C) and disabled (D). The digits identify the store.
- The [independent Python verifier](verify.py) enumerates positions for A, derives B by complement, and computes accepted slots from the offered sequence. For Last receipt it takes the first member of each run of equal destinations. It independently checks the recorded events, scores, first duplicates, signed contrasts, all forecast outcomes and the [offline payload](data.js). Seven [corruption tests](test_verify.py) include errors shared across all three languages. A fresh compilation reproduced every archived output byte for byte.
- [Offline browser tests](check-page.mjs) checked 86 interface states, the receipt displays and matched controls, six exports, 21 forecast rows and ten widths from 320 to 1,440 pixels. No production stores, live agents or paid services were used. This study covers one revision and immediate, serial saves. It neither ranks languages nor models concurrent commits, retries, timeouts or feedback.

Use the [portable verification command](../README.md) from the repository root.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S11 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S11 --browser`.

Next, [S12 · The Local Change](../../../verification/s12-local-change/README.md) asks how many facts a reviewer needs to predict the consequences of one edit.
