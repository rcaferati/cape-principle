# 07 · Interaction

[Resource budgets](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Do joint gains multiply?**

At 50 units, the original covered 17 packet sizes. The agent alone reached 20 with 60% less search, the interface alone reached 47 with 99% of settings preserved and both together reached 100. At 60% preservation, the same four counts were 17, 20, 25 and 30.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md)

Recover 17, 20, 47 and 100 and compare the additive and multiplicative predictions.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/budgets/07-interaction
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [02](../02-budget/README.md) · [04](../04-scaling/README.md) · [05](../05-crossover/README.md) · [06](../06-upgrades/README.md) · [08](../08-allocation/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
