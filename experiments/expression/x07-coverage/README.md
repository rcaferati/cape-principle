# X07 · Coverage

[Expressive freedom](../README.md) · [Exploratory series](../../README.md#exploratory) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Do equal success counts preserve the same choices?**

All 2,520 layouts tied under uniform demand, yet some exposed entirely different documents at the same budget.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Enumerate 2,520 layouts and identify ties that expose disjoint choices.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/expression/x07-coverage
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [X06](../x06-composition/README.md) · [X01](../x01-choice/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
