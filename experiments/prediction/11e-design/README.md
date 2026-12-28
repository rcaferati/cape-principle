# 11E · The Portrait Gallery

[Prediction and transfer](../README.md) · [Numbered through 12D series](../../README.md#numbered-through-12d) · [Contribute](../../../CONTRIBUTING.md#run-an-experiment)

**Can forecasts choose a design?**

Preview led on mean delivery. Its gain over Original was smaller than forecast. Recovery led when every press had to succeed.

**A correct recommendation does not establish a generally reliable decision rule.** Minimizing the predicted realization gap selected the best design for mean delivery on the full workload. In a [retrospective comparison of reprints alone](../../../research/conclusions/01-optimal-interfaces.md#when-the-smaller-gap-delivers-less), Preview had the smaller gap and Recovery delivered more. Rank eligible designs by the objective they must serve. Use the gap to explain the difference.

**Retrospective analysis.** [The Conditions of Optimality](../../../research/mathematics/conditions-of-optimality.md) asks when the recommendation changes. [Explore the comparison offline](../../../research/mathematics/conditions/index.html) to vary the workload, score and price of information or compare forecasts. The original guidance test passed and the gain forecast missed its target.

**Retrospective extension.** [Which forecast and design choices hold on 3,072 additional synthetic albums?](../../../research/methodology/album-forecasts.md)

## Full study

[Open offline](evidence/index.html) · [Study notes](evidence/README.md) · [Design](evidence/DESIGN.md) · [Forecast](evidence/FORECAST.md) · [Predictions](evidence/predictions.json) · [Findings](evidence/RESULTS.md) · [Observations](evidence/results.json) · [Verifier](evidence/verify.mjs)

Check Preview’s mean-delivery win, the overestimate and Recovery’s advantage on the all-press guarantee.

The comparison holds under the conditions in the study notes. The check covers the recorded cases.

Run from the repository root. The checker supplies the required inputs and leaves the evidence unchanged.

```sh
node scripts/contribution.mjs test experiments/prediction/11e-design
```

For interactive pages, open the local HTML from a complete checkout. [Verification notes](../../README.md#evidence) explain how preserved protocols and current commands fit together.

**Cited by** · [01](../../../research/conclusions/01-optimal-interfaces.md) · [11](../../../research/conclusions/11-efficiency-and-effective-intelligence.md)

**Related work** · [11A](../11a-prediction/README.md) · [11B](../11b-value/README.md) · [11C](../11c-interface/README.md) · [11D](../11d-transfer/README.md)

[Challenge a result](../../../CONTRIBUTING.md#challenge-a-claim) · [All experiments](../../README.md)
