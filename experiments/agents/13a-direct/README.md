# 13A · Direct

[Agent performance](../README.md) · [CAPE 13 series](../../README.md#cape-13) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does guidance improve route selection or stopping?**

Qwen made 47 correct decisions out of 240 with the brief alone, 46 with the frozen core added and 42 with the earlier agent guide added. The predicted gain and both safeguards missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Check task feasibility, 47/46/42 correct decisions per 240 and the failed improvement test.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/13a-direct
```

**Related work** · [13A.2](../13a-2-audit/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
