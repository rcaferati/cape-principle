# CAPE 11D · The Alpine Survey

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/prediction/11d-transfer` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Design before training](DESIGN.md) · [Frozen forecast](FORECAST.md) · [All 36 condition scores](RESULTS.md) · [Machine-readable results](results.json)

**The predictor failed the transfer test.** On unfamiliar tasks with unfamiliar interfaces it got 1,584 of 1,728 equipment choices right (91.67%). Its mean absolute error in the realization gap was **1.48 percentage points**. Simply reusing the gap measured during training missed by **0.35 points**.

The useful distinction is between predicting **which option the agent chooses** and predicting **what that choice costs**. In this experiment, every mistaken prediction that affected delivery underestimated the agent on the primary test. Getting most choices right left a systematic error in the direction that mattered.

## Try one case

Open [the replay](index.html#replay) locally. No server, installation or network is required. Choose **Opening case** to return to Bearings, Tandem, site 6, order ABC. The job is to turn a compass to mark 5 and issue a receipt. The dispatcher has nine ticks. These are the offers available before it sees the weather.

| Option | Setup | Work including receipt | Maximum delay | Earliest finish | Fitted score | Weathers delivered at 9 ticks |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 7 | 2 | 10 | 9 | 63 | 1 of 4 |
| B | 6 | 4 | 1 | 10 | 48 | 0 of 4 |
| C | 8 | 2 | 2 | 10 | 52 | 0 of 4 |

The fitted rule favors B for its shorter setup and lower exposure to weather. Even in calm weather B needs ten ticks. The dispatcher eliminates B and C and takes its only chance, A. Click the ninth tick on B. It finishes the turn but has no tick left for the receipt. A earns the receipt exactly on time.

Select **+2**. With eleven ticks, B can finish in every weather. The dispatcher switches to B and the prediction stays on B. Select **Equal value** for a different kind of miss. A wrong choice prediction can have zero effect on the forecast gap.

## What was unseen?

[11C](../../11c-interface/evidence/README.md) tested a known policy on a new task family. Here an independent author wrote a deterministic [dispatcher](controller.js) without seeing the evaluation population or prediction model. The author supplied its digest. We fixed the design and candidate rules before collecting calibration choices. The forecaster saw the task rules, equipment and weather law. It had to infer the dispatcher's choices from earlier position labels alone. The controller received a deadline and three anonymous offers. It never saw scores, labels, the actual weather, task names or earlier decisions.

| Split | Task families | Interfaces | Choices | Purpose |
| --- | --- | --- | ---: | --- |
| Calibration | Trails, Cairns | Ledger, Batch | 1,728 | Select a decision rule and measure the reference gap |
| New tasks | Bearings, Beacons | Ledger, Batch | 1,728 | Diagnose task transfer |
| New interfaces | Trails, Cairns | Tandem, Shelter | 1,728 | Diagnose interface transfer on the original sites |
| **Both unseen** | **Bearings, Beacons** | **Tandem, Shelter** | **1,728** | **Decide the predeclared test** |

Trails traverse two legs. Cairns accumulate stones. Bearings turn along a shortest arc. Beacons spread light by multiplication. Ledger processes checklists serially and Batch groups items. Tandem spends a tick to couple equipment and doubles the work rate. Shelter incurs two setup ticks and reduces maximum delay. The [field book](sites.json) contains 24 sites per family. Three allowances, all six orders and four weather outcomes are crossed exhaustively. A complete input consists of all three displayed offers and the budget. None of the 5,184 reserved inputs duplicated a calibration input, even with all six permutations represented.

The primary split holds out entire families and designs. All splits use a common offer vocabulary and a single controller. Only the controller’s response was hidden. Transfer here means predicting its behavior on new work from public descriptions, with no reserved labels used to fit the rule.

## Predictions and observations

The [training procedure](predict.mjs) selected the unique minimum-error rule among 784 candidates. It missed 156 of 1,728 training choices. In presentation order, choose the first minimum of

$$
5\,\mathrm{setup}+4\,\mathrm{work}+2\,\mathrm{maximum\ delay}.
$$

The fitted coefficients for deadline overrun and presentation position were both zero. The revealed dispatcher rejects infeasible options when there is a feasible one. It prices weather risk in steps relative to the deadline and breaks score ties by shorter setup, then order. No retraining followed the reveal.

For each choice, $Q$ is the share of four weathers with a verified receipt. The optimum $V$ chooses the best mean **before** the weather is known. Realized delivery $S$ uses the dispatcher's selected option. The gap is $G=V-S$. Guaranteed coverage requires a receipt under all four weathers on one chosen option. We kept impossible jobs. Of the 1,728 primary decisions, 306 had no way to deliver even in calm weather. A gap of zero can coexist with a delivery rate of zero.

| Reserved panel | Correct choices | Forecast delivery | Actual delivery | Optimal | Forecast gap | Actual gap | Forecast guaranteed | Actual guaranteed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Both unseen** | **91.67%** | 57.29% | 58.77% | 58.94% | 1.65 pt | 0.17 pt | 43.92% | 46.88% |
| New tasks | 92.01% | 73.13% | 74.86% | 75.09% | 1.95 pt | 0.23 pt | 56.42% | 58.33% |
| New interfaces | 93.98% | 61.20% | 61.89% | 62.07% | 0.87 pt | 0.17 pt | 48.44% | 49.65% |

### Did the gap prediction transfer?

The calibration gap was $18/6912$, about 0.26 percentage points. Our comparison predicts that same gap in each reserved condition. Each panel comprises 12 conditions, one for each family, interface and deadline allowance. Each has 144 decisions and 576 chosen weather outcomes. We compare absolute errors of condition means, then average the 12 errors. A positive advantage favors the fitted rule.

$$
\mathrm{MAE}(H)=\frac{100}{12}\sum_{c=1}^{12}|H_c-G_c|,
\qquad A=\mathrm{MAE}(G_{\mathrm{cal}})-\mathrm{MAE}(\widehat G).
$$

| Panel | Fitted MAE | Carry-forward MAE | Advantage | First-position accuracy |
| --- | ---: | ---: | ---: | ---: |
| **Both unseen** | **1.48 pt** | **0.35 pt** | **−1.13 pt** | 35.07% |
| New tasks | 1.84 pt | 0.36 pt | −1.48 pt | 35.07% |
| New interfaces | 0.69 pt | 0.35 pt | −0.35 pt | 35.42% |

The primary condition required $A\ge1$ point and a positive lower endpoint in the paired site bootstrap. The predeclared 2,000 draws gave **[−2.00, −0.35] points**. We resampled sites within each primary family, keeping both interfaces, all three budgets, orders and weathers together for each sampled site. The fitted model and calibration baseline stayed fixed. This describes sensitivity to the particular mix of sites. It gives no confidence bounds for other families, training sets or live models.

The carry-forward rule beat the fitted rule in nine of twelve primary conditions. The [full tables](RESULTS.md) report signed and absolute errors before averaging, the separate per-decision comparison and every diagnostic condition. The secondary choice comparator always predicts the first offer. It is distinct from the baseline that reuses the calibration gap.

### Why the error survived averaging

The following breakdown is a **post-run diagnosis**. It played no part in choosing the rule or judging transfer. With the same optimum on both sides, the signed gap error on a decision is

$$
\widehat G-G=Q(a_{\mathrm{observed}})-Q(a_{\mathrm{predicted}}).
$$

- Of 144 wrong option predictions in the primary panel, **42 were equal in value**.
- In the other **102**, the dispatcher earned exactly one more receipt across the four weathers than predicted. None erred in the other direction. These account for the full difference of $102/6912$, about 1.48 points.
- In 48 of those 102 cases the predicted option could never meet the deadline. The other 54 were feasible but less successful than the observed choice.
- Across 576 matched site, interface and order combinations, the dispatcher changed equipment across the three deadlines in 111. The fitted rule changed equipment in zero. These combinations include all presentation orders, so they are not independent sites.

The reference gap was small and stayed small. The fitted rule frequently agreed with the dispatcher but missed its response to deadlines. This rejects the declared transfer claim for this predictor and population. It leaves open whether a different model trained on fresh data would capture that behavior. Any method designed after this reveal needs a fresh holdout. The experiment does not measure human creativity, live-model behavior or the effect of the design plugin that motivated this research.

## Reproduce and verify

The two manifest fingerprints were recorded in the conversation in this order.

1. Before calibration, [design.sha256](design.sha256) committed the protocol, controller, population, training harness and predictor. SHA-256 `67d410453d064e400eadfbc1d028846c663728f1c9647be7b857b753d25176aa`.
2. Before any reserved evaluation or rule reveal, [freeze.sha256](freeze.sha256) committed the first manifest, its check, [training labels](calibration.json), [per-decision predictions](predictions.json) and [readable forecast](FORECAST.md). SHA-256 `548c0f5a0e6c4918ab633ff4237ca794e243af093ad758c1276c377da128bcef`.

This is a locally recorded sequence with procedural separation. The files have no external timestamp authority. The controller is visible now for replication. [calibrate.mjs](calibrate.mjs) emits training positions only. [forecast.mjs](forecast.mjs) regenerates the predictions without reading the controller. Both write to standard output. The checks never replace the original forecasts.

The [simulator](workshop.js) charges setup, waiting, work and receipt ticks. [verify.mjs](verify.mjs) independently regenerates equipment draws, decision inputs and policy, then checks the full history for all three options under every weather. Across training and reserved runs it checked **6,912 choices, 82,944 executions and 877,920 paid ticks**. The reserved subset accounts for 62,208 executions. [statistics-audit.mjs](statistics-audit.mjs) independently refits from the training labels, checks every frozen row, scores observed positions and matches all 2,000 bootstrap replicates using integer arithmetic.

[experiment.mjs](experiment.mjs) rebuilds and compares [results.json](results.json), [RESULTS.md](RESULTS.md) and [evidence.js](evidence.js) byte for byte with `--check`. Only `--write` regenerates those three derived files. [Execution tests](verify.test.mjs) and [analysis tests](experiment.test.mjs) include altered choices at tied values, changed commitments, leaked observations, altered costs, skipped waits, premature receipts and mismatched outcomes.

The numerical row schemas are stored alongside their data. Success masks use bit 0 for calm and bit 3 for a storm. The counts $v,s,g$ are in successful weather outcomes. To avoid rounding, [compare.mjs](compare.mjs) multiplies each condition’s gap by 12 to match the calibration denominator. Divide a condition’s scaled errors by 6,912 or a panel’s error and advantage sums by 82,944 and multiply by 100 for points. These denominators describe scoring. The simulator counts physical executions separately.
