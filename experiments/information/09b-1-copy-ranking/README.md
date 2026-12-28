# 09B.1 · Copy and ranking

[Information and memory](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does representation change copying or ranking?**

With a 256-token cap, GPT-6 Luna ranked 12 of 12 cases correctly from ordered strings, 10 from title layers, 10 from rows and 6 from the whole list. The inputs differed in ordering and selection as well as length.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Retally all 192 decisions including cutoffs, paired wins and losses. The comparison cannot isolate volume alone.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/information/09b-1-copy-ranking
```

**Related work** · [03](../../budgets/03-overhead/README.md) · [09A](../09a-tokens/README.md) · [F01](../f01-needle/README.md) · [F11](../f11-live-needle/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
