# S12 · The Local Change

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**How many facts prove a delayed cache check safe?**

With five writers, changing private routes to shared routes raised the minimum safety proof from one fact to five.

The [decision-cost derivation](../../../research/mathematics/decision-cost.md) compares the price of proofs under different assumptions.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Protocol](evidence/PROTOCOL.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Check 4,085 configurations and the smallest proof under each routing rule.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s12-local-change
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [S08](../../coordination/s08-cascade/README.md) · [S09](../../coordination/s09-collision/README.md) · [S10](../../coordination/s10-feedback-loop/README.md) · [S11](../../coordination/s11-amplification/README.md) · [S13](../s13-breaking-point/README.md) · [S14](../s14-containment/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
