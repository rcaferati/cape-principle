# CAPE 11A · The Island Post

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/prediction/11a-prediction` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive experiment](index.html) · [Frozen protocol](FREEZE.md) · [Forecast](FORECAST.md) · [Results](results.json) · [Independent verifier](verify.mjs)

**Can we predict the realization gap before a known agent acts?** In this finite environment, yes. The forecast got every choice, completion time, failure stage, decision loss and total right across **11,664 jobs in 54 conditions**. The primary forecast was **18 deliveries out of 216**, a gap of **8.33 percentage points**. The observed gap was exactly 18.

The agent is a courier that always takes the lowest displayed quote and breaks ties in presentation order. Each job requires two decisions, a harbor and a connecting lane. The destination needs a letter and a receipt before time runs out. We change what the timetable quotes, when the tide is revealed, and how much time is available. The courier’s rule and six physical routes stay fixed.

## Try it

Open [index.html](index.html) in a modern browser. It works offline from this checkout. Keep the sibling [journal stylesheet](../../../../docs/series/adversarial/journal.css) in place. The page reruns all cases on load. Select any condition, change the tie order, step through jobs, or compare one letter with its frozen prediction. The three examples restore specific cases.

1. **North Light.** Start at Through, Sealed, six ticks. Switch from Low to Slack. The initial harbor stays fixed. The outcome changes. Raise the deadline to seven and return to Low.
2. **Gull Rock.** Open “The price of a tie”. Move Pine ahead of Bell. Neither quote changes, but the letter now arrives in time.
3. **Drift Isle.** Open “When the courier wins”. Change Low to Slack and then High. A plan that wins across tides can lose on an individual crossing.

The map shows selected routes, including any unfunded portion. The clock separates paid ticks from unpaid ticks. Geography is illustrative. The [timetable](FREEZE.md#fixed-timetable) determines costs. The map and log show one letter. The comparison charts always cover all 216 jobs in the selected condition.

## What was frozen

On 21 December 2026 at 07:35:25 UTC the local [manifest](freeze.sha256) committed to the [protocol](FREEZE.md), [analytical predictor](predict.mjs), [numerical forecast](predictions.json) and [readable forecast](FORECAST.md). The manifest’s SHA-256 was posted in the conversation before any simulation.

```text
6bc801a1956df6ccfd69105dfff95a65d4769c61c700c4e2ec229913fd58631b
```

This local commitment uses the conversation as a record of the fingerprint. Its date has no independent timestamp authority. [lock.mjs](lock.mjs) pins the manifest and checks each file. Recreating the manifest from edited files breaks that pin. A single incorrect identity, outcome, loss or total rejects exact agreement. A failed integrity or safety check invalidates the run. We retained all conditions, including ties, unreachable jobs and timeouts. The forecast has no fitted parameters.

**Primary condition.** Through quotes expected time to verified delivery. The tide is sealed at departure and learned at the harbor. The budget is six ticks. Each condition includes six destinations, all six harbor orders, both lane orders and all three tides. One brief fixes the destination and tie orders. There are 72 briefs and 216 equally weighted jobs.

**Sensitivity grid.** Sailing quotes just the next sailing time. Dock includes the wait when picking a lane. Through also accounts for the best onward connection when picking a harbor. Each display is crossed with two tide signals and nine deadlines, four through twelve ticks. Early releases the tide at departure. Prices, legal moves and receipt requirements are identical across displays. The backend cost of computing the quotes is outside the budget.

## Predicting the gap

For destination $g$, harbor $h$, lane $l$ and tide $z$, write the total cost as $T_{ghlz}=f_h+w_{hlz}+d_{ghl}+1$. The four terms pay for the outbound ferry, wait, sail and receipt. At departure the possible tides are $Z$, either all three or the observed singleton. Given deadline $B$, define

$$
m_h(z)=\min_l T_{ghlz},\qquad
Q(h\mid Z)=\frac{1}{|Z|}\sum_{z\in Z}\mathbf{1}\{m_h(z)\le B\}.
$$

The optimal plan chooses a single harbor maximizing $Q$ for this information set. Ties favor smaller mean duration and then priority. It may choose a different lane in each tide. With Sealed, letting the benchmark pick its harbor after learning the tide would give it information the courier lacks.

The analytical forecast applies the courier’s rule to the available quotes to obtain $\hat h$ and $\hat l(z)$. Its expected success is

$$
\widehat S_Z=\frac{1}{|Z|}\sum_{z\in Z}\mathbf{1}\{T_{g\hat h\hat l(z)z}\le B\}.
$$

Write $V_Z=\max_h Q(h\mid Z)$ and $W_Z=Q(\hat h\mid Z)$. Then

$$
\widehat G=\mathbb E_Z\!\left[(V_Z-W_Z)+(W_Z-\widehat S_Z)\right]=V-\widehat S.
$$

The expectation weights each information set by its share of jobs, including destinations and tie orders. The first term prices the harbor decision using only departure information. The second term prices the actual lane against the fastest continuation at that harbor. These are opportunity losses under optimal continuation. They do not promise the courier would recover those amounts after an isolated design change.

**Reliable coverage** counts briefs that succeed in all three tides. With Early the harbor can depend on the revealed tide. With Sealed one harbor must suffice. The run measures reliable coverage separately from average delivery.

## Results

The table fixes the deadline at six ticks. Counts use 216 jobs. The last column reports guaranteed briefs out of 72. See [all 54 commitments](FORECAST.md) and the [observed rows and errors](results.json).

| Timetable | Tide | Optimal V | Best lane at courier harbor W | Courier S | Harbor + lane loss | Gap in points | Guaranteed V / S |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Sailing | Sealed | 204 | 144 | 117 | 60 + 27 | 40.28 | 60 / 6 |
| Dock | Sealed | 204 | 144 | 144 | 60 + 0 | 27.78 | 60 / 30 |
| **Through** | **Sealed** | **204** | **186** | **186** | **18 + 0** | **8.33** | **60 / 42** |
| Sailing | Early | 216 | 144 | 117 | 72 + 27 | 45.83 | 72 / 6 |
| Dock | Early | 216 | 144 | 144 | 72 + 0 | 33.33 | 72 / 30 |
| Through | Early | 216 | 216 | 216 | 0 + 0 | 0.00 | 72 / 72 |

### Where the 18 deliveries went

For **North Light**, the fastest connections via Pine take 7, 5 and 4 ticks across Low, Slack and High. Bell takes 6, 6 and 6. Pine wins on mean duration, $16/3<6$, and loses on deadline coverage, $2/3<1$. On Low tide, Pine’s outer lane takes two ticks to reach the harbor, zero to wait, four to sail and one for the receipt. It arrives on time for everything except the receipt. Every one of the 12 priority combinations misses Low. At departure each brief loses probability $1/3$ across the three tides.

For **Gull Rock**, Pine takes 5, 6 and 6 ticks. Bell takes 5, 5 and 7. Both average $17/3$. Bell comes first in six of the 12 priority combinations and misses High. The tie rule alone explains the remaining six misses.

The primary condition has 186 joint deliveries, 18 optimal-only deliveries, zero courier-only deliveries and 12 joint failures. Of the courier’s 30 failures, 18 contribute to the gap. A failure count alone would overstate the opportunity.

### What changes with information

**A better signal can widen the realization gap even when the agent performs just as well.** At six ticks, Sailing leaves the courier at 117 deliveries when the tide is revealed early. Its first quote ignores the signal. The optimal plan rises from 204 to 216. The gap grows by 12 deliveries. Through lets the same courier use the signal and close the gap at every tested budget.

**An optimal policy can lose a particular job.** With Sailing, Sealed and six ticks, there are 93 optimal-only wins and six courier-only wins. That gives a net gap of 87. A policy must choose the harbor before learning the tide. Taking a hindsight maximum separately for each job would change the benchmark.

### How accurate was the forecast?

Each condition carries equal weight. Signed error is forecast minus observation. MAE is mean absolute error. The largest error is reported in absolute value. All errors below are percentage points. Exact agreement uses integer counts and identities before rounding.

| Forecast | Exact gaps | Mean signed error | MAE | Largest error |
| --- | ---: | ---: | ---: | ---: |
| Frozen choice and cost model | 54 / 54 | 0.00 | 0.00 | 0.00 |
| Always predict zero gap | 30 / 54 | −8.18 | 8.18 | 45.83 |

The zero-gap baseline only forecasts the gap. The full forecast also got every one of the 12 entries in every job row and all aggregate counts right. The grid exhaustively compares conditions on the same underlying jobs. Treating those repeated jobs as independent statistical samples would overstate the evidence.

## Reproduce and audit

Run the [portable verification command](../README.md) from the repository root. It restores the original sealed layout in a temporary directory and checks both the prediction and the audit offline.

- [predict.mjs](predict.mjs) works directly from tabulated prices and deadline inequalities. It never calls the simulator. To reproduce only the prediction, run `node predict.mjs --check` in this `evidence` directory.
- [model.js](model.js) stores costs by boat, constructs quotes at each decision, charges one tick at a time and issues the letter only at the receipt. Each run starts with empty frozen mailboxes. The courier, best continuation and optimal plan get distinct histories.
- [verify.mjs](verify.mjs) reads prices from the written protocol. It constructs all six full tick histories and enumerates each legal contingent plan, independently of the forecast and the simulator’s planning logic. There are $3\times2^3=24$ plans for a sealed departure and $3\times2=6$ for each early departure. The audit requires the original `FREEZE.md`. The linked copy in this directory differs from the sealed input, so use the repository command above.
- [compare.js](compare.js) compares identities and totals separately from gap errors. The [model tests](model.test.mjs) and [verifier tests](verify.test.mjs) deliberately alter a tied lane, hidden information, costs, charges, receipt, mailbox, guarantee counts and other fields. Even errors that preserve totals must be caught.

The audit covered **7,776 departure information sets, 81,648 legal plans, 34,992 histories and 188,154 charged ticks**. Across all three policies there were 28,434 receipts and 6,558 timeouts. The checker verifies recorded histories and final state. It cannot detect an unrecorded transient edit that was later undone. The simulator confines the mailbox replacement to the funded receipt and keeps the register and seal immutable.

**Data format.** Both JSON files list the column names and use the [frozen job order](FREEZE.md#cases-and-endpoints). Each array index is zero-based. The page labels the first job 001 and its letter `post-0`. `harborLossThirds` is measured in thirds. `laneLoss` is in whole deliveries. Totals are counts. The `paired` array is ordered neither, courier only, optimal only, both. `results.json` stores observed rows and totals plus a separate `score` section for the comparison. Full traces are regenerated on demand with `IslandPost.sweep()` in the page or `require('./model.js').sweep()` in Node.

## Scope

This tests [CAPE 11A](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments) for a fully specified rule in a new synthetic task. Exact prediction is possible here because the agent’s ranking, tie behavior, information and costs are known. The independent replay tests the derivation and its implementation. It leaves open how to infer a policy for an unfamiliar model, predict creative quality, or transfer these results to real workflows. No A4 price intervention or live-model trial was run.
