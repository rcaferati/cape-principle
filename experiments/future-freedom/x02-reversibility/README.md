# X02 · Reversibility

[Future freedom](../README.md) · [Exploratory series](../../README.md#exploratory) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Which undo keeps a colleague’s work safe?**

A colleague’s unrelated note changed the cheapest safe reversal among manual edits, snapshots and scoped recovery.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Compute shortest safe returns for manual reversal, whole snapshots and scoped history.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/future-freedom/x02-reversibility
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [F05](../f05-revision/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
