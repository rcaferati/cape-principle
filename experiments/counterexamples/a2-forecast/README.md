# A2 · A misleading forecast

[Challenges to CAPE](../README.md) · [Adversarial series](../../README.md#adversarial) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can truthful preview reinforce a poor rule?**

For the one-step controller a truthful preview helped on 100 of 625 tables, hurt on 100 and tied on 425.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Pre-run record](evidence/FREEZE.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Recompute all 625 comparisons and find a reversal under different terminal rewards.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/counterexamples/a2-forecast
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [07](../../../research/conclusions/07-timing-of-information.md)

**Related work** · [A1](../a1-constraint/README.md) · [A2b](../a2b-exploration/README.md) · [A3](../a3-work/README.md) · [A4](../a4-combined/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
