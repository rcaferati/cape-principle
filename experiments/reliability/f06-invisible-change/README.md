# F06 · The Invisible Change

[Reliable execution](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can a matching image hide broken avatar overrides or inheritance?**

Of 601 pixel matches, 300 failed the fuller contract for editability and inheritance.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Recount the 300 contract failures among 601 visual matches and compare probe detection. The pixels remain private.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/f06-invisible-change
```

**Related work** · [F02](../f02-single-edit/README.md) · [F02B](../../verification/f02b-cost-of-assurance/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
