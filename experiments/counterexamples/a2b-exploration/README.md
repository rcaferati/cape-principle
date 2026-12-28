# A2b · Practice and surprise

[Challenges to CAPE](../README.md) · [Adversarial series](../../README.md#adversarial) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does an unexpected detour help learning?**

In a later policy check a deliberate detour reproduced all 13,312 histories of the hidden reversal.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Pre-run record](evidence/FREEZE.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Inspect the mean gain and verify that a deliberate policy reproduces 13,312 hidden histories.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/counterexamples/a2b-exploration
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [A1](../a1-constraint/README.md) · [A2](../a2-forecast/README.md) · [A3](../a3-work/README.md) · [A4](../a4-combined/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
