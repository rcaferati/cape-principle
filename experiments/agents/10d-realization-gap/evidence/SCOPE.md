# 10D · Realization gap

The four-action sample consists of 200 anonymous targets in five strata among 40,320 orders. Each vector is one target with two pass flags per menu, ordered Swap, Move, Combined. The 2,048-token ceiling includes reasoning. A correct abstention earns zero delivery. Each stratum includes its population, number of paired targets and three reported reasoning-token means in menu order. The groups separate targets reachable by either individual operation, Swap only, Move only, a mixture, or none within four actions.

Weight within-group estimates by the corresponding population shares. For the paired interval, average the two trials per menu within target, take the Combined minus Move difference, and sum the sample variances of those differences multiplied by squared shares and divided by group sizes. Use 1.96 standard errors on either side of the estimate.

Combined improved weighted delivery by 13.46 points with a 95% interval of 8.93 to 17.99 points. All five predictions held. The primary test required a gain of five points with a positive lower endpoint. The other thresholds were at least 12 deliveries in 120 must-mix trials, a change above −5 points on previously Move-reachable targets, higher weighted reasoning use for Combined than Move, and higher delivery for Move than Swap. The −2.98-point estimate for previously reachable targets meets a point threshold. Its uncertainty leaves larger losses possible. Original plans and individual token usage remain outside this comparison.

The original comparisons used GPT-6 Luna (gpt-6-luna) with low reasoning effort, fresh contexts and no tools. The alias is the recorded model identifier. These observations cannot establish the behavior of a later deployment.

## Offline check

Run `python3 -B verify.py` here. The check uses the [selected evidence](observations.json) and the Python standard library.
