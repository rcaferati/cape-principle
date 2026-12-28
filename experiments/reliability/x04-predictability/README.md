# X04 · Predictability

[Reliable execution](../README.md) · [Exploratory series](../../README.md#exploratory) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**How do lost replies change the price of a guaranteed finish?**

With eight lines, an inspection price of two and registration of one, a third interruption raised worst-case inspection cost from eight to eleven. Keyed replay needed six.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Recalculate the worst-case tie between inspection and protected retry.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/x04-predictability
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [X08](../../coordination/x08-interference/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
