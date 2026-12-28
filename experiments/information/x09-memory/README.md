# X09 · Memory

[Information and memory](../README.md) · [Exploratory series](../../README.md#exploratory) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**When does checking a cache repay its cost?**

Guarded reuse across nine requests cost 41 calls on stable data and 121 with constant relevant change.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Replay 41 versus 121 calls for guarded reuse and the fixed fresh-read cost.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/information/x09-memory
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
