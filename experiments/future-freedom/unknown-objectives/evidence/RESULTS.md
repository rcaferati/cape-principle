# Unknown Objectives · Results

[Study guide](README.md) · [Explore the routes](index.html) · [Frozen forecast](FORECAST.md) · [Proof and scoring rules](DESIGN.md)

**For L at departure, buy below four calls and skip at four or more.** At four, either choice minimizes worst regret and the frozen rule skips. The rule matched the best deterministic choice for each of four families at all 13 prices. Yet 105 of 144 briefs saved nothing even before the purchase fee.

## What the map guarantees

Walking from A to L costs 11 calls. An opening jump costs three. Replacing that jump with the walk preserves every later action, so the jump saves at most eight calls. It is optional, so gross savings cannot be negative.

Regret measures extra calls compared with a buyer who knows the brief in advance. Over the full interval, buying at price `s` risks `s` extra calls and skipping risks `max(0, 8 − s)`. These worst cases are equal at four.

Whether a family contains both extremes was a **guess**. All four did. This explains both favorable forecast misses. More families spanned the interval than predicted (P6), and the predicted pricing mistakes never occurred (P9). Both still count as misses.

| L at departure, 36 briefs per family | Saved zero | Saved 1–7 | Saved eight |
| --- | ---: | ---: | ---: |
| Column pickup | 28 | 6 | 2 |
| Block quota | 26 | 9 | 1 |
| Paired transect | 27 | 6 | 3 |
| Edge return | 24 | 6 | 6 |

## All frozen verdicts

The two bound checks and the control check passed. Five of seven empirical forecasts landed in their inclusive ranges.

| ID | Measure | Frozen | Observed | Verdict |
| --- | --- | ---: | ---: | --- |
| P1 | Savings outside the applicable interval for the actual leg count | 0 | 0/1,296 | Pass |
| P2 | Departure savings above 8 at L, 5 at G or 4 at I | 0 | 0/432 | Pass |
| P3 | Constructed controls passed, scored separately | 4 | 4/4 | Pass |
| P4 | Briefs helped by L at departure | 36–80 | 39/144 | Pass |
| P5 | Briefs saving all eight calls at L departure | 4–24 | 12/144 | Pass |
| P6 | Families spanning zero to eight at L departure | 2–3 | 4/4 | **Miss** |
| P7 | Briefs saving more than four with one use of I at any time | 12–48 | 24/144 | Pass |
| P8 | Briefs beating a site's one-use ceiling with repeated access at that site | 10–48 | 28/144 | Pass |
| P9 | Strict pricing errors at L departure | 2–10 | 0/52 | **Miss** |
| P10 | Site and permission pairs attaining their ten-leg ceiling | 4–6 | 6/9 | Pass |

## Where the price was too high

Testing four families at integer prices from 0 through 12 gives 52 decisions per site and permission. An error means the frozen choice incurred **strictly greater worst regret** than the best choice for that family. Ties count as correct. These comparisons use the [revealed results](results.json).

| Permission | Ten-leg ceilings L / G / I | Largest savings observed L / G / I | Errors at L | At G | At I | Total |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Departure | 8 / 5 / 4 | 8 / 5 / 4 | 0 | 0 | 0 | 0/156 |
| Once at any time | 8 / 5 / 9 | 8 / 5 / 9 | 0 | 0 | 3 | 3/156 |
| Repeated | 40 / 35 / 45 | 10 / 9 / 13 | 30 | 34 | 31 | 95/156 |

Of the 12 combinations of family and site, all 12 reached both endpoints at departure, 10 did with one use at any time, and none did with repeated access. All 98 errors across the three permissions were purchases at too high a price.

For example, the rule buys one use of I at a price of four because the ceiling is nine. Pooled savings span zero to nine, supporting that choice. In Block quota, savings span only zero to four. Before the purchase fee, brief 37 costs six calls either way and brief 58 drops from 16 to 12. Buying risks four calls of regret in this family. Skipping risks zero.

The repeated-use ceilings allow ten legs and unrestricted sequences of stops. The [144 briefs](briefs.json) used only two to six legs and constrained the order. These counts describe one map, four generated families and an optimal planner. They give no demand probabilities or expected returns. A valid ceiling alone cannot tell a buyer how much a particular family will use a checkpoint.

## Which prices expose the difference?

This is a **post-reveal deduction**. Every family in every setting contained a brief with zero savings. Write $h$ for the largest saving in the family and $U$ for the frozen ceiling. Since $h\le U$, the family wants to skip strictly above $h/2$ while the frozen rule still buys strictly below $U/2$. A strict error therefore occurs exactly when

$$
h < 2s < U.
$$

At the left endpoint the family accepts either decision. At the right endpoint the frozen rule already skips. Inside the interval the excess regret is $s-\max(0,h-s)=\min(s,2s-h)$. The [regression tests](study.test.mjs) check both statements against all 468 family decisions.

At G with repeated access, $U=35$. At price four, two families have $h=7$ and two have $h=9$. The same checkpoint is worth buying for the latter two and skipping for the former two. **What the buyer needs to know at this price is which side of eight the family's maximum falls on.** The buyer can leave the individual brief unknown. This reasoning relies on the shared zero minimum. With a different minimum, both ends of the interval matter.

The [follow-up calculation](DIAGNOSTIC.md) shows why even a rule fitted in hindsight must miss at least six repeated-access decisions if it cannot distinguish families at the same site and price.
