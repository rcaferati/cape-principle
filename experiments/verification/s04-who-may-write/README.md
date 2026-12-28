# S04 · Who May Write?

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does a shared permission check reduce work or widen a fault’s reach?**

A single shared omission affected 13,068 cases. Each complete design made 282,240 checks with seven writers.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Reconstruct permitted maxima and count the 13,068 cases affected by the shared omission.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s04-who-may-write
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [08](../../../research/conclusions/08-concentration-of-responsibility.md) · [15](../../../research/conclusions/15-reasoning-sufficiency.md)

**Related work** · [S03](../../coordination/s03-growing-repository/README.md) · [S05](../../information/s05-next-decision/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
