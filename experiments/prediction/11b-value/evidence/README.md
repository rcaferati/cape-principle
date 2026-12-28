# CAPE 11B · The Print Room

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/prediction/11b-value` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive visualization](index.html) · [Protocol](FREEZE.md) · [Frozen forecast](FORECAST.md) · [Results](results.json) · [Independent checker](verify.mjs)

**Can an agent estimate every option more accurately and still choose a worse one?** Yes. On Laid paper, each absolute error fell by half. The agent switched from a press worth 80 stamps to one worth 70. Across the full workload the same change improved average delivery. Both results were predicted before the first sheet ran.

## Replay the decision

Open [index.html](index.html) directly from this checkout. It runs offline. The stamps are printer emblems. Each press gets the same job. The page regenerates every outcome and compares it with the frozen forecast. The independent Node audit is separate.

- On **Laid**, alternate **Fresh only** and **Equal mix**. Then select the Laid example and move the slider from 34% to 35% Rub. The green and red ranking lines cross.
- On **Vellum** at 50%, all three estimates miss and the order is exactly right.
- On **Glassine** at 50%, A and B both look worth 73. Put B before A in the tie order. The actual value rises from 60 to 84. On **Bristol** at 0%, the true winner ranks third, so reversing the tie alone cannot recover everything.
- On **Rag** at 100%, C wins. B and C both average 79. Under ABC, B is the first optimal press. Choosing C costs nothing on average, yet its worst yield is 74 against B’s 75.
- Open the [workload chart](index.html#sweep) and compare 52% with 85%. Inspect Mulberry. The [verification section](index.html#audit) compares the analytical prediction with the first-move baseline.

## What changed

This is a [CAPE 11B](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments) experiment on one decision. The agent always chooses the largest displayed value and settles ties in order. Each sheet of 100 stamps gets **three ticks** to print, cure and inspect. No switching or retries. The only intervention is the weight the interface assigns to two available cues. All offers, final payoffs, priority orders, curing conditions and budgets stay fixed.

**Fresh** counts initial marks. **Rub** counts marks left on a sacrificial proof after a dry rub. The agent sees each press label and those two numbers in order. It has no access to the reserve pigment, future cure, actual scores or past jobs. The agent values press $a$ at

$$
\widehat Q_w(a)=(1-w/100)F_a+(w/100)R_a,\qquad w\in\{0,\ldots,100\}.
$$

Curing removes the vulnerable marks and develops a reserve. For each press, the three final yields are $R+L-D$, $R+L$ and $R+L+D$. The hidden conditions are equally weighted and enumerated exhaustively. Actual value is their mean, $Q=R+L$. A benchmark with knowledge of the payoff law must choose one press before the cure. The cost of calculating estimates and the benchmark lies outside the three-tick execution budget.

Given the chosen press $a_w$, the score $S=Q(a_w)$, the attainable optimum $V=\max_a Q(a)$ and the realization gap $G=V-S$ all use the same unit of expected verified stamps per 100. Each stamp equals one percentage point of yield. A separate guarantee compares $\min_z T(a_w,z)$ against $\max_a\min_z T(a,z)$, where $T$ is the inspected count for cure $z$.

## Fixed comparison and observed results

The primary comparison was **0% versus 50% Rub** on six presentation orders for each of nine paper stocks. The baseline always chooses the largest Fresh count. Each weight has 54 decisions, 162 estimates and 156 comparable pairs. Six pairs have equal true means and cannot be inverted. We resolve estimated ties by presentation order.

| Measure | Fresh only | Equal mix |
| --- | ---: | ---: |
| Mean absolute valuation error | 18.89 | 10.76 |
| Reversed strict pairs | 69 / 156 | 27 / 156 |
| Disagreement with first optimal press | 30 / 54 | 18 / 54 |
| Strictly inferior choices | 30 / 54 | 15 / 54 |
| Mean loss per inferior choice | 41.10 | 9.60 |
| Total expected loss across 54 briefs | 1,233 | 144 |
| Mean attainable yield | 87.11 | 87.11 |
| Mean realized yield | 64.28 | 84.44 |
| **Mean realization gap** | **22.83** | **2.67** |
| Mean worst-cure yield of the chosen press | 58.67 | 79.39 |
| Mean best guaranteed yield | 80.78 | 80.78 |

The unconditional gap is the fraction of strictly inferior choices multiplied by the average severity of those mistakes, when any exist. Under the equal mix this is $(15/54)\times9.6=144/54$. Three further choices disagree with the first optimal press at no cost to the mean. The 20.17-point reduction uses unrounded counts.

### How smaller errors can flip the winner

On the designated Laid brief the actual means stay fixed.

| Press | Actual | Fresh estimate | Signed error | Equal mix estimate | Signed error |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 80 | 100 | +20 | 70 | −10 |
| B | 70 | 84 | +14 | 77 | +7 |
| C | 38 | 66 | +28 | 52 | +14 |

Let $e_a=\widehat Q(a)-Q(a)$. The estimated advantage of A over B is the true margin plus the difference in signed errors.

$$
\widehat Q(A)-\widehat Q(B)=10+e_A-e_B.
$$

Fresh gives $10+20-14=16$. Equal weighting gives $10-10-7=-7$. Every absolute error halves, while the relative error between the two leaders grows enough to reverse the decision. The estimated margin is $16-0.46w$. At 34% it is +0.36. At 35% it is −0.10. The gap jumps from zero to ten.

### What the full sweep revealed

The 101 integer settings were fixed in advance. The comparisons below are **follow-up readings** of the sweep. They describe these constructed tasks.

| Rub weight | Mean valuation error | Reversed pairs | Inferior choices | Total loss | Mean gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| 52% | 10.59 | 24 | 12 | 72 | 1.33 |
| 85% | 9.21 | 18 | 18 | 168 | 3.11 |

**A valuation can improve in accuracy and ordering while losing more value at the decision that matters.** The minimum gap occurs at 51–53%. The lowest valuation error occurs at 85%. The fewest inversions occur from 65% to 89%. At 85%, the gap is exactly $168/72=7/3$ times the gap at 52%.

- Wove and Glassine together correct 12 reversals between lower presses. The winner remains B on both papers.
- Mulberry introduces six reversals at the top. The agent chooses C, worth 78, over B, worth 94. Six orders times 16 stamps account for **all 96 additional lost stamps**.
- Rag switches between two true winners. Its worst-cure yield changes even though its mean stays fixed.

These examples suggest a design test. When changing the information an interface emphasizes, record which choices move, how often they become inferior and the actual consequence of each change. A general recommendation about cue weights, agent intelligence or creative quality would require separate evidence.

## Prediction accuracy

The frozen [analytical model](predict.mjs) predicts the agent’s estimates, full ranks, choices, outcomes and losses. Its accuracy is a different question from the accuracy of the agent’s own estimates. As a naive predictor, the Fresh rule forecasts that the agent will always repeat its first-move choice and corresponding gap. As a policy, it also supplies the 0% benchmark above.

| Predictor across all weights | Wrong press | Wrong gap | Mean signed gap error | Mean absolute gap error | Largest absolute error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen model | 0 / 5,454 | 0 | 0 | 0 | 0 |
| Repeat Fresh | 3,105 / 5,454 | 3,105 | +15.07 | 16.92 | 69 |

Signed error is predicted minus observed. Absolute errors are taken per brief before averaging. At 50%, the Fresh baseline predicts 39 wrong presses, with a signed gap error averaging +20.17 and a mean absolute gap error of 22.83. Each setting repeats the same constructed briefs. These counts do not represent independent draws from a population of real agents.

## Reproduce and verify

The protocol, predictor, [exact predictions](predictions.json) and readable forecast were locked at 12:01:21 UTC on 21 December 2026. The SHA-256 fingerprint of [freeze.sha256](freeze.sha256) was recorded in the conversation before the first trial. This local commitment has no external timestamp authority.

```text
08a74da1b0ff346cefcbd3a0e62b9dee83b8720cc95ca47ac0e29951485402be
```

Run the [portable verification command](../README.md) from the repository root to check the frozen inputs, replay the experiment and run both test suites offline.

1. [lock.mjs](lock.mjs) pins the manifest. The [runner](experiment.mjs) verifies all four inputs and reproduces both forecast files byte for byte before executing.
2. [model.js](model.js) commits the choice from the two visible cues. It prints, cures and counts each sheet position by position using a separate inventory organized by press. The three press runs under each cure include both unchosen alternatives. Every sheet gets its own receipt.
3. [verify.mjs](verify.mjs) parses the published paper recipes, counts how many offers outrank each press and reconstructs every cell independently. It checked **49,086 executions**, including **16,362 chosen outcomes**, **147,258 ticks**, **49,086 receipts** and **9,817,200 fresh and cured positions**. Its inputs are the protocol and observed histories. It checks the recorded actions and state, with no claim to detect unrecorded transient events.
4. [compare.js](compare.js) rejects any mismatched row or aggregate. [Scoring tests](model.test.mjs) and [verifier tests](verify.test.mjs) cover tampered inputs, tied identities, altered losing ranks, errors canceling in the mean, extra observations, missing charges, misplaced marks, wrong receipts and a changed reference.

**Reading the data.** In each JSON file, `columns` names the row fields. Weight is the panel index. Row index is `6 × stock index + order index` from the zero-based `names` and `orders` lists. Value arrays use physical ABC order. The `100` suffix indicates hundredths. Totals are raw sums. In results, `score.comparisons[w].errors[i]` uses `score.errorColumns` for the signed and absolute errors on brief i. To replay the exact histories for a row, use `require('./model.js').brief(weight, stockIndex, orderString)` in Node from this `evidence` directory.

The interactive page uses the sibling [CAPE stylesheet](../../../../docs/series/adversarial/journal.css). Keep that file in place when copying the study. This experiment leaves 11C–11E, the bookbinding price changes and live-model generalization open.
