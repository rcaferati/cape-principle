# F07 · The Lost Confirmation

[Reliable execution](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**When can a timeout be retried without duplicating a draft?**

At two calls and 36 tokens ordinary retries yielded 80 duplicates and eight unproven singles. Enforcing one result per intent verified all 88. P10 missed.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

The repository command [checks the two-call, 36-token result](../../../scripts/f07-budget.mjs) for both retry policies across all 88 disturbed cases. The original verifier also tests a deadline of three ticks and a budget of 40 tokens. These are simulated guarantees.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/f07-lost-confirmation
```

**Cited by** · [05](../../../research/conclusions/05-sufficient-information.md) · [12](../../../research/conclusions/12-choosing-and-acting.md)

**Related work** · [F08](../f08-collaborator/README.md) · [F09](../../future-freedom/f09-canon/README.md) · [F12](../f12-architectural-simulator/README.md) · [F12B](../f12b-contained-creation/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
