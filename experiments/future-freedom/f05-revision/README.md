# F05 · The Revision

[Future freedom](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can undo preserve unrelated decisions at every published step?**

Both stacks ended correctly in 512 orders. Public replay protected every step in one order and private replay in all 512 under atomic publication. P6 missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Count final and continuous success under the atomic private-publication assumption. Retain the P6 miss.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/future-freedom/f05-revision
```

**Cited by** · [06](../../../research/conclusions/06-correctness-and-history.md) · [10](../../../research/conclusions/10-limits-of-computation.md)

**Related work** · [F03](../../expression/f03-composition/README.md) · [F04](../f04-second-idea/README.md) · [F10](../../budgets/f10-design-session/README.md) · [F13](../../expression/f13-creative-session/README.md) · [D06](../../../demonstrations/printing-house/README.md) · [X02](../x02-reversibility/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
