# F02 · The Single Edit

[Reliable execution](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does checking the final board protect other layers throughout one edit?**

Across 3,072 cases a final comparison missed two types of temporary change. All eight offline predictions held.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Compare acceptance against each guarantee and count temporary violations and bypasses.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/f02-single-edit
```

**Related work** · [F02B](../../verification/f02b-cost-of-assurance/README.md) · [F06](../f06-invisible-change/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
