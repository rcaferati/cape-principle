# 12C · Replication

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does the 128-token effect repeat?**

At 128 tokens all four alignment forecasts missed on 192 fresh menus. Qwen gained 3.65 points and SmolLM2 lost 1.56.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Check exclusions, 1,536 outcomes and all four forecast misses.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/12c-replication
```

**Related work** · [12A](../12a-equal-opportunity/README.md) · [12B](../12b-reasoning-window/README.md) · [12D](../12d-competence-window/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
