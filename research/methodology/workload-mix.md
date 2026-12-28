# 10D · When does the larger menu pay?

[Experimental methods](README.md#four-retrospective-extensions) · [Original study](../../experiments/agents/10d-realization-gap/README.md) · [Paired estimates](environmental-effects.md#10d)

**Adding Swap to Move helped most on orders that Move could never deliver in four actions.** For orders already within reach, the estimated effect was negative. A decision about the menu therefore depends on how often the user needs the new capability.

## Which orders change the answer?

The [retained records](../../experiments/agents/10d-realization-gap/evidence/observations.json) contain two trials per menu on each of 200 targets. The [four-action rules](../../experiments/expression/10b-freedom/evidence/README.md) define five groups among the 40,320 orders of eight distinct cards. Combined allows either operation on each step.

| Reach within four actions | Orders | Targets | Move successes | Combined successes | Targets better / tied / worse with Combined |
| --- | ---: | ---: | ---: | ---: | ---: |
| Either tool alone | 6,603 | 40 | 71/80 | 73/80 | 6 / 30 / 4 |
| Move but no Swap-only plan | 17,950 | 70 | 119/140 | 112/140 | 9 / 46 / 15 |
| Swap but no Move-only plan | 2,477 | 20 | 0/40 | 35/40 | 19 / 1 / 0 |
| Both operations required | 11,680 | 60 | 0/120 | 41/120 | 30 / 30 / 0 |
| Outside Combined | 1,610 | 10 | 0/20 | 0/20 | 0 / 10 / 0 |

Pair the two menu averages within each target. A tie includes a failure on both menus. Weight each stratum by its share of orders in the population being considered. The first two strata are **familiar** in the narrow sense of being reachable using Move. The next two become reachable when Swap is added. These labels say nothing about the model's prior experience.

## Varying demand

Among the 38,710 reachable orders, let $w$ denote the fraction newly reachable. Hold the population proportions within the familiar and new groups fixed. Using the [recorded scoring rule](../../experiments/agents/10d-realization-gap/evidence/SCOPE.md), the estimated change in deliveries per hundred requests is

```math
\widehat{\Delta}(w)=(1-w)\widehat{\Delta}_{\rm familiar}+w\widehat{\Delta}_{\rm new}
\approx -2.983+46.481w.
```

The point estimate reaches **zero at 6.42%** newly reachable demand and **+5 percentage points at 17.17%**. The estimates assume that delivery within each stratum stays fixed as demand changes.

| Newly reachable share | Combined minus Move in points | Approximate 95% interval | Mean reported reasoning tokens, Move / Combined |
| --- | ---: | ---: | ---: |
| 0% | −2.98 | −8.67 to +2.71 | 621.33 / 647.53 |
| 10% | +1.67 | −3.52 to +6.85 | 600.14 / 708.44 |
| 20% | +6.31 | +1.47 to +11.16 | 578.96 / 769.35 |
| 100% | +43.50 | +35.19 to +51.81 | 409.48 / 1,256.59 |

At the original mix among reachable orders, $w=14{,}157/38{,}710$ and the estimated difference is +14.02 points. Restoring the 1,610 orders with zero delivery on both menus gives the original **+13.46 points** (+8.93 to +17.99). All original verdicts stand.

For fixed weights, add the sample variances of paired differences in points, each divided by the target count in that stratum and multiplied by its squared weight. The intervals use 1.96 standard errors under independence across sampled targets. These are pointwise intervals for changes at specified mixtures. The two crossover estimates are uncertain. At 20%, the lower endpoint is still below +5 points. On familiar orders the original point criterion of exceeding −5 points passed, yet the interval admits losses larger than five points. Noninferiority remains unestablished.

## What changed besides reach?

The intervention changed both the menu and its description. The recorded GPT-6 Luna trials used a 2,048-token ceiling including reasoning. Across all orders the weighted mean reported reasoning rose from 538.67 to 904.42 tokens. Only stratum means survive. They cannot establish individual costs or price the descriptions, execution and verification. Four operations describe structural reach. They do not ensure a particular agent can find the plan within its allowance.

Run [the offline check](../../scripts/workload_mix.py) with `python3 -B scripts/workload_mix.py`. It composes two blocks of up to two actions, checks the population against the five recorded strata and reconstructs delivery, uncertainty and cost from the retained fields. Anonymous targets preclude checking their individual identities. The [adversarial review](../../docs/attribution.md#research-provenance) introduced the workload sensitivity analysis on p. 8. The two intermediate mixtures illustrate how to interpret the estimates. No new model trials were run.
