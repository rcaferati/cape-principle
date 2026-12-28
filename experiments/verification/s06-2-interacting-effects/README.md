# S06.2 · The Cost of Interacting Effects

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Do extra writers or fewer previews change the advantage of a guard?**

All 96 submissions passed. Shorter edits with a shared guard did not raise the observed pass rate.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Predictions](evidence/predictions.json) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Check the controls and regrade 490 held-out histories per trace. Recompute the ceiling across 96 assignments and report the token comparison separately.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s06-2-interacting-effects
```

**Cited by** · [01](../../../research/conclusions/01-optimal-interfaces.md) · [09](../../../research/conclusions/09-architecture-of-expression.md) · [11](../../../research/conclusions/11-efficiency-and-effective-intelligence.md)

**Related work** · [S06.1](../s06-1-maintenance/README.md) · [S06.3](../s06-3-distinct-decisions/README.md) · [S06.4](../s06-4-finding-evidence/README.md) · [S07](../s07-cost-of-operational-guarantees/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
