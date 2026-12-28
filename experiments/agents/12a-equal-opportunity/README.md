# 12A · Equal opportunity

[Agent performance](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does aligning labels help with one-token choices?**

All three scripted checks held. Both model predictions missed on the 120 menus.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Observations](evidence/observations.json) · [Independent check](evidence/verify.py)

Check menu solutions, 720 scripted decisions and the two missed model forecasts from 960 coded choices.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/agents/12a-equal-opportunity
```

**Related work** · [12B](../12b-reasoning-window/README.md) · [12C](../12c-replication/README.md) · [12D](../12d-competence-window/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
