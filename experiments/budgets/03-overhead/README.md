# 03 · Overhead

[Resource budgets](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does reading more titles change incidental work?**

The original 12,276 reads returned the requested strings. The anonymous replay checks the overhead. Mean extra row scans doubled from 28 to 56 when the selection grew from four titles to eight.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Recover both excess-scan counts for all 4,092 selections. Correct extraction on the archived source files remains a reported observation.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/budgets/03-overhead
```

**Related work** · [09A](../../information/09a-tokens/README.md) · [09B.1](../../information/09b-1-copy-ranking/README.md) · [F01](../../information/f01-needle/README.md) · [F11](../../information/f11-live-needle/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
