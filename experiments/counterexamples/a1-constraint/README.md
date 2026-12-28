# A1 · A tempting shortcut

[Challenges to CAPE](../README.md) · [Adversarial series](../../README.md#adversarial) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can restriction benefit a short-sighted planner?**

A shortcut improved optimal coverage but harmed the one-step policy on one card workload.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Pre-run record](evidence/FREEZE.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Check the one-step planner’s loss of 1/600 alongside the larger optimum and contrary controls.

The comparison holds under the conditions in the study notes. The check covers the recorded cases. The original series shares one verification suite.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/counterexamples/a1-constraint
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [A2](../a2-forecast/README.md) · [A2b](../a2b-exploration/README.md) · [A3](../a3-work/README.md) · [A4](../a4-combined/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
