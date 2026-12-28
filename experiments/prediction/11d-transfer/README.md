# 11D · The Alpine Survey

[Prediction and transfer](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Do predictions transfer?**

The primary transfer forecast missed. The model matched 1,584 of 1,728 choices, yet its mean absolute gap error was 1.48 points against 0.35 for carry-forward.

**Primary test.** Carry-forward error minus model error was −1.13 percentage points with a central 95% resampling interval of [−2.00, −0.35]. Success required at least +1.00 point and a positive lower endpoint. Check the [observed scores](evidence/RESULTS.md), [frozen forecast](evidence/FORECAST.md) and [pre-training design](evidence/DESIGN.md) in that order. The interval varies site weights under the fixed design.

**Retrospective check.** The fitted rule chose the same equipment at all three deadlines for each set of offers in a fixed order. [How much error did that constraint make unavoidable?](../../../research/methodology/architectural-decisions.md#when-the-choice-cannot-change-with-the-deadline)

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Design](evidence/DESIGN.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Findings](evidence/RESULTS.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Rebuild the 1,584 matches among 1,728 choices and compare gap error with carrying the old gap forward.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/prediction/11d-transfer
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [11A](../11a-prediction/README.md) · [11B](../11b-value/README.md) · [11C](../11c-interface/README.md) · [11E](../11e-design/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
