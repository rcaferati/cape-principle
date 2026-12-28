# F01 · The Needle

[Information and memory](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can an agent retrieve eight ordered titles as the board grows?**

Policies matched across three paths. With 32 lists and 256 tokens, paging fit all 45 requests with Studies first and none with it last.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Recount requests within budget by placement and encoding, including 45 versus zero. The archived tokenization stays a measurement.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/information/f01-needle
```

**Related work** · [03](../../budgets/03-overhead/README.md) · [09A](../09a-tokens/README.md) · [09B.1](../09b-1-copy-ranking/README.md) · [F11](../f11-live-needle/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
