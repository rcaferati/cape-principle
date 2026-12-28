# CAPE 08 · How should we split the budget?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/08-allocation` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Model](model.js) · [Tests](model.test.mjs) · [CAPE 07](../../07-interaction/evidence/README.md)

**The best investment depends on which work would prevent the agent from solving the next task.** A faster search saves work once per title. Preserving settings saves work across pairs of titles. The relative value of those improvements changes as the tasks within reach get larger.

## Run the experiment

Open [index.html](index.html) locally with the sibling folders [06-upgrades](../../06-upgrades/README.md) and [07-interaction](../../07-interaction/README.md) in place. No installation or server is required.

1. Start with 100 upgrade credits and 50 operating units. The highlighted split assigns **1 credit to the agent and 99 to the interface**. Try an even split or drag across the chart. The table compares your selection with both extremes and the optimum.
2. Keep the budgets fixed. Raise the agent price to 4 and the maximum moves to all interface. Restore the agent price to 1 and raise the interface price to 4. Now 36 through 40 credits assigned to the agent all tie for first place.
3. Choose a row under **Same 36 credits, different priorities**. All five examples use the same prices and upgrade budget. Only the operating limit changes.
4. Switch between **Best** and **Next** to see the minimum cost of reaching each target at all seven search tiers. The dashed line marks your investment limit. The cheapest way to reach the next size can involve reallocating the entire budget.

## Two budgets

The investment limit $U$ buys permanent upgrades once. The operating budget $b$ gives the agent $T=10b$ inspections on **each** attempt. Unspent credits cannot buy more inspections.

The objective is unchanged from [CAPE 06](../../06-upgrades/evidence/README.md). For each of $n$ titles, find the narrowest of ten ordered widths that fits or report that none fits. Preserve one independent setting for every ordered pair of titles, including self-pairs. One width check or manual setting read costs one inspection. A packet counts only when every possible input of that size is solvable under the limit.

The two price controls specify a hypothetical cost model. The seven actual search strategies and the automatic setting reader come from the earlier experiments.

| Purchase | Effect | Total upgrade price |
| --- | --- | ---: |
| Agent tier $j=0,\ldots,6$ | Worst-case search falls from 10 to $10-j$ checks per title | $m j^2$ |
| Interface level $p=0,\ldots,100$ | Automatically preserve $\lfloor p n^2/100\rfloor$ settings | $d p$ |

Both price multipliers default to 1 and can range from 1 to 4. At base prices the next search tier costs 1, 3, 5, 7, 9 or 11 additional credits. Each percentage point of preservation costs one credit. The rising price of successive search improvements and constant price of preservation are assumptions. Neither comes from a measurement of engineering effort.

## Optimize the split

For a particular purchase, worst-case inspections are

$$
C(n,j,p)=(10-j)n+n^2-\lfloor pn^2/100\rfloor.
$$

The cost increases with $n$. If we can guarantee size $K$, we can guarantee every smaller size. The score assigns equal weight to sizes 1 through 120, so the maximum effective intelligence in this task is

$$
I^*(U,b)=\frac{1}{120}
\max_{m j^2+d p\le U}
\max\{n\in\{0,\ldots,120\}:C(n,j,p)\le 10b\}.
$$

Zero represents no covered sizes. For each whole allocation $x=0,\ldots,U$ to the agent, the interface gets the remaining $U-x$ credits. The highest affordable levels are

$$
j(x)=\min(6,\lfloor\sqrt{x/m}\rfloor),\qquad
p(x)=\min(100,\lfloor(U-x)/d\rfloor).
$$

These $U+1$ splits suffice. Every affordable purchase fits at least one split, and increasing either upgrade can only reduce the work required. The chart evaluates each split using the [joint capacity from CAPE 07](../../07-interaction/evidence/model.js). It marks **all** splits that attain the maximum.

An allocation earmarks credits. A purchase spends them. A tier cap or an indivisible upgrade can leave credits idle. Even when a purchase spends the full amount, a cheaper purchase can guarantee the same number of sizes. The recommendation gives a minimum-cost purchase. Where several such purchases tie, the display takes the one with the lowest agent cost and assigns any remainder to the interface for the full-budget comparison.

## Why the first agent credit wins

At $U=100$, $T=500$ and base prices, 101 splits are possible.

