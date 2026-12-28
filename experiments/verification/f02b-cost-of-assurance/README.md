# F02B · The Cost of Assurance

[Verification and maintenance](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can scoped preparation and a deferred preview shorten review while retaining evidence?**

At 32 screens preflight inspected 27 full records instead of 6,410. Both variants still made three full post-edit observations per edit.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Recalculate work across 32 board sizes. Compare first receipt and full-preview timings within the same round. Mock PNGs do not establish rendering speed.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/f02b-cost-of-assurance
```

**Related work** · [F02](../../reliability/f02-single-edit/README.md) · [F06](../../reliability/f06-invisible-change/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
