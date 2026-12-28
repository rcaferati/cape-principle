# 09A · Tokens

[Information and memory](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**How much text accompanies the same titles?**

Across 45 eight-title selections the full Studies list averaged 51,263 tokens against 139.6 for projected strings under o200k_base.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Recompute 45 eight-title selections and the 51,263 versus 139.6 token means. Retokenizing the originals requires private inputs.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/information/09a-tokens
```

**Related work** · [03](../../budgets/03-overhead/README.md) · [09B.1](../09b-1-copy-ranking/README.md) · [F01](../f01-needle/README.md) · [F11](../f11-live-needle/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
