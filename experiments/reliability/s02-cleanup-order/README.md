# S02 · The Cleanup Order

[Reliable execution](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Which cleanup rules preserve the live owner’s setting?**

Clearing to default preserved 12 of 48 histories. Tracking live panels preserved all 48.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Compare all five policies over 48 cases. Larger layouts use two orders only.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/s02-cleanup-order
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [06](../../../research/conclusions/06-correctness-and-history.md)

**Related work** · [S01](../s01-late-reply/README.md) · [S09](../../coordination/s09-collision/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
