# E05 · The Physical Machine

[Energy and measurement](../README.md) · [Energy series](../../README.md#energy) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Do fewer comparisons save energy per verified trace?**

On one machine, carrying the running maximum used less estimated process CPU energy per verified trace in all 48 pairs. P12 and P13 missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Recalculate the per-trace comparisons, medians and misses P12–P13, conditional on the recorded measurements. Recollection and settings stability cannot be established from the projection.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/energy/e05-physical-machine
```

**Cited by** · [03](../../../research/conclusions/03-better-representations.md)

**Related work** · [E06](../e06-intelligent-machine/README.md) · [E07A](../e07a-retrospective-frontier/README.md) · [E07B](../e07b-prospective-frontier/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
