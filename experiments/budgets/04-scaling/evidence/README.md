# CAPE 04 · One agent, four interfaces

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/04-scaling` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Model](model.js) · [Checks](model.test.mjs) · [CAPE scaling principle](../../../../research/mathematics/study-notes.md#how-an-abstraction-should-scale)

Four interfaces let the same agent guarantee exactly 10 of 120 objectives at a budget of 20. Give that agent another 100 units. How much more can it achieve?

## Explore the comparison

1. Choose **Tie · 20**. All four protocols charge ten units of overhead for the tenth objective. Move below the tie to see why a quadratic cost can be cheap for small tasks.
2. Choose **120**. The curves now range from 25% to 91.7% coverage. Drag across the chart, adjust the budget with the arrow keys, or press **Play**.
3. Switch to **0–1,560** to see the full range. The first interface reaches every objective at 130 units. The last needs 1,560.
4. In **What does one objective cost?**, set the reference demand to 10, then 60. Compare what goes to the objective, what goes to the interface and what fits the current budget.

Open the page locally with the other files in this directory. Everything runs offline.

## What stays fixed

One deterministic agent reviews a packet. It must mark it ready exactly when every check passes and leave every unrelated setting unchanged. A packet of $D$ records has ten independent Boolean checks per record. Each inspection reads one bit, and ten inspections cost one budget unit. Computation on observed bits and the final submission are free in this model.

For each integer $D$ from 1 to 120, one objective requires the agent to succeed on **every input** of that size. Each objective counts equally and gets a fresh budget $B$. There is no shared pool across the 120 attempts. The same agent, strategy, inputs and success rule apply throughout.

All four interfaces support all 120 objectives given enough resources. They vary only in which settings the agent must copy into its submission. The interface preserves every other setting automatically.

## What changes

| Protocol | Settings the agent copies | Overhead $H(D)$ in budget units | Continuous demand limit |
| --- | --- | ---: | ---: |
| Constant | 100 header settings | $10$ | $B-10$ |
| Affine | 50 header settings plus 5 per record | $5+D/2$ | $(B-5)/1.5$ |
| Proportional | 10 per record | $D$ | $B/2$ |
| Quadratic | One for each ordered pair of records, including self-pairs | $D^2/10$ | $\sqrt{25+10B}-5$ |

The constant, proportional and quadratic coefficients follow the [earlier mathematical illustration](../../../../research/mathematics/study-notes.md#three-interfaces-that-tie-on-the-smallest-task). We chose the affine coefficients to put half its overhead at $D=10$ in a fixed cost and half in a per-record cost. This gives every protocol the same calibration point. All coefficients are illustrative.

## Why the threshold is exact

Consider an input on which every check passes. If the agent skips a check, flipping that bit requires the opposite decision while leaving every observation unchanged. If it skips a required setting, flipping that bit requires a different submission. Both obligations occur on the same input. Inspecting each required bit once suffices. The worst-case cost is therefore exactly $D+H(D)$.

For each protocol solve $D+H(D)\le B$. Round the continuous limit down to the nearest whole record and clamp the count to the interval from 0 to 120. For example, the affine limit at $B=120$ is $115/1.5=76.66\ldots$. The 76th objective costs 119 units. The 77th costs 120.5.

Here $R=N=120$. We use the [objective coverage definition of effective intelligence](../../../../research/mathematics/study-notes.md#connecting-realization-to-effective-intelligence).

$$
I_{\mathrm{eff}}(B,I)=\frac{1}{120}\sum_{D=1}^{120}
\mathbf 1\!\left[D+H_I(D)\le B\right].
$$

Since the total cost increases with demand and each integer demand occurs once, the count equals the largest feasible demand, or zero if none fits. For a different distribution of tasks, use the corresponding reference curve $F_A$. A demand limit alone would no longer determine the percentage without knowing that distribution.

| Interface | Covered at 20 | Covered at 120 | Gain | First budget covering all 120 |
| --- | ---: | ---: | ---: | ---: |
| Constant | 10 | 110 (91.7%) | 100 | 130 |
| Affine | 10 | 76 (63.3%) | 66 | 185 |
| Proportional | 10 | 60 (50%) | 50 | 240 |
| Quadratic | 10 | 30 (25%) | 20 | 1,560 |

Two effects are easy to miss. Below the common calibration point the quadratic protocol can be cheapest. At high budgets, curves flatten because there are only 120 objectives in this experiment. Neither effect establishes a universal ranking of interfaces.

## Reproduce the results

The simulator builds lists of setting keys, runs the same reader and checks the submitted values and decision. It counts actual reads on one all-pass input for each of the 480 protocol and demand combinations. It reuses those 480 traces to check every integer budget from 0 to 1,560. All **749,280 deterministic budget comparisons** agree with the independently calculated inverse formulas.

The tests rerun the agent at each exact inspection limit and one inspection below it. They also place a failed check at the beginning, middle and end, and verify the first budget that reaches full coverage for each protocol. The proof covers arbitrary Boolean inputs. The tests check the implementation.

## Scope

[CAPE 03](../../../../research/field-notes/studies.md#cape-03) measured how many layers a reader scanned across four directories that shared one layout. CAPE 04 asks what would follow **if** overhead grew according to one of four specified functions. It makes no measurements of Figma performance, model reasoning tokens or creative quality. It holds the agent fixed as the budget changes. Testing the hypothesis about more capable agents requires experiments across agents as well.
