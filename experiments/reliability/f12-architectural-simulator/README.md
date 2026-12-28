# F12 · Architectural simulator

[Reliable execution](../README.md) · [Figma series](../../README.md#figma) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Which read, write and recovery claims can a shared model test?**

The simulator recorded four temporary attachments in each of four creation fixtures. Those 16 events account for one failed prediction. Of the other 35 checks, 29 held and six remained unscored.

## Portable subset

[Scope and method](evidence/SCOPE.md) · [Data](evidence/data.json) · [Independent check](evidence/verify.py)

Count attachments to the initial page separately for each fixture. All four final trees were correct despite those visits. Keep rollback scenarios exploratory.

The check uses the retained inputs described in the scope note. It cannot repeat the original collection.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/reliability/f12-architectural-simulator
```

**Related work** · [F07](../f07-lost-confirmation/README.md) · [F08](../f08-collaborator/README.md) · [F09](../../future-freedom/f09-canon/README.md) · [F12B](../f12b-contained-creation/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
