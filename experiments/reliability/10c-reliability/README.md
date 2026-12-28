# 10C · Reliability

[Reliable execution](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Which orders survive the same faults?**

Under the strict publication rules at 11 calls, Direct guaranteed 71 orders, Isolated 14,897 and Verified 38,710.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Recalculate the three counts at 11 calls and vary the required guarantees.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/10c-reliability
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [10A](../../expression/10a-interfaces/README.md) · [10B](../../expression/10b-freedom/README.md) · [10D](../../agents/10d-realization-gap/README.md) · [D02](../../../demonstrations/pattern-foundry/README.md) · [D03](../../../demonstrations/conductor/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
