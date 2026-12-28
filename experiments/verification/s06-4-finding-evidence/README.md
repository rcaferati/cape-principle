# S06.4 · The Cost of Finding the Right Evidence

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can agents find the best evidence when preview menus or layouts change?**

Calibration only. The 18 calibration cases can be checked. None of the proposed 72 behavioral sessions ran.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Study notes](evidence/README.md) · [Plan](evidence/PLAN.md) · [Independent check](evidence/verify.py)

Check 18 calibration cases, menu coverage and the nine strategies. Agent choices remain unobserved.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s06-4-finding-evidence
```

**Related work** · [S06.1](../s06-1-maintenance/README.md) · [S06.2](../s06-2-interacting-effects/README.md) · [S06.3](../s06-3-distinct-decisions/README.md) · [S07](../s07-cost-of-operational-guarantees/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
