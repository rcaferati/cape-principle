# 05 · Crossover

[Resource budgets](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can the slower planner deliver more at 50 units?**

At 50 units the slower planner with the cheaper interface reached 40 objectives against 20.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md)

Reproduce the 40 versus 20 crossover at budget 50 and change one factor at a time.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/budgets/05-crossover
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [02](../02-budget/README.md) · [04](../04-scaling/README.md) · [06](../06-upgrades/README.md) · [07](../07-interaction/README.md) · [08](../08-allocation/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
