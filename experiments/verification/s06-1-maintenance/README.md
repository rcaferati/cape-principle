# S06.1 · The Maintenance Task

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can coding agents maintain distributed checks as well as one guard?**

All 12 initial proposals passed unchanged after one preview each. The comparison with grouped edits was retrospective.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Predictions](evidence/predictions.json) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Use verify.py on the projected 240-cell tables to rescore 245,756 held-out schedules each. Compare paired decisions across 12 sessions.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s06-1-maintenance
```

**Cited by** · [01](../../../research/conclusions/01-optimal-interfaces.md) · [09](../../../research/conclusions/09-architecture-of-expression.md)

**Related work** · [S06.2](../s06-2-interacting-effects/README.md) · [S06.3](../s06-3-distinct-decisions/README.md) · [S06.4](../s06-4-finding-evidence/README.md) · [S07](../s07-cost-of-operational-guarantees/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
