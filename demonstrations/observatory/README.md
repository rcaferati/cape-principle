# The Observatory

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [15](../../research/conclusions/15-reasoning-sufficiency.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/observatory`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 04 · Eight exposures before dawn*

**[01 · The Night Shift](index.html)** · **[02 · The Allocation Experiment](allocation.html)** · **[03 · The Architecture of Intelligence](intelligence.html)**

[Protocol](PLAN.md) · [Frozen predictions](predictions.json) · [Recorded results](results.json) · [Receipt](receipt.json) · [Independent verification](verify.py)

Four objects share a night sky. Two come into focus after one exposure. The other two need three each. You have exactly eight exposures. After the first sweep, can you tell where to point the telescope next? Can you still change its schedule?

**The same worker resolved two objects with either capability alone and all four with both.** Across six possible skies, one object of that gain came from a higher attainable average. The other came from closing the gap between what the worker achieved and what it could have achieved by allocating its time differently.

One prediction failed. In a harder sky we gave the worker enough time to finish every field and predicted a perfect score. We overlooked the cost of finding out which field needed which share of that time. [The result was three instead of four.](#the-prediction-we-missed)

## Try it

Open the three HTML files locally in a browser. Each works offline. Keep them together for navigation.

1. **[The Night Shift](index.html)** opens at dawn. Select **Begin observation** and pause after the fourth exposure. Look at B and D. Both receive the same report. Only one can use it. Switch from Cycle to Finish and try another pair of faint fields.
2. **[The Allocation Experiment](allocation.html)** puts you behind the telescope. Try a locked schedule with an early report. Give two more exposures to each of two fields. At dawn compare the result on this night with your average on every night consistent with the evidence you had when you committed. Choose **Repeat night** to practice with the assignment revealed, or **New night** to set up a fresh draw. The study exhausts every assignment.
3. **[The Architecture of Intelligence](intelligence.html)** lets you inspect four experiments. Try charging one tick for feedback. Then look at the mixed sky with four ticks after the survey. Would you spend a second tick on analysis if the first reading had already revealed the easiest target?

## The four architectures

One tick buys one exposure. Each telescope surveys the four fields once in order. It then executes a single schedule of follow-ups. A locked telescope requires an unconditional schedule before the survey. An open one accepts it after the survey. No further feedback arrives during the follow-ups.

The **Cycle** worker visits fields in order, skipping any it knows to be complete. The first comparison uses a free report identifying every field complete after the survey. Each of the six ways to place the two faint objects has equal weight. If you select **No report**, all four architectures share the same evidence at commitment and pay no fee. The independent dawn check still scores the night.

| Architecture | Report arrives | Schedule | Cycle mean | Best mean | Allocation gap |
| --- | --- | --- | ---: | ---: | ---: |
| A · Blind | At dawn | Locked | 2 | 3 | 1 |
| B · Informed | After survey | Locked | 2 | 3 | 1 |
| C · Flexible | At dawn | Open | 2 | 3 | 1 |
| D · Adaptive | After survey | Open | 4 | 4 | 0 |

In A, B and C the worker gives each field one more exposure. The bright objects were already finished and the faint ones still need another exposure each. D skips the bright objects and gives two follow-ups to each faint one.

The interaction on mean objects resolved is $(D-C)-(B-A)=(4-2)-(2-2)=2$. It describes this worker, budget and objective. Allowing a locked schedule to branch on the report would change the comparison.

## Mathematical derivation

Let $h_i$ be the total exposures required for field $i$. After the initial sweep it needs $r_i=h_i-1$ more. Write $k$ for ticks left after the sweep and $m$ for the number still available for exposures after any fees or analysis. With $x_i$ follow-ups on field $i$, the dawn score and redundant exposures are

$$
R(h,x)=\sum_{i=1}^4 \mathbf{1}\{x_i\ge r_i\},
\qquad
W(h,x)=\sum_{i=1}^4 \max(0,x_i-r_i).
$$

An exposure on a field that remains incomplete counts as partial work. Only exposures beyond completion enter $W$. All fields count equally. Extra exposures cannot lower $R$, so it suffices to consider schedules spending all $m$ ticks. There are $\binom{m+3}{3}$ ways to divide them among four fields, including 35 at $m=4$.

### What could the worker have achieved?

Let $\Omega$ contain all equally weighted skies. Group together those that look identical when the worker must decide. Call this partition $\mathcal P$. The worker must use **the same schedule across all skies in a group** $H$. The best attainable mean is

$$
U(H,m)=\max_{\substack{x\in\mathbb N_0^4\\\sum_i x_i=m}}
\frac{1}{|H|}\sum_{h\in H} R(h,x),
\qquad
V_{\mathrm{alloc}}=\sum_{H\in\mathcal P}\frac{|H|}{|\Omega|}U(H,m).
$$

Choosing a different schedule for each hidden sky would give the planner access to the answer. The model breaks ties by minimizing total redundant exposures and then choosing the lexicographically largest vector.

**Blind optimum.** Each field has a one-half chance of being faint. Giving it at least two follow-ups earns half an object in expectation beyond the two already complete. Four follow-ups can cover at most two fields this way. The best mean is therefore $2+2(1/2)=3$. The plan $(2,2,0,0)$ resolves two objects on one night, three on four nights and four on one night.

**Adaptive optimum.** The report singles out the faint pair. Spending two exposures on each achieves the upper bound of four every night.

For a worker with mean $S$, the [allocation gap](../../FORMALISM.md#8-allocating-effort) is $G_{\mathrm{alloc}}=V_{\mathrm{alloc}}-S$. Moving Cycle from A to D gives

$$
\Delta S=\Delta V_{\mathrm{alloc}}-\Delta G_{\mathrm{alloc}}
=(4-3)-(0-1)=2.
$$

The arithmetic separates two changes. It does not imply the same split for another worker.

### What changes on a repeat?

The frozen comparison starts fresh each night. **Repeat night** is a separate practice mode. The player has already seen the assignment. For a repeated sky $h$, the relevant gap is $U(\{h\},m)-R(h,x)$. The adjacent first-attempt benchmark scores the **same repeat plan** across the original group $H$ under its original information constraint. Both calculations use the same fee and exposure budget.

For example, take a locked mixed sky with needs $(1,7,5,3)$ and twelve follow-ups. After the reveal, $(6,4,2,0)$ resolves one object and $(0,6,4,2)$ resolves four. The informed gaps are three and zero. Under the original blind benchmark both plans average $2.5$, the best blind mean, so both gaps are zero. The difference comes from what the player knows when choosing.

## Experiment A · What is the report worth?

An early identity report costs $f$ ticks once, even on a locked telescope. With an open schedule, $4-f$ exposures remain. Each pair of exposures completes one faint object. Thus $V_D(f)=2+\lfloor(4-f)/2\rfloor$. B also pays the fee but cannot use the report, so its best mean is $2+\tfrac12\lfloor(4-f)/2\rfloor$. A and C keep all four follow-ups and average three with the best blind plan.

| Fee | Required early report, D | Decline report | Optional report, best mean | Worst night under the optional choice |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 4 | 3 | 4 | 4 |
| 1 | 3 | 3 | 3 | 3 |
| 2 | 3 | 3 | 3 | 3 |
| 3 | 2 | 3 | 3 | 2 |
| 4 | 2 | 3 | 3 | 2 |

Choose whether to pay before seeing the sky. At fees one and two the means tie. The early report guarantees three, while every best blind plan has a night with only two. The optional policy prefers the better floor on a tie.

## Experiment B · How much information suffices?

The mixed sky has total requirements $(1,3,5,7)$ in all 24 orders. The first exposure completes one field and leaves the other three needing two, four and six more. Compare reports on D at zero fee.

| Evidence | Distinguishable groups, paired | Groups, mixed | Best mixed mean with two follow-ups |
| --- | ---: | ---: | ---: |
| None | 1 | 1 | $5/4$ |
| Total complete | 1 | 1 | $5/4$ |
| Completed identities | 6 | 4 | $4/3$ |
| Exact remaining needs | 6 | 24 | $2$ |
| Full survey history | 6 | 24 | $2$ |

Two follow-ups can finish only the shortest outstanding task. Its location is one of four without a report, one of three with identities and certain with exact needs. The count was already public. The full survey log contains no extra decision-relevant distinction beyond exact needs. On the paired sky, identities alone reveal everything required. These equivalences held for all five workers across all 13 budgets.

## Experiment C · When should analysis stop?

Start with identities on the mixed sky. One diagnostic reading consumes a tick to uncover the remaining need of an unfinished field. The worker can take up to two readings before allocating exposures. The third need follows by elimination. Unexamined fields are exchangeable, so the next reading always takes the first one in field order.

Write $F(H,k,c)$ for the best mean with $k$ ticks left and allowance for $c$ more readings. A reading splits $H$ into groups $H_v$ by the revealed value $v$. With both resources available,

$$
F(H,k,c)=\max\left\{
U(H,k),\quad
\sum_v\frac{|H_v|}{|H|}F(H_v,k-1,c-1)
\right\}.
$$

At zero ticks or zero allowance, use $U(H,k)$. Stop on a tie. To force a fixed number of readings, remove the stop option until that count is spent. A forced count exceeding $k$ is infeasible.

| Ticks after survey | No readings | Exactly one | Exactly two | Best with up to two | Mean readings used |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | $4/3$ | 1 | 1 | $4/3$ | 0 |
| 3 | $4/3$ | $5/3$ | 1 | $5/3$ | 1 |
| 4 | $5/3$ | $5/3$ | 2 | 2 | $5/3$ |
| 12 | 3 | 3 | 3 | 3 | 0 |

At four ticks, stop if the first reading reveals the two-exposure field. Otherwise a second reading pinpoints it with just enough time left. The worker takes $1+2/3$ readings on average. Across 24 skies it saves eight readings compared with always taking two, while matching the score.

### The prediction we missed

**The frozen forecast predicted 96 completions over 24 skies at 12 ticks. We recorded 72.** The same wrong value appears twice, for zero readings and for the optional policy with allowance two. The prediction of zero readings under the tie rule held. The [receipt](receipt.json) preserves both differences.

Here is the explanation derived after collection. The three outstanding needs sum to twelve, but their positions are unknown. Each unfinished field has a uniform marginal need in $\{2,4,6\}$. A fixed assignment of $x_i$ extra exposures completes it with probability $\min(3,\lfloor x_i/2\rfloor)/3\le x_i/6$. Summing over the three unfinished fields gives

$$
\mathbb E[R]\le 1+\frac{12}{6}=3.
$$

Giving four to each guarantees three. Guessing a particular order of $(2,4,6)$ also averages three, with two, three and four completions on respectively one, four and one of the six remaining permutations. An occasional perfect night conceals a lower floor.

Two paid readings reveal the assignment before commitment and leave ten exposures. Even one reading leaves only eleven. A **free exact report** permits four completions on every sky. We had treated sufficient time to execute a known schedule as sufficient time to discover and execute it.

## Experiment D · Who uses the opportunity?

Each worker sees the same group of possible skies for a given setting. Finish stays on one field until completion is certain. Greedy buys the block with the highest expected gain per tick. Lookahead scores the next two ticks, commits one and repeats. Optimal compares every allocation. The [protocol](PLAN.md) fixes the tie rules.

| Mean resolved | Cycle | Finish | Greedy | Lookahead | Optimal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Paired, blind, four follow-ups | 2 | 3 | 3 | 3 | 3 |
| Paired, adaptive identities, four follow-ups | 4 | 4 | 4 | 4 | 4 |
| Mixed, adaptive exact, six follow-ups | 2 | $7/3$ | 3 | 2 | 3 |

In the last row, Greedy spends two ticks on the shortest task and four on the next. Finish completes both only when those two come first, in either order. That happens in two of six orders, yielding $2+2/6=7/3$. Even with exact information, a short planning horizon can miss the benefit of committing four ticks to a single field.

## Four observations from the correctness review

These comparisons came after collection. The [observation tests](observations.test.mjs) calculate them from the [original results](results.json). The first two count each of the 130 sky-family, report and budget combinations once. Some reports induce identical decisions. These counts describe the grid and carry no statistical frequency claim.

### 1. Equal means can conceal different guarantees

Greedy matches Optimal's mean in **130 of 130 rows**. It has a lower minimum score in eight rows, and in 30 it spends more exposures beyond completion. On the mixed sky with no report and eight follow-ups, both average two completions.

| Worker | Follow-ups | Nights with 1, 2, 3 completions | Worst night | Mean redundant exposures |
| --- | --- | --- | ---: | ---: |
| Greedy | $(6,2,0,0)$ | 4, 16, 4 | 1 | $84/24=3.5$ |
| Optimal | $(2,2,2,2)$ | 0, 24, 0 | 2 | $48/24=2$ |

Giving two exposures to every field always finishes the field needing two more. Concentrating six exposures on one field risks spending all six on the object that finished during the survey. Both plans have zero gap under the mean objective. A guarantee or an efficiency requirement needs its own check.

### 2. Equal waste can coexist with unequal delivery

Cycle and Optimal have the same total redundant exposures in **all 130 rows**. Cycle resolves fewer objects in **51**. A useful exposure on an unfinished field still contributes zero completions until the field crosses its threshold.

For example, with exact mixed-sky needs and six follow-ups, Cycle gives two exposures to each of the three unfinished fields. Optimal finishes the two- and four-exposure fields. Both spend every tick on work the sky needs. Cycle finishes one additional object, Optimal two.

### 3. A larger allocation gap can reflect a better opportunity

Keep the mixed sky, six follow-ups and an open schedule. Replace a free identity report with free exact needs.

| Worker | Mean with identities | Mean with exact needs | Gap with identities | Gap with exact needs |
| --- | ---: | ---: | ---: | ---: |
| Cycle | 2 | 2 | 0 | 1 |
| Lookahead | 2 | 2 | 0 | 1 |
| Greedy | 2 | 3 | 0 | 0 |
| Optimal | 2 | 3 | 0 | 0 |

For both Cycle and Lookahead, $\Delta G_{\mathrm{alloc}}=\Delta V_{\mathrm{alloc}}-\Delta S=1-0=1$. Neither wastes an exposure in either setting. **The allocation gap can grow because opportunity expands faster than the worker exploits it.** Report the attainable and delivered scores alongside the gap.

### 4. Conditional stopping can save analysis at the same score

Write $R_d(k)$ for the mean when the worker always takes exactly $d$ readings. For each of the **39** combinations of deadline $k$ and allowance $c$, compare the adaptive policy with the best fixed depth available for that particular pair. The recorded means satisfy

$$
F_{\mathrm{optional}}(k,c)=\max_{0\le d\le\min(k,c)} R_d(k).
$$

The fixed depth may vary with the known budget and allowance. Only the adaptive policy may change depth after seeing a reading. At $(k,c)=(4,2)$ it uses 40 readings against 48 for the cheapest equally scoring fixed depth. Both resolve 48 objects across 24 skies. Stopping after finding the easiest target on eight nights saves $8/48=1/6$ of the readings, about **16.7%**. This is the only strict saving across the grid.

Here the benefit of conditional stopping is cheaper analysis at equal delivery. Saved ticks return to the exposure budget. They do not shorten the night or measure a language model's reasoning cost.

## What this tests

[The Conductor](../conductor/README.md) asks which intentions a planner can reliably realize. Here the worker must decide where to spend effort while some needs remain hidden. The comparison gives a concrete instance of CAPE's [operational synthesis](../../REFERENCE.md#the-operational-synthesis).

> Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.

The scores describe finite scheduling rules under constructed deadlines, priors and reports. The synthetic plates illustrate state. The evaluator uses integer thresholds. A diagnostic tick prices a specific information operation. Search and computation outside the stated charges are free, including the work of finding the optimum. These results leave open the cost of reasoning in real agents, the quality of human decisions and the magnitude of effects in other environments.

## Reproduce and audit

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

The [freeze manifest](freeze.sha256) covers the plan, predictions, [engine](observatory.mjs), [collector](run.mjs) and seal utility. The [local seal](lock.json) records 2026-12-23 17:47:53.222 UTC. [Collection began](run-start.json) at 17:47:57.602 UTC. These times establish the order in the local record without external timestamp attestation.

The [record](results.json) stores $2\times5\times13=130$ sky, report and budget combinations, each with five worker summaries, plus 13 diagnostic rows. A, B and C reuse the no-report decision group at the applicable price. The [Python audit](verify.py) independently computes optimal allocations by combining field-level scores under the budget and enumerates diagnostic stopping rules. It checks the observations, hashes, chronology and recorded disagreement. [Negative controls](test_verify.py) challenge altered records. [Model tests](observatory.test.mjs) check schedules, budgets and the bound derived after the run.

The [independent policy reconstruction](policies.py) and [comparison tests](policies.test.mjs) check all 4,810 vectors and ordered sequences, plus 300 feasible diagnostic trees and 12 infeasible cases. These decisions are reconstructed from the protocol because the original record stores summaries. The tests deliberately change a tie, an execution order and a conditional allocation that leave aggregate outcomes unchanged.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/observatory
```

For the commands below, run `cd demonstrations/observatory` from the repository root first.

Run `node run.mjs --check` separately to see the raw forecast comparison. Expect **exit status 1** and `Observatory · 1 discrepancies`. Both affected entries at 12 ticks must show 96 predicted and 72 observed. The [replay test](replay-check.test.mjs) checks the archived records, exit status, complete output and both 96-to-72 differences. It rejects an unexpected success, a crash or a different discrepancy. The [repository replay](../../scripts/replay.mjs) includes this test and the computational checks above. Run `node ../../scripts/replay.mjs` to check the broader collection.

Use `node pack.mjs --build` to regenerate the offline pages. Optional [browser checks](check-pages.mjs) use local Chromium and Playwright. If necessary, set `PLAYWRIGHT_ENTRY` to the absolute path of the Playwright module entry and `CHROME_PATH` to the browser executable before running `node check-pages.mjs`. These checks cover 1,080 telescope frames, fresh and repeated nights, no-report settings, fee decisions, 39 diagnostic settings, 10,400 comparison cells and the forecast explanation.
