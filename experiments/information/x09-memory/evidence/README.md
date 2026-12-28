# 09 · The value of memory

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/information/x09-memory` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction and competing explanation

**Before measurement.** A cached source should cost more than a fresh read when every request uses a new source. Long stable runs should recover that setup cost. Version checks should beat attempting a stale edit when a rejected edit is expensive enough. A competing prediction is that validations on unchanged requests consume the entire saving.

An additional test is whether validation scope changes the ranking even when the answer never changes. Compare a stamp for the whole source document with one for the requested entry. A change elsewhere should trigger needless refreshes under the broad stamp. Hold the server’s final guard constant to see whether validation buys extra verified completions or simply moves work earlier.

## What stays fixed and what changes

[Open the experiment](index.html). Start with **No reuse**, then try **Other edits** and **Always stale**. For a deadline reversal, compare **Early changes** and **Late changes** at 40 calls.

Each request asks the agent to copy one source entry into a new destination row. All four policies face the same ordered requests, prices, independent freshness audit and deadline. Only the experimenter sees the schedule. An agent receives a key, then sees only its own paid replies. All policies must publish the current value exactly once per request, in order.

| Event | Request | Relevant entry version | Document version |
| --- | --- | --- | --- |
| N | New key, starting with A | Starts at 1 | Advances |
| R | Same key | Unchanged | Unchanged |
| U | Same key, another entry changes | Unchanged | Advances |
| M | Same key, this entry changes | Advances | Advances |

Changes occur between requests. Each N uses a never-seen key. Destination commits do not change the source. This isolates dependence on previously observed information.

## Model, costs and excluded work

A source read takes $P$ calls. A proposed edit takes $K$ calls including its final guard, which rejects stale revisions without publishing them. A separate version check takes $V$ calls. The one-slot cache stores each load for one call, replacing the previous key if necessary. Invalidating a stale slot costs one call. An unvalidated stale attempt pays a full rejected edit, invalidation, read, store and successful retry. Each candidate hit under a checking policy pays the probe even when the value is current.

For any prefix of length $L$, count $m$ new keys, $h=L-m$ reuse opportunities, $q$ modifications to the requested value and $u$ unrelated changes. Let $A=KL+(P+1)m$. The following cumulative costs include every final commit.

| Policy | Total calls |
| --- | --- |
| Fresh read, no caching | $F=(P+K)L$ |
| Reuse, relying on the final guard | $B=A+(K+P+2)q$ |
| Entry version checked first | $E=A+Vh+(P+2)q$ |
| Document version checked first | $D=E+(P+2)u$ |

The verified count at budget $b$ is the largest completed prefix with cost at most $b$, including the empty prefix. All final answers must pass the independent audit. Local arithmetic, scheduling, storage capacity, elapsed time, transport bytes and the external audit are unpriced. No competing writes occur during a request.

## Smallest example and independent check

For **N**, fresh needs $P+K$ calls. All caches need one more, with no benefit. For **NR**, reuse and fresh tie at $P=1$. On a stable run reuse first beats fresh when $Ph>m$. For **NM** at $P=K=4$, a cached draft A·1 is rejected against A·2. Its second request costs $4+1+4+1+4=14$ calls. Only A·2 is published.

The verifier constructs all schedules of lengths 1–5 independently from base-four digits. It derives source values and versions directly from each prefix, reconstructs the saved candidate from the last load event and compares each proposal, rejection, answer, row identity and phase charge to the simulator. It checks every completion threshold at the exact call and one call earlier. Tests alter a stale proposal while preserving cost, and separately corrupt a snapshot cost. Both fail verification.

## Results, ties and reversals

Nine rows at $P=4$, $K=4$, $V=1$. The final column shows completions by call 40 in the same policy order as the four cost columns.

| Schedule | Fresh | Reuse | Entry | Document | At 40 |
| --- | ---: | ---: | ---: | ---: | --- |
| NNNNNNNNN · no reuse | 72 | 81 | 81 | 81 | 5 / 4 / 4 / 4 |
| NRRRRRRRR · stable | 72 | 41 | 49 | 49 | 5 / 8 / 7 / 7 |
| NMMMMMMMM · always stale | 72 | 121 | 97 | 97 | 5 / 3 / 3 / 3 |
| NUUUUUUUU · unrelated edits | 72 | 41 | 49 | 97 | 5 / 8 / 7 / 3 |
| NRMRUMRMR · mixed | 72 | 71 | 67 | 73 | 5 / 5 / 5 / 4 |
| NMMMRRRRR · early changes | 72 | 71 | 67 | 67 | 5 / 3 / 3 / 3 |
| NRRRRRMMM · late changes | 72 | 71 | 67 | 67 | 5 / 6 / 6 / 6 |

The complete sweep crosses 341 sequences with 48 price combinations ($P$ in 1, 2, 4, 8, $K$ in 1, 2, 4 and $V$ in 0, 1, 2, 4). Among 16,368 comparisons, fresh wins 7,524 outright, reuse 5,444, entry checks 908 and document checks zero. Another 2,492 tie for lowest cost. Document checking is weakly dominated by construction at equal check prices. These are grid counts with no assumed probability distribution. Including the seven nine-row examples, the verifier checks 65,500 policy runs, 306,108 request records and 612,216 budget boundaries.

## What surprised us

**Checking can win only in the middle.** An entry check beats reuse iff $Kq>Vh$. It beats fresh iff $(P-V)h>m+(P+2)q$. Thus for $h>0$ the joint strict advantage requires

$$
\frac{V}{K}<\frac{q}{h}<\frac{P-V-m/h}{P+2}.
$$

There may be no feasible integer $q$. With eight opportunities and one new key at the example prices, **only three relevant changes** meet both inequalities. If $K\leq V$, checking can never strictly beat reuse. A guard as cheap as the probe removes the benefit of advance warning in this model.

**Order matters at a deadline.** Move three modifications from early to late. Total calls stay fixed, yet reuse goes from losing 3 to 5 to winning 6 to 5 at the same budget. A comparison of final costs alone hides that reversal.

## Limits and possible implications for CAPE

**Contradiction of the unconditional reuse claim.** On a changing source, consulting a cache can reduce verified capacity. **Refinement.** The scope of validation matters even with identical answers. A broad stamp costs 97 calls under unrelated edits while an entry stamp costs 49. A real service might offer cheaper broad probes, free local storage, predictive caching or early rejection before staging. No universal winner follows. These fixed policies expose information costs and prefix effects. They do not establish optimality over adaptive policies or a claim about a live model.

## How to reproduce

[Results](results.json) keeps every ordered schedule and every prefix using shared cost arrays. To recover any prefix total, use its zero-based ID in the schedule’s prefixes array, then look up costs by that ID, price index and policy index. The seven longer examples include their entire cumulative call series.
