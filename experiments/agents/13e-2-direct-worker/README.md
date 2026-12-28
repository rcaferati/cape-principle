# 13E.2 · Direct worker

[Agent performance](../README.md) · [CAPE 13 series](../../README.md#cape-13) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can a worker without the guide exploit reliable shortcuts?**

Joined delivered 13 of 480 jobs against Single’s 17. The worker realized one of 144 newly affordable opportunities.

## What three commands can reach

Single offers the adjacent swaps `L`, `M` and `R`. Joined adds `LMR` and `RML` as single commands.

Both [menus](../13e-builders/evidence/SCOPE.md) can generate all 24 orders given enough commands. Single needs up to six and Joined up to four. With the worker’s three-command limit and no work charge, Single reaches 15 orders and Joined reaches 23. Neither can reverse `0123` to `3210` in three commands.

With work charges restored, Single can complete 24 of the 40 jobs and Joined 36. Across twelve matched blocks that gives 288 and 432 attainable assignments out of 480. All 144 additional assignments require an order beyond Single’s three-command reach.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

For each menu in each block, pair the 40 success flags with `modelJobs` in the [13E observations](../13e-builders/evidence/observations.json), in order from J01 to J40. The scripted control uses `controlJobs`, which assigns the same IDs to a different ordering of the jobs.

Extract counts give 13 versus 17 and one success on 144 extra opportunities. Paired flags add the 47-delivery baseline.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/13e-2-direct-worker
```

**Related work** · [13E](../13e-builders/README.md) · [13E.3](../13e-3-worker-audit/README.md) · [10D](../10d-realization-gap/README.md) · [12D](../12d-competence-window/README.md) · [D08](../../../demonstrations/same-agent/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
