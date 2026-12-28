# S08 · The Cascade

[Interacting effects](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can a check stop a stale cascade without losing fresh updates?**

Cutting a branch blocked 40 stale and 40 required writes in paired runs. A screen check preserved all 121 valid writes.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Protocol](evidence/PROTOCOL.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Reconstruct 2,780 replays and compare branch and screen checks.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/coordination/s08-cascade
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [S09](../s09-collision/README.md) · [S10](../s10-feedback-loop/README.md) · [S11](../s11-amplification/README.md) · [S12](../../verification/s12-local-change/README.md) · [S13](../../verification/s13-breaking-point/README.md) · [S14](../../verification/s14-containment/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
