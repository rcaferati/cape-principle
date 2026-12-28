# The Conditions of Optimality

[Mathematics](README.md) · [Formalism §9](../../FORMALISM.md#9-comparing-designs) · [11E · The Portrait Gallery](../../experiments/prediction/11e-design/README.md) · [Conclusion 01](../conclusions/01-optimal-interfaces.md)

> **A forecast can correctly identify the optimal architecture while misjudging the conditions under which it remains optimal.**

**Original verdict.** Preview won. The [frozen forecast](../../experiments/prediction/11e-design/evidence/FORECAST.md) predicted a gain of 24.64 percentage points over Original. The [observed gain](../../experiments/prediction/11e-design/evidence/RESULTS.md#decision-criteria) was 18.74. The recommendation passed every design test. Resampling whole albums within families gave a paired 95% sensitivity interval of +16.45 to +21.09 points for the gain. The forecast error of 5.90 points exceeded the separate two-point tolerance.

**Retrospective analysis.** How much can the objective, workload or cost of information change before a different design wins? We reuse the same 96 reserved albums. They informed **one design decision**.

[When the winner changes](conditions/index.html#choice) · [The price of information](conditions/index.html#price) · [What prediction buys](conditions/index.html#prediction)

## One choice before the press is known

A gallery must revise eleven portraits, preserve every customization and verify publication by a deadline. The editor chooses one of three routes before learning which of four equally likely presses will run. Each route lists the portraits each press would reset. Original supplies a historical estimate. Default also recommends the fastest route to set up. Preview shows exact reset counts. Recovery offers an optional archive repair after the press is known.

For each album we try three deadlines and six route orders. Each interface faces 1,728 decisions and 6,912 press outcomes. For decision $i$ let $q_i(a)$ be the fraction of presses on which route $a$ delivers. For the chosen route $a_i$, mean delivery $S$ and all-press coverage $R$ are

```math
S=\frac{1}{n}\sum_i q_i(a_i),
\qquad
R=\frac{1}{n}\sum_i \mathbf{1}\{q_i(a_i)=1\}.
```

Coverage counts the share of decisions for which the same route works on every press. No interface guarantees every job. The attainable scores use the best single route for each decision before the press is known.

| Interface | Attainable deliveries | Delivered | Gap in deliveries | Attainable on all four | Chosen route works on all four |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 4,974 | 3,545 | 1,429 | 906 | 572 |
| Default | 4,974 | 2,897 | 2,077 | 906 | 399 |
| Preview | 4,974 | **4,840** | **134** | 906 | 840 |
| Recovery | 5,274 | 4,517 | 757 | 1,104 | **943** |

The [original rule](../../experiments/prediction/11e-design/evidence/DESIGN.md#frozen-decision-rule-and-tests) preserved existing capabilities, excluded designs forecast to deliver less than Original and minimized the predicted mean realization gap among the remaining candidates. Preview also led on actual mean delivery. Recovery led on all-press coverage.

## When the winner changes

**Change the objective.** Keep the recorded route choices and equal family weights. Give all-press coverage weight $\lambda\in[0,1]$ in the score $U_\lambda=(1-\lambda)S+\lambda R$. Compare one fixed interface against another across the entire workload. For Preview minus Recovery,

```math
\Delta U_\lambda
=(1-\lambda)\frac{323}{6912}-\lambda\frac{103}{1728}
=\frac{323-735\lambda}{6912}.
```

Preview leads below $323/735$ (43.95%), Recovery above it. They tie at the boundary. Original and Default trail both on both criteria. The attainable benchmark for this score is $(1-\lambda)V_S+\lambda V_R$, where $V_S,V_R$ are the two attainable rates. Here a route maximizing $q_i$ also maximizes the all-press indicator. In general, separately optimal scores may require incompatible choices.

At equal weights on the two criteria the best fixed design delivers a score of 59.96%. [Choosing by objective](../conclusions/01-optimal-interfaces.md#a-worked-example-from-cape-11e) reaches 62.30% if the editor learns which criterion applies and can switch freely. That is a different decision.

**Forecast error.** Apply the same weights to the [frozen predicted choices](../../experiments/prediction/11e-design/evidence/predictions.json). Preview led by 4,901 to 4,650 deliveries and trailed by 870 to 1,024 all-press successes. The predicted difference is $(251-867\lambda)/6912$. Its zero occurs at $251/867$ (28.95%). At one-third weight, the forecast favors Recovery by 0.55 points. The observations favor Preview by 1.13. The forecast can mislead even when we rank by the desired score.

**Change the workload.** Return to mean delivery. Let $r,t,c$ be nonnegative shares of Reprint, Retouch and Recut summing to one. Keep deadlines and orders equally weighted within each family. Each family supplies 2,304 press outcomes per interface. The differences in delivered counts give

```math
\Delta S=\frac{-80r+112t+291c}{2304},
\qquad
\Delta\widehat S=\frac{-93r+14t+330c}{2304}.
```

For $t=c=(1-r)/2$, the observed tie falls at $r=403/563$ (71.58%) and the forecast tie at $172/265$ (64.91%). These are [workload thresholds](../../experiments/prediction/11e-design/evidence/RESULTS.md#follow-up-checks-after-reveal), distinct from the weights on a scoring criterion.

**Criterion error.** On [reprints alone](../conclusions/01-optimal-interfaces.md#when-the-smaller-gap-delivers-less), Preview leaves 65 attainable deliveries unused and Recovery leaves 87. Even perfect gap estimates would favor Preview. Recovery expands the attainable count by 102 and delivers **80 more**. Rank eligible designs by the objective. Use the [realization gap](../../FORMALISM.md#7-the-realization-gap) to explain the result.

Preview leaves fewer deliveries unused in each family. It also falls short of fewer attainable all-press successes in each family, even as Recovery wins on all-press coverage in all three. Weighting the families differently cannot resolve that disagreement between the two rankings.

## The price of information

Charge one compulsory fee per decision for the entire Preview summary. Subtract it before both selection and execution. Run the [same controller](../../experiments/prediction/11e-design/evidence/controller.js) again under the remaining deadline. For Preview it estimates repairs from the third-smallest of the four counts, takes the first route with a tick to spare and otherwise takes the shortest estimate in display order.

| Preview fee | Choices changed | Attainable | Delivered | Delivery rate | Gap in points | Old route–press successes lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Free | 0 | 4,974 | 4,840 | 70.02% | 1.94 | 0 |
| One tick | 95 | 4,212 | 4,066 | 58.83% | 2.11 | 2,034 |
| Two ticks | 147 | 3,402 | 3,308 | 47.86% | 1.36 | 3,966 |

On [album `test-reprint-09`](../../experiments/prediction/11e-design/evidence/albums.json), route A costs six ticks before repairs. Three presses require no repairs and the fourth needs two. The other routes start at seven and ten ticks. At a deadline of six, a single tick for the summary takes the best route from three successes to zero.

Across the full workload, one tick puts Preview’s ceiling **305 deliveries below** Recovery’s unchanged 4,517. At two ticks Preview leaves just 94 deliveries unused. Its gap shrinks even as it delivers 1,532 fewer than free Preview.

> **An intelligence can approach the limits of its environment while accomplishing progressively less.**

The last column checks all 20,736 combinations of decision, route and press against free Preview. Both fees remove old capabilities. They would fail the [original preservation test](../../experiments/prediction/11e-design/evidence/DESIGN.md#one-decision-four-interfaces). The table describes changed contracts. An optional summary would allow the editor to decline the charge.

**Equal access.** Instead, give every interface the counts for free and let the controller use its summary rule throughout. Keep the Default recommendation and Recovery’s optional repair. Original and Preview now make identical choices and each delivers 4,840. Default delivers 4,792 and Recovery 5,111. The masks were always visible. Preview’s advantage over Original depended on how the controller could use them.

## What prediction buys

[Elmachtoub and Grigas](https://arxiv.org/abs/1710.08005) evaluate predictions by the cost of the decisions they induce. Here the decision is which interface to build. A forecast can miss the size of the gain and still select the best design.

> **Use what the architecture already determines to constrain what intelligence must infer.**

The fitted model predicted individual routes. Two simpler retrospective estimates predict only mean delivery. Each of 36 cells combines a family, deadline and interface. Carry the calibration rate $b$ from 96 decisions to the corresponding 192 reserved decisions. For the constrained estimate, use the known masks and prices to bound the rate before consulting any reserved choices.

```math
L=\frac{1}{n}\sum_i\min_a q_i(a),
\qquad H=\frac{1}{n}\sum_i\max_a q_i(a),
\qquad \widehat S=\min(H,\max(L,b)).
```

Each decision requires one valid route. Thus $L\le S\le H$ and $|\widehat S-S|\le |b-S|$. For example, carrying Original’s six-tick reprint rate forward gives 306 deliveries per 768 press outcomes. Even the best routes can deliver only 228. Clipping the prediction to 228 brings it closer to the observed 200.

Projection moves seven cells, six down and one up. It cannot increase a cell’s absolute error against carry-forward. The bound gives no such guarantee for differences between interfaces or rankings. An estimate inside the interval need not correspond to a realizable policy or identify all-press coverage.

All three estimates rank Preview first by mean delivery. Gains, leads and mean absolute errors below are in percentage points. Each cell receives equal weight.

| Estimate | Preview gain over Original | Preview lead over Recovery | Error across 36 cells |
| --- | ---: | ---: | ---: |
| Fitted | +24.64 | +3.63 | 3.30 |
| Carry-forward | +19.10 | +7.58 | 3.66 |
| Constrained | +18.58 | +6.71 | 2.41 |
| Observed | +18.74 | +4.67 | — |

| Mean absolute error across nine cells per interface | Original | Default | Preview | Recovery |
| --- | ---: | ---: | ---: | ---: |
| Fitted | 8.64 | **0.98** | **1.20** | **2.39** |
| Constrained | **2.33** | 2.71 | 1.39 | 3.20 |

The constrained estimate came closest to the gain over Original. Fitting came closest to the margin between the finalists and had lower mean error on each redesign. Its disadvantage overall came from estimating Original. **Predicting the benefit of a change and distinguishing the alternatives can reward different forecasts.**

## Evidence and limits

The [protocol](../../experiments/prediction/11e-design/evidence/DESIGN.md), [calibration choices](../../experiments/prediction/11e-design/evidence/calibration.json) and [reserved records](../../experiments/prediction/11e-design/evidence/results.json) concern one scripted controller. Of Preview’s 1,295 net additional deliveries over Original, 850 came from Recut, a constructed family with deliberately misleading hints on route A. The families also differ in their repair requirements. The counts do not isolate the effect of the hints or estimate traffic frequencies.

The original follow-up examined carry-forward and workload shares. The [referee report](../../docs/attribution.md#research-provenance) *CAPE and the value of keeping choices open*, p. 11, proposed the score mixture, pricing and equal-summary controls, and constrained estimate. The predicted score boundary, changed ceilings and breakdown of forecast errors are further retrospective checks. These comparisons were selected after the results were known. Establishing a forecasting advantage requires fresh, independent design decisions.

Run `python3 -B scripts/conditions_of_optimality.py` from the repository root for the [independent reconstruction](../../scripts/conditions_of_optimality.py). Run `node scripts/conditions-check.mjs` to [compare the interactive calculations](../../scripts/conditions-check.mjs) against it.
