# F10 · The Design Session

[Resource budgets](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does charging the whole session change what reaches approval?**

At 512 shared tokens field edits promoted none of 288 cases and the prepared choice helper promoted all 288. Two predictions missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Recalculate draft and promotion thresholds under shared versus renewed budgets. Helper construction costs were outside the comparison.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/budgets/f10-design-session
```

**Cited by** · [09](../../../research/conclusions/09-architecture-of-expression.md)

**Related work** · [F03](../../expression/f03-composition/README.md) · [F04](../../future-freedom/f04-second-idea/README.md) · [F05](../../future-freedom/f05-revision/README.md) · [F13](../../expression/f13-creative-session/README.md) · [D06](../../../demonstrations/printing-house/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
