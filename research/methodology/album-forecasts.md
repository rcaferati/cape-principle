# 11E · What survives a change of albums?

[Methodology](README.md) · [The Portrait Gallery](../../experiments/prediction/11e-design/README.md) · [The Conditions of Optimality](../mathematics/conditions-of-optimality.md) · [Independent check](../../scripts/album_forecasts.py)

**Five forecasts choose Preview on both panels. They disagree about how much it helps and how close Recovery comes.** Give one third of the score to delivery under every press and the preferred design changes between panels.

The [original study](../../experiments/prediction/11e-design/evidence/RESULTS.md) made one design decision. Its recommendation passed the guidance test. Its gain forecast missed the two-point tolerance. This retrospective sensitivity check keeps the same generator, controller and fitted coefficients. The additional results reported in the review were known before this reconstruction.

## One route before the press is known

An editor must update eleven portraits by a deadline. Original supplies historical hints and raw reset masks. Default recommends the fastest setup. Preview displays exact reset counts for each possible press. Recovery offers a bulk repair after the press is revealed. The editor must select one route beforehand. The [cost rules](../../experiments/prediction/11e-design/evidence/DESIGN.md) charge for execution and verification. They assign no separate price to displaying or reading the summary, building an interface or computing a forecast.

Each album has three deadlines and six route orders. Every decision faces the same four equally weighted presses across designs. Mean delivery counts successful press outcomes. All-press coverage counts decisions succeeding under all four. Deadlines, orders and presses stay paired within each album.

| Observed quantity per design | Reserved 96 albums | Additional 3,072 albums |
| --- | ---: | ---: |
| Decisions | 1,728 | 55,296 |
| Press outcomes | 6,912 | 221,184 |
| Original deliveries | 3,545 | 110,525 |
| Default deliveries | 2,897 | 92,833 |
| Preview deliveries | 4,840 | 153,963 |
| Recovery deliveries | 4,517 | 146,692 |
| Preview decisions covering all four | 840 | 27,215 |
| Recovery decisions covering all four | 943 | 31,458 |

## Which forecast serves the decision?

The three album families are Reprint, Retouch and Recut. Each of 36 cells combines one family, deadline and design. For each decision, take the worst and best delivery rates among the three routes, each chosen before the press is known. Average these bounds within the cell to get its floor $L$ and ceiling $H$. Write $L_0,H_0$ for the calibration bounds and $b$ for the calibrated controller delivery rate in the corresponding cell.

- **Calibration** carries $b$ forward. **Constrained calibration** clips it to $[L,H]$.
- **Fitted behavior** uses the [locked rule](../../experiments/prediction/11e-design/evidence/FORECAST.md) to predict individual choices.
- **Shortfall** transfers the distance below the old ceiling, giving $\max(L,H-(H_0-b))$.
- **Share** transfers the fraction of the attainable range used, giving $L+(H-L)(b-L_0)/(H_0-L_0)$. Every calibration cell here has positive width.

**Gain** compares Preview to Original. **Margin** compares Preview to Recovery. **Error** averages absolute delivery errors over all 36 cells. All three use percentage points. Each pair shows the reserved panel first and the additional panel second.

| Method | Gain | Margin | Error | Local choices out of nine |
| --- | ---: | ---: | ---: | ---: |
| Observed | 18.736 / 19.639 | 4.673 / 3.287 | — | — |
| Calibration | 19.097 / 19.097 | 7.581 / 7.581 | 3.664 / 3.518 | 7 / 8 |
| Constrained calibration | 18.576 / 17.855 | 6.713 / 5.891 | 2.405 / 2.796 | 8 / 9 |
| Fitted behavior | 24.638 / 26.509 | 3.631 / 2.880 | 3.302 / 2.837 | 7 / 7 |
| Shortfall | 18.924 / 18.530 | 6.539 / 5.774 | 2.514 / 2.117 | 7 / 9 |
| Share | 17.987 / 17.276 | 5.373 / 4.739 | 2.096 / 2.124 | 7 / 9 |

On the reserved panel, constrained calibration comes closest to the gain. Share comes closest to the finalists’ margin and has the smallest cell error. On the additional albums, three different methods lead. Calibration comes closest to the gain, fitted behavior to the margin and Shortfall to the individual cells on average. The fitted model overstates the gain by 6.87 points. All five mean-delivery rankings agree on the single overall winner. The [frozen rule](../../experiments/prediction/11e-design/evidence/DESIGN.md#frozen-decision-rule-and-tests) ranked eligible designs by predicted gap. These comparisons rank by predicted delivery.

**Local choices** ask a different question. If the designer could choose separately for each family and deadline, how often would the forecast select an observed winner? Break forecast ties in the displayed design order and accept any observed maximum. The fitted rule ties once on the reserved panel. These nine related comparisons share albums and a design menu.

## Which choices change?

**Remove Recut.** On matched press outcomes, Preview wins 586, loses 263 and ties 6,063 against Recovery on the reserved panel. Recut contributes 346 wins and 55 losses, or 291 of the 323 net wins. Excluding that family leaves a lead of 32/4,608 (0.69 points). A paired 95% resampling interval runs from −1.95 to +3.54 points. The [original procedure](../../experiments/prediction/11e-design/evidence/DESIGN.md#frozen-decision-rule-and-tests) draws whole albums within all three families 2,000 times. Drop Recut after each draw. The interval describes sensitivity to album mix.

On the additional panel Preview wins 18,569, loses 11,298 and ties 191,317. Its lead falls from 7,271/221,184 to 99/147,456 (0.07 points) on exclusion. Recut understates repair needs on the fast route. Repair difficulty also changes across families, so the contrast cannot isolate the hints.

**Change the objective.** Give weight $w$ to all-press coverage and $1-w$ to mean delivery. Preview’s lead in deliveries is 323 or 7,271. Its deficit in all-press decisions is 103 or 4,243. A decision has four press outcomes, so for lead $d$ and deficit $h$ the tie occurs at $w=d/(d+4h)$. Preview leads below it and Recovery above it. Both beat the other two designs at each endpoint.

| Weight at the tie | Reserved | Additional |
| --- | ---: | ---: |
| Observed | 323/735 (43.95%) | 7,271/24,243 (29.99%) |
| Fitted | 251/867 (28.95%) | 245/1,059 (23.14%) |
| Calibration | 131/187 (70.05%) | 131/187 (70.05%) |

At one third, Preview leads by 1.13 points on the reserved panel and Recovery by 0.37 on the additional panel. The extra albums test sensitivity within the generator. They supply no independent controller, design team or field deployment.

## Reproduce

Run `python3 -B scripts/album_forecasts.py` from the repository root. The checker independently reconstructs [costs and hints](../../experiments/prediction/11e-design/evidence/gallery.mjs) and the [controller](../../experiments/prediction/11e-design/evidence/controller.js). It checks the 48 calibration albums and 96 reserved albums against saved fields, choices and reserved route outcomes. It then generates IDs `audit-<family>-<number>` with lowercase families and numbers 01 through 1024, giving 1,024 albums per family. Reset counts suffice because neither rule depends on portrait identity. Nothing is refitted.

[An adversarial review of CAPE](../../docs/attribution.md#research-provenance), pp. 9–10, supplied the additional panel, the Shortfall comparison and the workload and scoring checks. The review’s accompanying calculations (`forecast_audit.py`, lines 140–155) define the Share forecast alongside Shortfall.
