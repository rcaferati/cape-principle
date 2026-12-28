# CAPE 06 · Improve the agent or the interface?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/06-upgrades` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Model](model.js) · [Tests](model.test.mjs) · [CAPE 05](../../05-crossover/evidence/README.md)

**At the same operating budget, which change puts more objectives within reach?** Start with one agent and one interface. Change the search strategy alone, then restore the original strategy and change the interface alone. Compare each gain with the original system.

At a budget of 50 units, improving the search strategy adds **3 objectives**. Automatically preserving 60% of the settings adds **8**. Even giving the original agent every search answer for free could add only **5** without a change to the interface.

## Explore the map

Open [index.html](index.html) with the other files in this directory. It runs offline.

1. Leave both upgrades at 60%. Move **Budget per attempt** from 5 to 14 to 50. The agent wins, the two upgrades tie, then the interface wins. Each objective gets its own budget.
2. At 50 units, choose **Match agent**, **Beat agent** and **Beat free search**. The smallest whole percentages of settings the interface must preserve are 25%, 35% and 49% respectively.
3. Drag across the map to change the budget and automatic preservation together. Change **Improve the agent** to redraw the boundaries for a different search strategy. The dark green region stays fixed because it already assumes search costs zero.
4. Under **Where does the work go?**, compare 10, 11 and 25 titles with both controls at 60%. The bars show how much of each attempt goes to the task and how much goes to the interface. This control changes only the packet under inspection.
5. Switch to **0–1,560** to see what happens when the entire collection fits. Equal scores can conceal different costs.

## A common starting point

[CAPE 05](../../05-crossover/evidence/index.html) established a ranking reversal. CAPE 06 uses its linear search and quadratic interface as the common baseline. The new interface can preserve a chosen fraction of the pair settings automatically. It never adds a new manual obligation.

Each objective asks for the narrowest width that fits each of $n$ titles, or a report that none fits. There are ten ordered widths per title. Once a title fits, all wider widths work. Unrelated document settings must survive. There is one arbitrary Boolean setting per ordered pair of titles, including self-pairs. The original interface requires the agent to read and return all $n^2$ settings. The header settings from CAPE 05 remain automatically preserved throughout and require no reads.

One inspection reads one setting or tests one width. Budget $b$ buys $10b$ inspections. Arithmetic, final submission and work done automatically by the interface cost the agent no inspections. Each integer size from 1 to 120 is an equally weighted objective. The agent must be correct on **every input** at that size to earn it.

**Agent upgrade.** The original search checks widths in order. The strongest tested upgrade uses binary search. The intermediate strategies try 6, 5, 4, 2 or 1 widths in order before switching to binary search. Together these strategies realize every worst-case rate $r$ from 10 down to 4 checks per title. For each strategy, a title that never fits forces the maximum number of checks. We verify all eleven possible answers. A 60% reduction in worst-case search work means going from 10 to 4 checks per title.

**Interface upgrade.** For an integer percentage $p$ from 0 to 100 the interface preserves the first $\lfloor p n^2/100\rfloor$ settings automatically. The agent still searches in order and must copy every remaining setting. The settings can vary independently. If the agent skips one required read, two inputs can produce the same observations yet require different submissions.

**Free search.** Give the agent the correct widths at no cost. It still has to read all $n^2$ settings on the original interface. This is a mathematical upper bound on any improvement confined to search. It is deliberately more generous than any of our search algorithms.

| Change | Worst-case inspections for $n$ titles | Covered at 50 units, $r=4$, $p=60$ | Gain |
| --- | ---: | ---: | ---: |
| Original | $10n+n^2$ | 17 | — |
| Agent only | $rn+n^2$ | 20 | +3 |
| Interface only | $10n+n^2-\lfloor p n^2/100\rfloor$ | 25 | +8 |
| Free search on the original interface | $n^2$ | 22 | +5 |

At $n=25$, the original system needs 250 width checks and 625 setting reads. Binary search saves 150 checks, leaving 725 inspections. The interface saves 375 reads, leaving exactly 500. Even with free search, 625 reads exceed the budget.

## The decision rule

