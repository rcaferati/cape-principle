# 12D · Competence window

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does the 512-token gain replicate, and does order matter?**

At 512 tokens across 384 fresh menus alignment added 15.89 points for Qwen and 6.77 for SmolLM2. Three SmolLM2 predictions missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Reconstruct six comparisons and eight decisions on 384 menus, including three SmolLM2 misses.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/12d-competence-window
```

**Related work** · [12A](../12a-equal-opportunity/README.md) · [12B](../12b-reasoning-window/README.md) · [12C](../12c-replication/README.md) · [10D](../10d-realization-gap/README.md) · [13E.2](../13e-2-direct-worker/README.md) · [D08](../../../demonstrations/same-agent/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
