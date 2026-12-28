# E02 · The Cost of Remembering

**Pre-run protocol.** Publish the SHA-256 of the six-file manifest before generating logs, counting operations or evaluating any outcome. Freeze this document, [prediction ranges](predictions.json), protocol, scorer, runner and independent Python audit. Record the first run once. Include misses and disclose amendments. The [E01 examples](../../e01-entropy-of-consequences/evidence/README.md) and [F04 archive comparison](../../../future-freedom/f04-second-idea/README.md) motivate this study. Neither supplies E02 observations.

## Which work can a representation save?

Start with a ledger of distinct positive revision numbers. After any update, a request for rank $r$ returns the $r$th largest delivered number. The caller may ask for any of the first four ranks. Every architecture retains the original ledger so an unsupported question can always fall back to reconstruction. Each request must emit just its answer, once, in order. No changes to the source and no prefetching of future input. This task serves queries on demand. E01 required publication on every improvement.

- **Rescan** keeps no extra records. Compute the requested rank from the current ledger every time.
- **Maximum** retains the highest revision. Ranks 2–4 use exactly the same scan as Rescan, with no attempt to reuse partial work.
- **Index** retains the four highest revisions in descending order. All four questions are direct reads.

The retained stores are eager. Build at step 0, even at zero demand. Update before serving any questions, even at quiet steps. There is no sharing of a retained read across queries or with the next update. We are testing these three implementations. A lazy builder, a faster selection algorithm, a query cache or a different storage contract might change the answer.

## Matched workloads

For $n$ in 4, 16, 64, take $N=n+8$. With $i=0,\dots,N-1$, use the following orders in sequence.

| Order | Revision |
| --- | --- |
| rising | $i+1$ |
| falling | $N-i$ |
| stride | $1+((5i+2)\bmod N)$ |

The first $n$ records are already present. In the dynamic sessions append one more at each of eight steps. No strategy may infer unseen revisions from this generator. Test the following maintenance conditions.

1. **static** ends at step 0, with one query batch there.
2. **steady** processes eight updates without discarding the retained store.
3. **periodic** discards the store on updates 4 and 8. Rebuild from the whole ledger including that arrival in place of incremental maintenance.
4. **flush** discards and rebuilds on every update. Discarding itself costs zero in this model. It can avoid expensive reads.

Run $q=0,\ldots,32$ requests per batch. Use cycles **latest** (1,1,1,1), **mostly** (1,1,1,2) and **varied** (1,2,3,4). For request $i$ starting at zero in batch $t=1,\ldots,8$, use entry $(i+t-1)\bmod 4$. The static batch starts at cycle entry zero. Each larger $q$ extends each batch. In dynamic sessions each $q$ adds exactly two copies of a complete cycle across all eight batches.

Under **even** each batch follows its own arrival. Under **early** move all eight batches to update 1. Under **late** move them to update 8. Keep batch order and the exact list of requested ranks. The source histories differ between timings, so answers may differ too. Static uses even only. Hold all settings fixed within each comparison of policies.

## Meter

A vector records ledger reads, revision comparisons, retained slots read and retained slots written, in that order. Record shared ledger appends separately. Report peak additional persistent slots separately as 0, 1 and 4. During selection use a temporary array of up to four ranks. Exclude scratch allocation, shifts, bookkeeping, loop tests, code discovery, network effects, physical storage, instrumentation and independent audit from the policy charge.

For a scan of rank $r$, maintain the top $r$ seen in a temporary descending array padded with zeros. Read each ledger value once. Compare from the first slot to the first strictly smaller slot, including that comparison, stopping at the array bound. Insert and truncate if applicable. Build uses the same procedure once for rank 1 or 4, then writes all retained slots. For incremental maintenance, the incoming value is supplied directly. Read the entire retained vector, insert once under the same rule and write just the changed slots. Ledger append is common to all three strategies.

A maximum hit reads one retained slot. An index hit reads one under **slot** access or all four under **block** access. This change applies only to serving requests. The price $p$ of each retained read, including maintenance reads, ranges over 1, 4, 16 and 64. Each other counted operation costs one unit.

