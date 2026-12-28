# S01 · The Late Reply

[Reliable execution](../README.md) · [Side effects series](../../README.md#side-effects) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Does a current request ID authorize a second publication?**

Checking the current request ID gave the correct final state in all 64 schedules but permitted a duplicate write in 24.

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Observations](evidence/results.json) · [Independent check](evidence/verify.py)

On 64 schedules, check final state and duplicate writes separately.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run the portable check below from the repository root. The [original preflight instructions](evidence/AMENDMENT.md) describe the historical layout. Use the runner to stage the sealed forecast with the [verified adaptations](../../../docs/ADAPTATIONS.md).

```sh
node scripts/contribution.mjs test experiments/reliability/s01-late-reply
```

With the [native toolchain](../../../CONTRIBUTING.md#optional-study-toolchains), run `python3 -B scripts/extended.py S01 --native` from the repository root. It verifies both inventories, checks the preflight and corrected seals, and compiles the corrected fixture.

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [06](../../../research/conclusions/06-correctness-and-history.md)

**Related work** · [01](../01-order/README.md) · [D01](../../../demonstrations/search-desk/README.md) · [S02](../s02-cleanup-order/README.md) · [S09](../../coordination/s09-collision/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