For one objective, let $W$ be the agent's work and $H$ be the interface overhead, in the same unit. If the agent upgrade removes fraction $\alpha$ of $W$ and the interface upgrade removes fraction $\beta$ of $H$, the interface saves more work exactly when

$$
\boxed{\beta H>\alpha W}.
$$

For equal positive fractions, improve the larger cost to save more work. More generally, if $W+H>0$ and $\alpha+\beta>0$, the interface wins on cost when its share of total work exceeds $\alpha/(\alpha+\beta)$. This assumes independent, additive costs. It also explains how a smaller percentage improvement can have the larger effect.

For discrete settings, compare the exact savings $\lfloor p n^2/100\rfloor$ and $(10-r)n$. At the default reductions the savings tie at 10 titles. At 11 titles the interface saves 72 inspections and the agent saves 66.

### When does a saving increase coverage?

Let $K_j(b)$ be the number of packet sizes covered under choice $j$ with cost $C_j(n)$. Here $N=X=R=120$, so the [CAPE measure of effective intelligence](../../../../research/mathematics/study-notes.md#connecting-realization-to-effective-intelligence) is the fraction covered.

$$
K_j(b)=\sum_{n=1}^{120}\mathbf 1[C_j(n)\le 10b],
\qquad \Delta I_j(b)=\frac{K_j(b)-K_{\mathrm{original}}(b)}{120}.
$$

Every cost in this example increases with packet size. To beat a competitor that covers $k$ objectives, the interface needs to make $n=k+1$ affordable. The smallest whole percentage of settings it must preserve is

$$
p_{\min}=\max\left(0,\left\lceil
100\,\frac{10n+n^2-10b}{n^2}
\right\rceil\right).
$$

If $k=120$ or $p_{\min}>100$, a strict lead is impossible. To match a positive score use $n=k$. Matching a score of zero needs no improvement.

At 50 units binary search guarantees 20 titles. The original search needs 651 inspections for 21 titles. Saving at least 151 of 441 reads requires 35% on the whole-percent control. Free search guarantees 22 titles. For 23 titles the interface must save 259 of 529 reads, so 49% suffices to beat even that bound.

The map evaluates whole budgets and whole packet sizes. With both controls at 60%, the interface first leads at 16 units, ties at 17, then leads from 18 through 1,487. It beats free search at 31 and 32, ties that bound at 33, then exceeds it from 34 through 1,439. These steps are why a single continuous crossover can mislead.

## A ceiling on what a better agent can buy

On the original interface, **binary search can add at most three objectives at any budget** in this task family. Suppose binary search handles $n\ge3$ titles. The original system can already handle at least $n-3$, since

$$
C_{\mathrm{original}}(n-3)=(n-3)^2+10(n-3)=n^2+4n-21\le C_{\mathrm{agent}}(n)
$$

for $r=4$. The same reasoning for $n\ge5$ gives

$$
C_{\mathrm{original}}(n-5)=n^2-25\le n^2=C_{\mathrm{free}}(n).
$$

Smaller $n$ satisfy the bounds directly. **Even free search can add at most five objectives.** Both bounds are attained at 50 units. The interface can exceed them because it removes work the agent is required to perform regardless of its search ability.

## Reproduce the results

The simulator runs the three real strategies at the default settings for 120 sizes and verifies the returned widths and preserved flags. It compares those 360 worst-case traces with 1,561 budgets, producing **561,960 deterministic checks**. The map computes coverage by inverting the costs. With an integer budget the rounded cost fits exactly when the unrounded cost fits.

The tests independently count affordable packet sizes for **1,103,627 combinations** of budget, strategy and automatic preservation. They check the thresholds, both gain bounds, exact and insufficient inspection budgets, and agreement with CAPE 05 at the two ends of the search control. These comparisons reuse deterministic inputs.

## Scope

Here a stronger agent means a more efficient search strategy on a specified task. The benefit is additional guaranteed coverage at the same operating budget. Equal percentage reductions can have very different engineering costs. A decision about financial return would also require the cost of each upgrade and the expected task mix. The experiment makes no estimate of general intelligence, creative quality or production costs.
