# How much did the ten-leg assumption cost?

**Knowing the longest brief had six legs would have corrected only 12 of 95 pricing errors for repeated access.** This retrospective check leaves the [frozen results](RESULTS.md) unchanged.

Each site has four families and 13 prices, for 156 decisions across three sites. A choice counts as one error if its worst regret strictly exceeds the other choice's for that family. A one-call difference counts as much as a ten-call difference.

## Change only the leg cap

Keep the [original rule](DESIGN.md). Buy when twice the price is below the [ceiling](bounds.json) for the specified cap. Count one leg per required scan plus one for delivery.

| Cap used to price repeated access | L errors | G errors | I errors | Total |
| --- | ---: | ---: | ---: | ---: |
| Ten legs, as frozen | 30 | 34 | 31 | 95 |
| Six legs for everyone | 26 | 26 | 31 | 83 |
| Each family's longest brief | 11 | 10 | 13 | 34 |

At six legs the ceilings fall to 24, 21 and 27 calls for L, G and I. Within the tested prices, L switches to skipping at 12 and G at 11 and 12. Each switch corrects four errors. I still buys at every price. The last row gives the buyer extra information about the family. Even then the ceiling allows sequences of stops the briefs may never require.

## Can one choice serve all four families?

Ask a separate question after seeing every outcome. How few errors could a deterministic buyer make if it must give the same answer to every family at a given site and price?

| Family | Longest brief in legs | Maximum saved at L | At G | At I |
| --- | ---: | ---: | ---: | ---: |
| Column pickup | 2 | 8 | 7 | 9 |
| Block quota | 4 | 8 | 7 | 4 |
| Paired transect | 3 | 10 | 9 | 13 |
| Edge return | 6 | 10 | 9 | 10 |

Every minimum is zero. For a family with maximum saving `h`, buying at price `s` risks `s` calls of regret and skipping risks `max(0, h − s)`. The family strictly prefers buying when `h > 2s` and skipping when `h < 2s`. Ties accept either action. Where families disagree, a shared choice must disappoint at least the smaller of the two groups with strict preferences.

| Site and price | Prefer buying | Prefer skipping | Tied | Fewest errors |
| --- | ---: | ---: | ---: | ---: |
| G at 4 | 2 | 2 | 0 | 2 |
| I at 3 | 3 | 1 | 0 | 1 |
| I at 4 | 3 | 1 | 0 | 1 |
| I at 5 | 1 | 2 | 1 | 1 |
| I at 6 | 1 | 3 | 0 | 1 |

All other site and price pairs admit a shared choice with zero errors. **Six errors are unavoidable and attainable.** Buying strictly below 5 at L, 4 at G and 5 at I attains six. These thresholds were selected in hindsight to minimize the number of mistakes on this grid. They give no guarantee about regret magnitude or a future family.

Run `python3 -B diagnostic.py` in this directory to reproduce the counts from the [briefs](briefs.json) and [route costs](results.json).
