# 10D · Realization gap

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does adding Swap to Move improve delivery?**

Weighted to the 40,320-order population, delivery rose by 13.46 percentage points. All five predictions held.

**Retrospective extension.** [How often does the user need orders beyond the reach of Move?](../../../research/methodology/workload-mix.md)

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

With those fields, reconstruct weighted delivery, the +13.46 point contrast, interval and all five verdicts.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/10d-realization-gap
```

**Related work** · [10A](../../expression/10a-interfaces/README.md) · [10B](../../expression/10b-freedom/README.md) · [10C](../../reliability/10c-reliability/README.md) · [D02](../../../demonstrations/pattern-foundry/README.md) · [D03](../../../demonstrations/conductor/README.md) · [12D](../12d-competence-window/README.md) · [13E.2](../13e-2-direct-worker/README.md) · [D08](../../../demonstrations/same-agent/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
