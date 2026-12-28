# 11A · The Island Post

[Prediction and transfer](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can the gap be forecast when the policy is known?**

All 11,664 jobs matched the model. Earlier information could raise the attainable score without changing delivery.

In the primary condition, the courier completed 186 of 216 jobs. The optimum was 204. The shortfall of 18 deliveries (8.33 percentage points) matched the [forecast](evidence/FORECAST.md).

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Pre-run record](evidence/FREEZE.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Inspect all 11,664 predictions, including a larger gap at unchanged delivery.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Use the command below from the repository root. It restores the original `FREEZE.md` in a temporary folder before checking the forecast and the results. The [study notes](evidence/README.md#reproduce-and-audit) describe the original layout. From the `evidence` folder, `node predict.mjs --check` can reproduce the forecast alone. Running `node verify.mjs` there fails the seal check on the linked copy of the protocol.

```sh
node scripts/contribution.mjs test experiments/prediction/11a-prediction
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [07](../../../research/conclusions/07-timing-of-information.md)

**Related work** · [11B](../11b-value/README.md) · [11C](../11c-interface/README.md) · [11D](../11d-transfer/README.md) · [11E](../11e-design/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
