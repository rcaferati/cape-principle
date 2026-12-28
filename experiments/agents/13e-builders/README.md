# 13E · Builders

[Agent performance](../README.md) · [CAPE 13 series](../../README.md#cape-13) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can guidance help Qwen build tools for a second worker?**

Of 36 builds, three were rejected. Across 480 jobs per condition, the worker delivered 1 when the builder received the brief alone, 2 with the frozen core added and 1 with the earlier agent guide added. The gain and protection criteria missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Retally 1/2/1 deliveries per 480 assignments. Three rejected builds contributed 120 failures without worker calls.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/13e-builders
```

**Related work** · [13E.2](../13e-2-direct-worker/README.md) · [13E.3](../13e-3-worker-audit/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
