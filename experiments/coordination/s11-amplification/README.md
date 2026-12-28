# S11 · The Amplification

[Interacting effects](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**How do overlap, order and receipt scope affect duplicates?**

With 32 shared stores, remembering only the last store yielded zero or 32 duplicates depending on order.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Protocol](evidence/PROTOCOL.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Compare 9,220 matched cases and reconstruct the order-dependent counts at 32 stores.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/coordination/s11-amplification
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [S08](../s08-cascade/README.md) · [S09](../s09-collision/README.md) · [S10](../s10-feedback-loop/README.md) · [S12](../../verification/s12-local-change/README.md) · [S13](../../verification/s13-breaking-point/README.md) · [S14](../../verification/s14-containment/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
