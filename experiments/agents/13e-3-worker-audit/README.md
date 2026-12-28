# 13E.3 · Worker audit

[Agent performance](../README.md) · [CAPE 13 series](../../README.md#cape-13) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does a separate route audit help on the same jobs?**

With up to 512 tokens for the audit, Joined delivered 7 of 480 jobs and Single 1 of 480. The five-point forecast missed. Across five menus, deliveries fell from 47 to 14 per 2,400 assignments. Total compute is uncertain.

The audit changed the prompt, added a second pass and increased the output allowance. The comparison measures that procedure as a whole. The five-menu total includes two negative controls. The [restart](evidence/SCOPE.md) left the cost of work in progress unknown.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

For each menu in each block, pair the 40 success flags with `modelJobs` in the [13E observations](../13e-builders/evidence/observations.json), in order from J01 to J40. The scripted control uses `controlJobs`, which assigns the same IDs to a different ordering of the jobs.

Recompute 14 versus 47 deliveries and the Joined–Single reversal. The five-point target still failed.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/13e-3-worker-audit
```

**Related work** · [13E](../13e-builders/README.md) · [13E.2](../13e-2-direct-worker/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
