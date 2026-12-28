# 10E.2 · Planning

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does a truthful feasibility cue help?**

Contrary to the primary prediction, confirming feasibility reduced solves from 69 to 52 on 200 targets and raised cutoffs from 16 to 80.

[Inspect the paired planning replay](../10e-1-recognition/recognition/README.md) · [Open offline](../10e-1-recognition/recognition/index.html#planning). These are the same observations analyzed in the shared viewer.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Apply actions, count 69 versus 52 solves and check the primary reversal and secondary abstention result.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/10e-2-planning
```

**Cited by** · [05](../../../research/conclusions/05-sufficient-information.md) · [10](../../../research/conclusions/10-limits-of-computation.md) · [11](../../../research/conclusions/11-efficiency-and-effective-intelligence.md) · [15](../../../research/conclusions/15-reasoning-sufficiency.md)

**Related work** · [10E.1](../10e-1-recognition/README.md) · [10F · Original](../10f-original/README.md) · [10F · Replication](../10f-replication/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
