# S06.3 · The Cost of Distinct Decisions

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does verification depend on policy count, placement or trust?**

A search over 1,925 assignments and 512 preview subsets per assignment showed how auditing the guard could erase its preview advantage.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Enumerate 512 preview subsets per assignment and compare trusted and audited guards.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s06-3-distinct-decisions
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [09](../../../research/conclusions/09-architecture-of-expression.md)

**Related work** · [S06.1](../s06-1-maintenance/README.md) · [S06.2](../s06-2-interacting-effects/README.md) · [S06.4](../s06-4-finding-evidence/README.md) · [S07](../s07-cost-of-operational-guarantees/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
