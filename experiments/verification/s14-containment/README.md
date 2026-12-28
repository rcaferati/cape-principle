# S14 · The Containment

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**How does a shared guard affect fault reach and review cost?**

On the same 121-node cascade, a faulty local rule caused one forbidden write. A faulty shared rule caused 121.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Protocol](evidence/PROTOCOL.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Trace the one-versus-121 cascade and recompute how possible bypasses change review cost.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s14-containment
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [08](../../../research/conclusions/08-concentration-of-responsibility.md)

**Related work** · [S08](../../coordination/s08-cascade/README.md) · [S09](../../coordination/s09-collision/README.md) · [S10](../../coordination/s10-feedback-loop/README.md) · [S11](../../coordination/s11-amplification/README.md) · [S12](../s12-local-change/README.md) · [S13](../s13-breaking-point/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
