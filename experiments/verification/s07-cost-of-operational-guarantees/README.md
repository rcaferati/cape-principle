# S07 · The Cost of Operational Guarantees

[Verification and maintenance](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can a compiler prevent an effect and also reject a stale decision?**

Across 36 compiler probes, all three languages admitted a stale authorization. Runtime guards caught it.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Protocol](evidence/PROTOCOL.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

Audit probe verdicts and 442,110 deliveries per language. Recompilation needs the pinned toolchain.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/verification/s07-cost-of-operational-guarantees
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Related work** · [S06.1](../s06-1-maintenance/README.md) · [S06.2](../s06-2-interacting-effects/README.md) · [S06.3](../s06-3-distinct-decisions/README.md) · [S06.4](../s06-4-finding-evidence/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