| Credits assigned, agent / interface | Credits spent | Checks per title | Preserved | Sizes covered |
| --- | ---: | ---: | ---: | ---: |
| No upgrades | 0 | 10 | 0% | 17 |
| 100 / 0 | 36 | 4 | 0% | 20 |
| 50 / 50 | 86 | 4 | 50% | 27 |
| 0 / 100 | 100 | 10 | 100% | 50 |
| **1 / 99** | **100** | **9** | **99%** | **52** |

Take a packet of **52 titles**. Full preservation leaves 520 search checks. Moving one credit to the agent saves 52 checks and adds 28 manual reads. The total falls to **496**, just inside the 500-inspection limit.

Moving three more credits to the agent unlocks its second tier. That saves another 52 checks but adds 81 reads. The new total is 525. The second upgrade would make this packet unsolvable within the operating budget.

The winning split covers $52/120=43.33\%$ of the objectives. Raising the investment limit from 100 to 101 allows tier 1 with full preservation. Now the agent can handle **55** sizes. A single credit crosses three thresholds together.

## The same money can favor either side

Each of these five optima is unique. Each uses the full 36 credits at the original prices.

| Inspections per attempt | Agent credits | Interface credits | Sizes covered |
| ---: | ---: | ---: | ---: |
| 60 | 36 | 0 | 6 |
| 300 | 9 | 27 | 16 |
| 630 | 4 | 32 | 25 |
| 1,340 | 1 | 35 | 39 |
| 7,680 | 0 | 36 | 102 |

The shift has a simple mathematical explanation. At base prices with $U\le100$, fund a feasible tier $j$ and spend the rest on the interface. Then $p=U-j^2$. Before rounding up to whole inspections, the work for a fixed target $n>0$ is

$$
\begin{aligned}
\widetilde C(n,j)
 &= (10-j)n + \left(1-\frac{U-j^2}{100}\right)n^2 \\
 &= \left(1-\frac{U}{100}\right)n^2+10n-25+
 \left(\frac{nj}{10}-5\right)^2.
\end{aligned}
$$

**The affordable tier nearest $50/n$ minimizes the work for that target.** Round to the nearest integer tier, respecting the six-tier ceiling and $j^2\le U$. Taking the ceiling of the work preserves a minimizer and can add ties. For six titles the best feasible tier at 36 credits is 6. At 16 titles it is 3. At 102 titles it is 0.

The formula selects a tier for a given target. To maximize coverage we still need the largest feasible target. The exact solver handles different prices, caps and ties without relying on the simplified rule.

## Prove that the next size is out of reach

For target $n>0$ and tier $j$, solve the inspection constraint for the smallest whole preservation percentage.

$$
p_{\min}(n,j)=\max\left(0,
\left\lceil\frac{100\big((10-j)n+n^2-10b\big)}{n^2}\right\rceil\right).
$$

If this exceeds 100, even full preservation cannot make the tier feasible. Among the remaining tiers, the minimum purchase price is

$$
P(n)=\min_{j:\ p_{\min}(n,j)\le100}
\left[mj^2+d\,p_{\min}(n,j)\right].
$$

Set $P(0)=0$ and use infinity when no tier works. The maximum guaranteed count $K$ satisfies $P(K)\le U<P(K+1)$, unless all 120 sizes are covered. This gives an independent check on the forward search over allocations. At the opening settings $P(52)=100$ and $P(53)=101$.

**Ties matter.** With 36 credits and 500 inspections, 22 assignments reach 21 sizes. Two purchases do it for just 29 credits, either 4 for the agent and 25 for the interface, or 9 and 20. A 22nd size requires 38 credits. Spending all 36 can be unnecessary.

**The previous experiment fits inside this one.** The [CAPE 07 opening pair](../../07-interaction/evidence/README.md) costs 135 credits under these prices. At 500 inspections, tier 6 and 99% preservation cover 100 sizes. Tier 5 and full preservation reach the same 100 sizes for 125 credits. Buying both maximum levels for 136 credits covers all 120.

## Verification and scope

The tests independently enumerate all 707 possible purchases at 16 price pairs and 16 operating limits. They check 121 target counts including zero and every split of 14 sampled investment budgets, totaling 487,936 allocations. Boundary checks execute the original CAPE 06 reader on a packet where no width fits any title. This forces every search strategy into its worst case.

The model shows how task structure and prices can change the optimal allocation even when the available upgrades stay the same. It assumes free local arithmetic, no ongoing cost for automatic preservation, known prices, equal objective weights and a hard operating limit. Applying this to a real team would require estimates of upgrade costs, ongoing costs, the task distribution and how each upgrade changes reliable performance.
