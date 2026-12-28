# 12B · Reasoning window

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does report space increase the benefit of alignment?**

The main interaction missed on 96 held-out menus. Only Qwen’s average gain at 512 tokens met its forecast.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Recompute the five-budget interactions and missed primary. The 128-token effect was exploratory.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/12b-reasoning-window
```

**Related work** · [12A](../12a-equal-opportunity/README.md) · [12C](../12c-replication/README.md) · [12D](../12d-competence-window/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
