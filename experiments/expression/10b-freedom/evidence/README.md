# CAPE 10B · Effective expressive freedom

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/expression/10b-freedom` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive experiment](index.html) · [Verified counts](results.json) · [Model](model.js) · [Independent verifier](verify.mjs) · [Tests](model.test.mjs)

**How much of the same objective space can each interface reach on a fixed action budget?** [CAPE 10A](../../10a-interfaces/evidence/README.md) measured the cost of each target. This experiment holds those targets and operation prices fixed, then varies the number of actions available for each attempt.

With eight cards, the combined interface reaches **all 40,320 orders in at most five actions**. A planner that can choose one tool per target needs six to guarantee every order. Either fixed single tool needs seven. All three interfaces have the same eventual expressive range.

## Try it

Open [index.html](index.html) directly in a browser. It computes the results locally. No server, key, external library or paid model call is needed.

1. **Choice alone** gives four cards and one action. Swap reaches 7 orders, move reaches 10 and the combined interface reaches 13. A one-action plan cannot mix tools. The gain comes entirely from being able to pick the right tool for each target.
2. **First mix** gives five cards and two actions. Inspect `BEADC`. From `ABCDE`, swap positions 3 and 5 to get `ABEDC`, then move the first card to position 3. Both single tools need three actions. Change the budget from one to two to three and watch this same order go from unreachable, to requiring a mix, to reachable with either tool alone.
3. **Peak mix** gives eight cards and four actions. Select **Out of reach**, then raise the budget to five. The combined interface now reaches every order. Move up to six and inspect **Swap, no move plan**. The last order missing from move-only coverage is the reversal.

The arrows step through the selected group in alphabetical order. Changing the budget keeps the target fixed. Changing the number of cards or choosing a preset loads a new example. The chart plots cumulative shares. The “New” column counts orders that first become reachable at the selected budget.

## Experimental design

For each $n$ from 2 through 8, start in alphabetical order and give every permutation of the $n$ distinct cards equal weight. Relabeling cards maps any other start to this one without changing a legal action. Each target gets its own integer budget $b$. No unused actions carry over. The planner may stop early, so the unchanged order is reachable even at zero.

| Interface | What one action permits |
| --- | --- |
| Swap only | Exchange any two positions. |
| Move only | Lift one card and insert it at any other final position, preserving the relative order of the rest. |
| Both tools | Choose either operation at each step, with no switching charge. |

The sweep ends at $n-1$. A planner can fix positions from left to right by swapping the desired card into place or moving it there. Each step fixes at least one position and leaves the fixed prefix intact. The last card is then forced. Every larger budget gives the same coverage.

Let $L_I(g)$ denote the shortest legal plan length from the start to order $g$ under interface $I$. We measure effective expressive freedom by counting **distinct reachable outcomes** and normalizing by the size of the objective space.

$$
R_I(b)=\{g:L_I(g)\le b\},\qquad F_I(b)=\frac{|R_I(b)|}{n!}.
$$

Each outcome contributes once regardless of how many plans achieve it. The fraction is also the probability that an optimal planner can reach a uniformly sampled target. It gives an upper bound on success under those conditions. It leaves planning effort, tool discovery, handling mistakes and verification outside the budget.

## Eight cards, one fixed set of objectives

| Actions allowed | Swap only | Move only | Choose once per target | Must mix | Both tools | Beyond budget |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 1 | 1 | 1 | 0 | 1 | 40,319 |
| 1 | 29 | 50 | 71 | 0 | 71 | 40,249 |
| 2 | 351 | 891 | 1,121 | 560 | 1,681 | 38,639 |
| 3 | 2,311 | 6,996 | 8,237 | 6,660 | 14,897 | 25,423 |
| 4 | 9,080 | 24,553 | 27,030 | 11,680 | 38,710 | 1,610 |
| 5 | 22,212 | 38,890 | 39,632 | 688 | 40,320 | 0 |
| 6 | 35,280 | 40,319 | 40,320 | 0 | 40,320 | 0 |
| 7 | 40,320 | 40,320 | 40,320 | 0 | 40,320 | 0 |

At four actions, swap covers **22.52%**, move **60.90%** and both **96.01%**. The combined interface reaches 14,157 orders beyond the better fixed tool. Of these, 2,477 can be achieved by choosing swap instead of move. The other 11,680 require switching tools within a plan.

“Choose once” is a comparison computed from the two single tools. Give the planner perfect knowledge of which single tool is cheaper for each target. The union counts overlapping successes only once. The remaining gain isolates the value of composing operations.

$$
U(b)=R_{\rm swap}(b)\cup R_{\rm move}(b),\qquad
M(b)=|R_{\rm both}(b)\setminus U(b)|.
$$

**Coverage can only grow or stay level as the budget increases. The number of orders that require mixing can rise and then fall.** From four to five actions, the combined interface gains 1,610 orders while the single-tool union gains 12,602. The difference between them falls from 11,680 to 688. By six actions a single tool can always suffice if chosen for the target, even though neither fixed tool covers everything.

## Why the counts reproduce the savings in 10A

For a target $g$, let $s_g=\min(L_{\rm swap}(g),L_{\rm move}(g))$ and $c_g=L_{\rm both}(g)$. Every single-tool plan is legal with both tools, so $c_g\le s_g$. Mixing is necessary exactly at integer budgets $c_g\le b<s_g$. There are $s_g-c_g$ such budgets. Summing by target or by budget therefore yields the same total.

$$
\sum_{b=0}^{n-1}M(b)=\sum_g(s_g-c_g).
$$

For example, `ACHGBFED` costs three actions with both tools and five with either single tool. It contributes at budgets three and four, once for each action saved. Across eight cards, **18,422 distinct targets** benefit at some budget. Together they account for **19,588 target–budget pairs**, exactly the total actions saved in 10A. This sum counts a target more than once whenever it saves more than one action.

## Reproduce and verify

- [The model](model.js) applies each budget to the [10A shortest paths](../../10a-interfaces/evidence/model.js). The five disjoint groups are reachable by either tool alone, swap alone among the singles, move alone among the singles, a required mix, and unreachable.
- [Independent replay](verify.mjs) starts from the alphabet and constructs the reachable sets one action at a time. It uses separate array operations, enumerates duplicate ways to move adjacent cards and deduplicates the resulting orders. It uses no solver transitions or precomputed path lengths to generate these sets. It checks the actual target identities, cumulative counts, newly reachable orders and five groups, covering **1,088,634 membership decisions** over **46,232 targets** and **35 size and budget combinations**.
- [The 10A certificate](../../10a-interfaces/evidence/verify.mjs) separately checks the costs by permutation cycles, increasing subsequences, plan replay and an edge bound for the combined interface. [Regression tests](model.test.mjs) also corrupt target identities while preserving totals to confirm the independent verifier rejects them.
- [The experiment runner](experiment.mjs) checks the first full-coverage budget against each worst-case plan, the new orders against the path-length histograms, and the sum of required-mix counts against 10A savings. The check option compares the complete regenerated snapshot with [results.json](results.json) byte for byte.
