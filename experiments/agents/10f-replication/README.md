# 10F · Replication

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does confirmed delivery improve from 2,048 to 8,192 tokens?**

The primary forecast missed. With feasibility confirmed, fresh attempts on 178 targets from 10E.2 yielded 47 solves at 2,048 tokens and 51 at 8,192. Two unverified attempts counted as failures.

The interrupted 10F run touched 22 of the 200 feasible [10E.2 targets](../10e-2-planning/README.md). The replication excluded those 22 and collected new responses on the remaining targets. Transfer to unseen tasks remains open.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Compare eight conditions on 178 targets, including 47 versus 51 confirmed solves and the missed primary forecast.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/10f-replication
```

**Cited by** · [10](../../../research/conclusions/10-limits-of-computation.md) · [15](../../../research/conclusions/15-reasoning-sufficiency.md)

**Related work** · [10E.1](../10e-1-recognition/README.md) · [10E.2](../10e-2-planning/README.md) · [10F · Original](../10f-original/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
