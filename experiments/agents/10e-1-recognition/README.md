# 10E.1 · Recognition

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can Luna separate four-action from five-action orders?**

Balanced accuracy was 63.25% on 400 judgments with eight incomplete answers counted wrong.

[Inspect the shared replay](recognition/README.md) · [Open offline](recognition/index.html). Recognition uses all 400 orders. The planning comparison uses the 200 feasible ones.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Recheck distances and 63.25% balanced accuracy with eight incomplete answers counted wrong.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/10e-1-recognition
```

**Cited by** · [05](../../../research/conclusions/05-sufficient-information.md)

**Related work** · [10E.2](../10e-2-planning/README.md) · [10F · Original](../10f-original/README.md) · [10F · Replication](../10f-replication/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
