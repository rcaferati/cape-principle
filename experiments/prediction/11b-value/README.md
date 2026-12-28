# 11B · The Print Room

[Prediction and transfer](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can smaller errors lead to a worse decision?**

Halving every valuation error on one paper lowered the value of the selected option from 80 to 70.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Pre-run record](evidence/FREEZE.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Halve every valuation error in the specified case and recover the change from 80 to 70.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/prediction/11b-value
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [11A](../11a-prediction/README.md) · [11C](../11c-interface/README.md) · [11D](../11d-transfer/README.md) · [11E](../11e-design/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
