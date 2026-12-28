# 13A.2 · Audit

[Agent performance](../README.md) · [CAPE 13 series](../../README.md#cape-13) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does a 512-token audit change the guide’s effect?**

With up to 512 tokens for an audit, Qwen made 49 correct decisions out of 240 with the brief alone, 46 with the frozen core added and 40 with the earlier agent guide added. The predicted gain and both safeguards missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Recompute equal totals of 135/720, 35 fewer deliveries, 35 more correct stops and the corrected interaction.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/13a-2-audit
```

**Related work** · [13A](../13a-direct/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
