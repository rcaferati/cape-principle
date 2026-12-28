# E02 · The Cost of Remembering

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/information/e02-cost-of-remembering` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive experiment](index.html) · [The two misses](index.html#miss) · [Frozen protocol](FORECAST.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 3](../README.md)

**The value of remembering depends on the work it replaces.** We asked exactly the same 64 questions twice and got exactly the same 64 answers. A four-slot index cost 1,594 units in both sessions. It lost to rescanning by 626 units in one session and beat it by 942 in the other.

The only intervention was to move the questions from immediately after the first arrival to immediately after the last. The stored answer had the same price. Reconstructing it got more expensive.

## The clearest comparison

Open [The same answers](index.html#payback) by selecting example 02. The ledger starts with 12, 11, 10 and 9. Eight smaller revisions arrive in descending order. Ask for the first, second, third and fourth highest revisions equally often. The top four never change. Every approach must return every answer correctly.

| When all 64 requests arrive | Ledger entries at query time | Rescan | Maximum | Index | Cheapest |
| --- | ---: | ---: | ---: | ---: | --- |
| After update 1 | 5 | **968** | 1,209 | 1,594 | Rescan |
| After update 8 | 12 | 2,536 | 2,553 | **1,594** | Index |

Both sessions include eight ledger appends, the initial build and all eight maintenance steps, including work after an early burst. Each Index query retrieves one slot at price 16. The numbers are **modeled work units**. The price of a retained read is an experimental assumption. We measured neither electricity nor the effort of a reasoning agent.

Set the slider to three requests per batch, or 24 requests total. A late Index now wins by just two units. With early requests, no amount of reuse can make this Index beat Rescan. The early and late schedules are a controlled comparison. A real reader might need an answer immediately.

## What the experiment varies

[E01](../../e01-entropy-of-consequences/evidence/README.md) asked which distinctions a future decision needs. E02 keeps an authoritative ledger available to everyone and asks who should pay to compute those distinctions and when.

| Strategy | Extra persistent slots | On an update | On a request |
| --- | ---: | --- | --- |
| Rescan | 0 | Append only | Select the requested rank from the whole ledger |
| Maximum | 1 | Maintain the highest revision | Read rank 1 directly and rescan for ranks 2–4 |
| Index | 4 | Maintain the highest four | Read the requested slot or retrieve all four |

The common ledger allows every strategy to answer the entire question set. A strategy cannot save work by dropping a capability. A fallback to the ledger incurs its full cost.

The [frozen protocol](FORECAST.md) defines nine logs, with 4, 16 or 64 starting records in rising, falling or modular order. Each has ten schedules. One is static. The other nine combine three maintenance rules with three demand timings. Each schedule has three question mixes, two retrieval widths and four assumed read prices. This gives $9\times10\times3\times2\times4=2{,}160$ matched settings. At 33 demand levels and three strategies, the sweep gives **213,840 integer cost totals**. Each dynamic batch size $q$ represents $8q$ total questions. A static ledger gets just one batch.

The [interactive ledger](index.html#ledger) separates ledger reads $R$, revision comparisons $C$, retained slot reads $L$, retained writes $S$ and common ledger appends $A$. For a slot price $p$ the model charges

$$
W=A+R+C+pL+S.
$$

Persistent slots are a separate quantity. The model charges for access, without a time-based rent on holding memory. It excludes temporary array shifts, loop overhead, engineering, discovery, instrumentation and audit. Requests do not share fetched blocks. The experiment compares specific eager implementations. Different selection algorithms, caching, batching or storage pricing could change the ranking.

## Three more comparisons to try

### 01 · A wider read

In the opening example the ledger starts with 16 records in stride order. Each of eight updates receives eight questions about ranks 1–4. The index is maintained incrementally. A retained slot read costs 16 units.

| Strategy | Ledger reads | Comparisons | Slots read | Slots written | Appends | Work |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rescan | 1,312 | 2,610 | 0 | 0 | 8 | 3,930 |
| Maximum | 1,000 | 2,306 | 24 | 1 | 8 | 3,699 |
| Index, one slot | 16 | 72 | 96 | 8 | 8 | **1,640** |
| Index, all four | 16 | 72 | 288 | 8 | 8 | 4,712 |

Select **Read all four slots**. The same index goes from cheapest to most expensive. The build, maintenance, questions and answers stay fixed. Fetching the three unnecessary slots costs $3\times16\times64=3{,}072$ extra units. Across the 243 dynamic comparisons at this demand and price, **63** showed the same strict reversal. This recovers the mechanism studied in [F04 · The Second Idea](../../../future-freedom/f04-second-idea/README.md) in a different cost model. The units in E02 have no conversion to F04 tokens.

### 03 · A cheaper rebuild

Start with four records in stride order. With the same query mix and price, maintaining the index costs 550 units across eight updates. Rebuilding it after every update costs 254. The source is small and incremental maintenance reads four costly slots each time. Total Index cost falls from 1,597 to 1,301, crossing below Rescan at 1,486.

At a slot price of 16, **four of nine logs** were cheaper to rebuild than to update incrementally, before any queries. This result depends on free invalidation, the relative price of reading the ledger and the implementation that fetches all four slots on an update. It does not establish that forgetting generally saves work.

### 04 · A false promise

The opening workload at one request per batch gives eight questions. Projecting every question onto the initial ledger favors Index by 176 units. In the actual session, the growing ledger adds 133 units of rescanning while keeping Index up to date costs 546. Its realized saving is $176+133-546=-237$.

| At one request per dynamic batch | Index actually beats Rescan | Index ties or loses |
| --- | ---: | ---: |
| Initial ledger predicts a saving | 481 | 734 |
| Initial ledger predicts no saving | 1 | 728 |

The initial-ledger estimate gave **734 false positives among 1,215 positive predictions**. This is a deliberately incomplete baseline. Each row of the design grid has equal weight, and many rows share operations. The fraction is descriptive of this grid.

## A more useful break-even rule

For a fixed setup cost $B$, constant reconstruction price $r$ and lookup price $l$, strict savings begin at $\lfloor B/(r-l)\rfloor+1$ if $r>l$. Otherwise reuse alone never repays the setup. This held at all 4,752 static highest-only policy and demand points.

For a changing ledger, let $B$ include the initial build and all maintenance and rebuilds in the session. For each request $j$ let $r_j$ be the rescan cost at the moment of use and $l_j$ the strategy’s cost to serve it, including any fallback. The append charges cancel. The exact saving in this model is

$$
G=\sum_j(r_j-l_j)-B.
$$

This is an accounting identity. To *predict* a saving one must also know or estimate the workload and the prices before deciding what to keep. A count of requests alone leaves out both the work displaced per request and the cost of keeping the representation usable.

### P10 · Timing mattered more than expected

In early and late sessions, increasing $q$ by one adds exactly two copies of the four-rank cycle at a single ledger length. Define $d_t$ as the cost of those eight rescans at step $t$ less the cost of eight lookups. Then $G_t(q)=qd_t-B$. In the falling-order example,

$$
G_{\rm early}(q)=-562-8q,\qquad G_{\rm late}(q)=-562+188q.
$$

The sign of the marginal saving changes without any change to the answer. In **252 of 648** timing comparisons the first Index win changed. We had estimated 75–210. In 186 the threshold fell from an already finite value. In 66 it went from mathematically impossible to finite. Every scan examines the additional entries, so moving demand later in this model can only increase what a rescan costs.

**Post-run distinction.** In 90 of the 252 changed cases the full top four were identical at both times. Another 29 changed unrequested ranks while preserving every answer in the chosen mix. Together these give 119 settings where even the requested answers cannot explain the changed threshold.

### P11 · First saving versus sustained saving

We predicted at least one temporary win. **None occurred** at the four frozen prices. Across 2,160 settings, 1,460 Index curves first beat Rescan at or before 32. The remaining 700 had no observed crossover.

A [post-run calculation](experiment.test.mjs) distinguishes censoring from impossibility. In the same rules, each additional four requests per batch repeats exactly the same work increment. For $j=0,1,2,3$ and integer $k\ge0$,

$$
G(4k+j)=G(j)+k\,[G(4)-G(0)].
$$

Checking the four residues shows that 16 more curves would first win after 32, the latest at 71. The other 684 never win under this continuation. Those 16 are analytical extrapolations outside the sweep.

**Unscored sensitivity check.** Move the [separate price slider](index.html#miss) to 43, between the frozen prices of 16 and 64. The static falling ledger of size 16 has scan charges 32, 47, 61 and 74 for ranks 1–4. The index costs 78 to build. Repricing its single-slot reads gives savings of **+6, −5, −1 and +17** after requests 8 through 11. The ninth question is cheap to reconstruct. It erases the first saving. The sustained saving starts at 11. The original miss stands.

## Frozen scorecard

| ID | Test | Frozen | Observed | Result |
| --- | --- | ---: | ---: | --- |
| P1 | Incorrect answer vectors | 0 | 0 | Held |
| P2 | Controls matching expected behavior | 3 | 3 | Held |
| P3 | Static formula contradictions | 0 | 0 | Held |
| P4 | Read-width accounting contradictions | 0 | 0 | Held |
| P5 | Maximum first beats Rescan with incremental updates | 1–2 | 1 | Held |
| P6 | Same after rebuilding every time | 2–3 | 2 | Held |
| P7 | Index first beats both rivals with periodic rebuilds | 2–4 | 2 | Held |
| P8 | Index changes from first to last on wider retrieval | 25–85 | 63 | Held |
| P9 | Logs cheaper to rebuild | 3–4 | 4 | Held |
| P10 | Timings that change first Index saving | 75–210 | 252 | **Miss** |
| P11 | Temporary Index wins | 1–20 | 0 | **Miss** |
| P12 | False positives from ignoring updates | 350–800 | 734 | Held |

The four controls held and six of eight numerical estimates held. The criteria are dependent. The pass count provides no statistical confidence level for CAPE.

## Verification and reproduction

The six inputs were frozen locally at 2026-12-21 22:35:14 UTC. The [manifest](freeze.sha256) digest was announced before the first trial and pinned in [lock.mjs](lock.mjs). This is a local record without external timestamp certification.

- Manifest SHA-256 — `7848a1e27cb0c7b775c25c7e18377afcc128cbb96d18ea415be55081d88aeda9`
- Results SHA-256 — `e37777c30985b007c1a0b40ea4fe78dae8ee7ff07e8ba12bc32409d1333f6775`

The [JavaScript implementation](protocol.mjs) inserts revisions into ordered slots and adds the marginal cost of each new query. The [independent Python implementation](verify.py) sorts prefixes, calculates comparisons from each arrival’s rank and groups requests by rank and ledger length from scratch at every demand level. It imports no runner or scoring code. It reconstructs every answer, operation vector, cost, crossing, forecast verdict and the offline browser payload.

The correct control passed 81 full traces. The silent one passed none. A control adding a forbidden initial write passed all 81 ending checks and failed all 81 complete traces. The [corruption tests](audit.test.mjs) require rejection of 12 deliberate changes in disposable copies. [Ledger tests](ledger.test.mjs) reconcile the interactive breakdown to every policy total.

Each `results.json` curve is `[logIndex, mode, timing, mix, access, price, rescan, maximum, index, maxCrossing, indexCrossing]`. Cost arrays use $q$ as their index. A crossing pair contains first strict saving and first saving sustained through 32. A missing value is `null`. An operation vector in `logs` is `[ledger reads, comparisons, retained reads, retained writes]`. Add the common appends separately.

Open [index.html](index.html) directly. For the optional [browser test](check-page.mjs), [set both `PLAYWRIGHT_ENTRY` and `CHROME_PATH`](../../../../CONTRIBUTING.md#optional-study-toolchains) and run `python3 -B scripts/extended.py E02 --browser` from the repository root. It covers all 2,160 settings, the four guided examples, the post-run price change, 11 viewport widths and the exact JSON download with networking disabled.

E02 keeps the ledger so a fallback always exists. [E03 · The Cost of Forgetting](../../../future-freedom/e03-cost-of-forgetting/README.md) asks what happens when the missing distinction is expensive or impossible to recover.
