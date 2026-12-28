# X08 · Interference

[Interacting effects](../README.md) · [Exploratory series](../../README.md#exploratory) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can each writer gain while joint finishes fall?**

In a follow-up comparison both writers gained separately while joint finishes fell. The result depended on the deadline and the price of rebasing.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Check when both individual counts rise while simultaneous completions fall.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/coordination/x08-interference
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [X04](../../reliability/x04-predictability/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
