# E01 · The Entropy of Consequences

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/information/e01-entropy-of-consequences` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive atlas](index.html) · [Next decision](index.html#next) · [Frozen protocol](FORECAST.md) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 3](../README.md)

**An observer who remembers every visible screen can still miss the one fact needed for the next decision.** A display shows 2 twice. Was the second event a lower revision or the instruction to close? When 3 arrives, the first display must advance. The second must stay at 2.

We tested 92,460 orders across two display rules and six sizes. Eleven of twelve frozen criteria held. The one miss led to an exact relationship between the rules. All observations here concern information in a deterministic model. Energy use and agent reasoning effort remain unmeasured.

## Try three comparisons

1. In the [atlas](index.html#atlas), start with eight events, Closing and Uniform. The selected tile **6 · 7** contains 2,520 orders. Compare the two arrival traces, then switch to **Snapshots** to see their timing separate them. **Full audit** gives each order its own tile. Enter a rank to inspect small groups.
2. In [What did we forget?](index.html#next), select **Show the hidden close**. Switch from **Snapshots** to **Value + closed flag** and then choose **Withdraw leader**. A new objective changes which memory suffices.
3. In [The last revision disappears](index.html#proof), move through the paired orders. Change the arrival weights at the top of the page. Open and Closing always agree on publication entropy. Compare the endings and snapshots to see where they disagree.

## The controlled comparison

The display starts blank. Publish each new high immediately. At size $n$, **Open** receives each revision 1 to $n$ once. **Closing** replaces revision $n$ with a close event ×. Events after × still enter the audit, while the display stays fixed. Both rules face every permutation at sizes 3–8. We give each order equal weight or bias the marked event toward earlier or later positions. The marked event is the maximum in Open and × in Closing. Its zero-based position $j$ determines the weights $1$, $2^{n-1-j}$ or $2^j$. We normalize each distribution separately.

Four observers see the final display, the sequence of actual changes, a snapshot after every event, or the complete order. Let $X$ denote the order and $Y$ the requested answer. Group all orders giving exactly the same answer. Each group’s probability is the sum of its members’ probabilities. A larger tile in the atlas represents a more probable answer.

At eight events, uniform inputs carry **15.299 bits** of entropy. Figures below are rounded to three decimal places. Scoring used full precision.

| Observer | Open answers | Closing answers | Open $H(Y)$ | Closing $H(Y)$ | Open $H(X\mid Y)$ | Closing $H(X\mid Y)$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Final value | 1 | 8 | 0.000 | 2.216 | 15.299 | 13.083 |
| Publications | 128 | 128 | 5.237 | 5.237 | 10.062 | 10.062 |
| Snapshots | 1,430 | 626 | 7.910 | 6.230 | 7.389 | 9.070 |
| Full audit | 40,320 | 40,320 | 15.299 | 15.299 | 0.000 | 0.000 |

Closure **increases** uncertainty about the ending, **preserves** uncertainty about the publication sequence and **reduces** uncertainty about the snapshot sequence. Asking whether the system became more predictable requires specifying what the observer has to predict.

### Same input entropy, different consequences

Reversing the weights preserves input entropy. Every order retains a positive probability, so the possible answers also stay fixed. At eight events, the weighted answers change as follows.

| Timing | Input bits | Open publication bits | Closing publication bits | Closing final bits | Closing snapshot bits |
| --- | ---: | ---: | ---: | ---: | ---: |
| Early | 14.262 | 3.203 | 3.203 | 2.324 | 3.347 |
| Late | 14.262 | 5.216 | 5.216 | 0.779 | 7.144 |

An early maximum leaves little opportunity for other records. An early close can leave a blank display or any of several lower endings. The change in publication entropy is **2.013 bits** even though the number of possible publication sequences stays at 128. These weights are deliberate interventions. We have no estimate of the distribution of real arrivals.

## The prediction we missed

**P7 predicted a gain of 0.15–1.10 bits in uniform publication entropy after introducing closure. The measured difference was zero.** We expected the additional possible endings to spread the probabilities of publication sequences more evenly. We overlooked that the sequence itself already identifies the ending.

**Post-run proof.** Replace the highest revision in each Open order with × in the same position. The records before that position coincide. Open publishes $n$ there and can never improve it. Closing freezes without publishing. Let $P$ denote the sequence of actual updates and $u$ the shared sequence before the marked event. Then

$$
P_{\mathrm{open}}=u\mathbin{\|}[n],\qquad P_{\mathrm{closing}}=u.
$$

Deleting the final $n$ from every Open answer gives a Closing answer. Appending it reverses the operation, including when $u$ is empty. The correspondence preserves each group’s mass under **any matched weighting of paired orders**. The two entropies must agree. Equal numbers of groups alone would have been insufficient to prove this.

**Where the missing timing went.** Let $D$ be the whole snapshot history and $J$ the position of the marked event. An Open snapshot trace reveals $J$ when $n$ first appears. Replace its suffix from $J$ onward with the previous value, or blank if $J$ is first, to obtain the Closing trace. Given the Closing trace and $J$, restore that suffix to $n$. Therefore

$$
H(D_{\mathrm{open}})-H(D_{\mathrm{closing}})
=H(J\mid D_{\mathrm{closing}}).
$$

At eight events the difference is **1.681 bits** under uniform weights. The [post-run tests](experiment.test.mjs) check both transformations on 46,230 paired orders and the matching probability masses of 756 publication-group pairs across the three distributions. This proof and the timing identity receive no credit against P7.

## The next decision

For every distinct prefix, try each legal unused event. Separately try withdrawing the current leader on every open, nonempty prefix. Group equal-length prefixes by the selected memory and the same next request. A group is ambiguous if it requires two or more different next display values. Stop a claim of sufficiency at the first counterexample, then count all ambiguous groups. The witness is the shortest, with ties broken lexicographically.

| Memory at eight events, Closing | Ambiguous groups / groups for arrival | Ambiguous groups / groups for withdrawal |
| --- | ---: | ---: |
| Current display | 35 / 379 | 15 / 28 |
| Publications | 201 / 2,689 | 129 / 448 |
| Snapshots | 324 / 6,540 | 232 / 1,429 |
| Current display and closed flag | 0 / 484 | 15 / 28 |
| Full prefix | 0 / 109,600 | 0 / 13,699 |

Each summary partitions the same inputs differently. These counts diagnose ambiguity. They are neither failure rates nor comparable counts of harmed users. A single ambiguous group rules out a guarantee for that summary.

**One extra binary distinction.** Prefixes `2 ×` and `2 1` both show `2 2`. Revision 3 requires 2 and 3 respectively. Even the entire display history leaves them indistinguishable. A controller that already knows the current value must distinguish at least two states in this case. The closed flag suffices for every ordinary arrival. This is a worst-case distinction at a decision, separate from the average 1.681 bits about the position of closure over completed orders.

**Changing the objective.** Now take `3 1` and `3 2`. Both are open, both have displayed `3 3` and both published only 3. Withdraw 3 and the correct answers become 1 and 2. For this one withdrawal, keeping the second-highest revision too would suffice. Repeated withdrawals would need a separate test.

> **What an agent can safely forget depends on the decisions it must still be able to make.**

The first example explains why a small, relevant state can outperform a detailed record of the wrong observable. The second suggests a starting point for [E03](../../../future-freedom/e03-cost-of-forgetting/README.md). E01 compares correctness and uncertainty. The work needed to build and maintain each memory remains a question for [E02](../../e02-cost-of-remembering/README.md).

## Forecast ledger

The [protocol](FORECAST.md) and [numeric bounds](predictions.json) were fixed before the first run. All five checks and six of seven numerical estimates held. The criteria share data and mathematical dependencies. Their pass count supplies no statistical confidence level for CAPE.

| ID | Expected | Observed | Verdict |
| --- | --- | --- | --- |
| P1 | Ordered entropies and entropy plus residual equals input | All 144 readings within tolerance | Held |
| P2 | Mirrored inputs agree in entropy and all supports match | All 12 configurations | Held |
| P3 | Open group counts 1, 128, 1,430 and 40,320. Closing 8 endings, 128 sequences and 40,320 audits | Exact | Held |
| P4 | Silent and regressing controls as specified | Open 0/0 and 5,040/1. Closing 5,040/5,040 and 18,108/13,700, counting endpoints/histories | Held |
| P5 | Guarded arrivals and full-prefix decisions unambiguous. Shortest specified failures at length two | All sizes 4–8 matched | Held |
| P6 | Open publication entropy 5.05–5.40 bits | 5.237 | Held |
| P7 | Closing minus Open publication entropy +0.15 to +1.10 bits | 0 | **Miss** |
| P8 | Closing snapshot count 500–1,250 | 626 | Held |
| P9 | Open late minus early publication entropy 1.60–3.40 bits | 2.013 | Held |
| P10 | Closing early minus late final entropy ≥0.65 bits | 1.545 | Held |
| P11 | Closing snapshots minus publications 0.65–2.20 bits | 0.993 | Held |
| P12 | Closing publications leave 55–70% of input entropy unspecified | 65.77% | Held |

## Verification and reproduction

The [six-input manifest](freeze.sha256) was pinned in [lock.mjs](lock.mjs) and its digest announced before execution at 2026-12-21 22:17:27 UTC. This is a local timestamp without an external timestamping authority. The uniform Open case at size seven reproduces the [earlier S03 example](../../../coordination/s03-growing-repository/README.md). The numerical forecasts use eight events.

- Manifest SHA-256 — `8b6f50944eced45ae58e4fc2c9114c929fb0f4e32921f9ad67c951c15e0f5b70`
- Results SHA-256 — `683b65b69dde8c8277a0a9dd87fcd2d2ee20b8d3986fd2b531add9011bd16348`

[JavaScript](experiment.mjs) walks a tree of prefixes, maintaining two maxima and a closure flag. The [Python audit](verify.py) regenerates permutations independently, computes a maximum for each prefix up to closure and sorts the surviving ranks for withdrawal. It shares no runner or scoring code. It compares 725,748 display snapshots across 92,460 orders, 144 information measurements, 393,040 legal next steps under five summaries (1,965,200 probes), control outcomes, minimal witnesses, verdicts and the browser payload. Counts and records must agree exactly, bit quantities within $10^{-9}$. [Negative tests](audit.test.mjs) alter disposable copies and require specific failures.

In [results.json](results.json), a cell fixes size `n` and mode `open` or `seal`. Each row starts with `n` order digits and ends with `n` snapshots. The middle digits are the actual publications. Digit 0 means × in the input and blank in the display. The `metrics` objects list views in the table order above. The `lost` field measures conditional order entropy given the answer. It does not count physically erased bits.

Open [index.html](index.html) locally. For the optional [browser test](check-page.mjs), [set both `PLAYWRIGHT_ENTRY` and `CHROME_PATH`](../../../../CONTRIBUTING.md#optional-study-toolchains) and run `python3 -B scripts/extended.py E01 --browser` from the repository root. It covers all 144 views, 120 next-decision settings, eight viewport widths and a byte-for-byte JSON download.