$$
W=A+R+C+pL+S
$$

Here $A$ is ledger appends, $R$ ledger reads, $C$ comparisons, $L$ retained slot reads and $S$ retained slot writes. These integer prices are sensitivity assumptions, with no physical unit. Report the individual counts as well. Do not infer elapsed time, joules, tokens or reasoning effort.

## Decision and scoring

For a fixed build charge $B$, rescan price $r$ and direct read $l$, remembering saves work exactly when $q(r-l)>B$. If $r\le l$, no positive reuse count suffices. Test this on the static latest-only workload. For each curve record first strict saving relative to Rescan and first strict saving that continues through 32. A tie is no saving. A missing crossing is right-censored at 32. The one exception is a mathematically demonstrated impossibility. Also test a deliberately naive forecast that applies the initial ledger to all queries and omits maintenance.

For each of the nine source logs check the answers for all four ranks at every step. Compare to a separate descending sort. A silent control emits no answers. A transient fault emits a forbidden zero before an otherwise correct four-answer trace. Count both exact traces and correct endings. A wrong implementation is ineligible for any saving.

Each numerical interval in [predictions.json](predictions.json) is inclusive. P1–P4 are controls, P5–P12 are estimates. Use exact integers. For P5–P7 an absent win scores as −1.

| ID | Quantity scored | Prediction |
| --- | --- | ---: |
| P1 | Answer vectors unequal to the required four ranks across step, policy and both index access paths | 0 |
| P2 | Controls matching expected (endings, full traces) of (81,81), (0,0), (81,0) | 3 |
| P3 | Static latest policy and demand points contradicting the strict formula for either retained strategy | 0 |
| P4 | Matched slot and block points with changed Rescan or Maximum, or Index difference other than $3p$ per request | 0 |
| P5 | First Maximum win over Rescan, 16 initial records, stride, steady, even, latest, slot, price 16 | 1–2 |
| P6 | Same as P5 with a rebuild on every update | 2–3 |
| P7 | First Index win over both rivals, 16 initial records, stride, periodic, even, mostly, slot, price 4 | 2–4 |
| P8 | Dynamic slot cases at price 16 and $q=8$ where Index goes from strictly cheapest to strictly most expensive under block access, out of 243 | 25–85 |
| P9 | Logs where flush beats steady for Index at $q=0$, price 16, even, latest, slot, out of 9 | 3–4 |
| P10 | Dynamic even settings where moving all demand from early to late changes the first Index saving over Rescan, including missing crossings, out of 648 | 75–210 |
| P11 | Curves where Index beats Rescan then later ties or loses within the sweep, out of 2,160 | 1–20 |
| P12 | Dynamic curves where the naive initial-ledger forecast favors Index over Rescan at $q=1$ but actual Index ties or loses, out of 1,944 | 350–800 |

For P12 compare one initial Index build plus eight index lookups with two complete cycles of initial scans. For P8, P10 and P12 count settings, including every stated factor level. These counts give equal weight to design cells. They do not estimate population rates. The forecasts overlap and share mathematical structure.

**Reasoning before execution.** A maximum is cheap to maintain, but rebuilding it after every update may require additional queries. A broader index pays for fallback avoidance only when enough requests actually use it. A full fetch could reverse its ranking at intermediate prices. For very short logs it may even be cheaper to reconstruct than to read retained state during updates. Earlier demand should often delay repayment. A cycle containing both easy and hard queries may briefly cross the boundary and then return. The naive estimate should miss much of the work of keeping the store current.

## Reproduction contract

Evaluate all cells once without sampling, retries, paid calls or adaptive stopping. Keep the complete three cost curves per setting, including zero demand. Reuse deterministic per-step operations across repeated requests only as an experimental optimization. Charge every request at its full specified cost. Require an independent implementation to recover the logs, step answers, operation vectors, controls, integers, crossings, score and browser evidence. Preserve failed forecasts even if a later proof explains them. Any revision to frozen inputs requires a new disclosed commitment.
