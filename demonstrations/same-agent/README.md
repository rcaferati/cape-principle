# The Same Agent

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [11](../../research/conclusions/11-efficiency-and-effective-intelligence.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/same-agent`. The command prepares the original evidence paths in a temporary directory.

*CAPE · Demonstration 08 · The Effective Intelligence Hypothesis*

[01 · The Split Replay](index.html) · [02 · The Ledger of Outcomes](ledger.html) · [03 · The Performance Curves](curves.html) · [04 · The Evidence Room](evidence.html)

> Two copies of the same planner have eight units of work to install a vase, a bust and a lyre. They have the same instructions and the same twelve operations. Can the order of those operations decide who finishes?

The four HTML files work offline. Keep them together for navigation. Open the [split replay](index.html) on museum commission **M09, round 3**. Predict the result before stepping through the two catalogues.

Both copies first read D3, a card for the urn, which must stay in storage. The next cards differ. The interleaved catalogue offers B1 for the bust. The grouped catalogue offers D1, another way to move the urn.

By the fourth read, the interleaved planner has seen D3, B1, C3 and A2. It tests A2 B1 C3 at step five and commits at six. The vase goes to bay 2, the bust to bay 1 and the lyre to bay 3 alongside the locked idol. Execution costs three. The grouped planner reaches its eighth read without seeing **any card for the vase**. It makes no changes.

Raise the planning allowance to 13. Now the grouped planner also finishes. Its first test failed because C1 would damage the idol. The next plan, A2 B1 C2, preserves the idol and costs four. Both satisfy the same brief.

The replay keeps an inspected card and the current step when you visit the other views. A smaller budget can bring the cutoff earlier. Changing the budget clears your prediction so it is scored only under the conditions you chose. Rewind to predict again. When the first difference coincides with the cutoff, the replay explains that step alongside the outcome.

## 08A · What changed across the population?

**With eight planning units, Scan verified 189 of 864 deliveries in interleaved order and 65 in grouped order.** The difference was −14.35 percentage points. All three families crossed the prespecified ten-point threshold.

The [ledger](ledger.html) pairs presentations of the same job. A **kept** delivery succeeds in both orders. A **gain** succeeds only in grouped order, a **loss** only in interleaved order. Both miss the rest. The shuffled control uses a third permutation of the same cards.

| Family | Pairs | Interleaved | Grouped | Shuffled | Kept | Gained | Lost | Missed | Grouped − interleaved, pp |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Museum | 288 | 51 | 20 | 34 | 12 | 8 | 39 | 229 | −10.76 |
| Ensemble | 288 | 57 | 15 | 52 | 9 | 6 | 48 | 225 | −14.58 |
| Atlas | 288 | 81 | 30 | 70 | 18 | 12 | 63 | 195 | −17.71 |
| All | 864 | 189 | 65 | 156 | 39 | 26 | 150 | 649 | −14.35 |

Each family has eight one-object commissions and sixteen three-object commissions. The [protocol](PLAN.md) includes deliberately impossible and expensive jobs. The generator produced the 72 scored jobs after the freeze. Each job contributes twelve paired presentations, each family 24 equally weighted jobs. These repeats share a brief and card set. The table describes the complete finite population, so it carries no sampling interval.

**Correction to the protocol.** The starting row order in both primary layouts was linked to job content. The [generator](SPEC.md#presentations) adds 70,000 to the job seed to order the rows. This links the first shuffle decision in each stream. In the 48 three-object jobs, the last row before rotation was the omitted object 22 times and its successor in the cycle A → B → C → D → A the other 26 times.

Across the twelve rotations of each job, [every object appears last three times](../../scripts/environmental_effects.py). This balances positions but does not establish independence from job content. The table reports the observed pairs. The [balanced schedule comparison](#a-which-balanced-schedules-pass) checks how the result changes with the starting order.

For layout $\ell$, job $j$ and round $r$, write $Y_{\ell jr}(B)=1$ if a verified commitment appears by planning step $B$, and zero otherwise. Averaging first within job and then within family gives the same weight to every pair because each job has twelve rounds. Kept and missed pairs cancel when subtracting delivery rates.

$$
\Delta_f(B)=\frac{100}{24}\sum_{j\in f}\frac{1}{12}
\sum_{r=1}^{12}(Y_{Gjr}(B)-Y_{Ijr}(B))
=100\,\frac{\mathrm{gained}_f-\mathrm{lost}_f}{288}.
$$

The [primary test](predictions.json) required $|\Delta_f(8)|\ge10$ in at least two families. Since $0.1\times288=28.8$, a family needed at least 29 net gains or losses. The observed net losses were **31, 42 and 51**. A large loss establishes sensitivity in this test. It gives no reason to recommend grouping.

### How representative are the shuffles?

The shuffled column reports exactly what the frozen generator produced. Its twelve consecutive seeds per job leave **the same card last in all twelve rounds for 68 of 72 jobs**. The other four jobs have only two distinct final cards. In the [shuffle](model.mjs), the first draw selects the last card. Increasing the seed by one moves the first draw by only $12\cdot1664525/2^{32}\approx0.00465$ slots modulo 12 before rounding down. Separate generator streams keep the commission contents out of the ordering procedure, but the related seeds do not guarantee statistical independence.

In E01, the only acceptable card, B3, arrives last in every recorded shuffle. Scan delivers zero of twelve at eight units. Both structured layouts deliver five. A uniformly random permutation gives E01 a success probability of $71/165$, or **43.03%**.

As a post-collection check, count the uniform reference exactly. Fix a set of $k$ cards read before the decisive card. Discard any set already containing a passing plan. Every complete assignment from that set must already have failed. Add the next card, test newly available assignments in ID order and count success only if reads, tests and commitment fit in eight units. This requires $k\le5$. Each successful choice of set and next card represents $k!(11-k)!$ orders. The [count by sets](shuffle.mjs) agrees for every job with a [separate traversal of ordered prefixes](shuffle.test.mjs).

For twelve uniform presentations per job, the expected count is $12\times6{,}141{,}415{,}680/12!=153.86$ rounded, close to the recorded 156. The aggregate hides the concentration on individual jobs. The ledger and curves keep the original shuffles and show this reference separately for the selected jobs. Neither shuffled comparison enters P1.

## What the agent can do

Each catalogue describes four objects, A through D, with three variants apiece. A job names the targets and acceptable variants. Each action requires the original state, permission and an allowed value. It costs one or two execution units. The planner must leave every other object untouched and preserve the protected state after every action.

- **Museum.** Each bay holds two exhibits. The locked idol takes one place in bay 3. Adjacent objects in ABCD cannot share an occupied bay.
- **Ensemble.** Motif values must sum to at most seven. The bass stays fixed.
- **Atlas.** Change the specified borders while preserving every caption and the exceptional frontispiece.

For job $j$, let $\mathcal L_j$ contain all legal plans before applying the execution limit. Define $m_j$ as the minimum total action price over $\mathcal L_j$, with an empty minimum equal to infinity. Permuting card IDs preserves every legal plan and every price. With four execution units, every layout obeys

$$
Y_{\ell jr}(B)\leq\mathbf 1\{m_j\leq4\}.
$$

Of 72 jobs, **46 were feasible, six cost too much and 20 were impossible**. The ceiling is $46/72=552/864=63.89\%$. Reaching that share under a specific planning budget is a separate question.

Every read including navigation costs one planning unit. Testing a complete assignment costs one even if it fails. Committing and checking the result costs one more. Running out before that last step leaves the state unchanged. Memory, sorting and assignment generation are free in this model. Preparing each catalogue costs the environment twelve reference writes, plus eleven shuffle steps for the shuffled control.

Scan considers new combinations after every read. Batch waits for blocks of four reads. Both test in ascending card-ID order within each block and commit to the first passing assignment. Full reads all twelve cards, tests all assignments and selects the cheapest valid option, breaking ties by ID. With $k$ targets it needs at most $12+3^k+1\le40$ units. No worker sees the layout label or adjusts its strategy to the allowance. Truncating the recorded trace therefore gives the outcome at each smaller budget.

For a plan $p$, the last required card determines when testing can begin. With block size $h$ and card positions counted from one, that block ends after

$$
R_{\ell,h}(p)=h\left\lceil\frac{\max_{c\in p}\operatorname{position}_{\ell}(c)}{h}\right\rceil
$$

reads. If $p$ is Scan's or Batch's first passing plan and the $q$th assignment tested overall, verified delivery requires exactly $R_{\ell,h}(p)+q+1$ planning units. Even a plan available very early can miss the cutoff if enough failed tests precede it.

A **cutoff** interrupts work. **Exhaustion** means the worker finished searching without finding an affordable legal plan. At eight units, every unsuccessful Scan run was a cutoff, including 675 interleaved, 799 grouped and 708 shuffled. At forty, each layout delivered 552 and exhausted 312 with every policy. The audit found zero breaches of protected state.

## Why the same card position can have a different cost

Rotate four object rows and three variant columns. Each card occupies every position exactly once per structured layout across the twelve rounds. What changes is **which other cards arrive together**.

For a feasible local job, one card satisfies the brief. Let $u$ be its object's position from 1 to 4 and $v$ its variant's position from 1 to 3. Scan reads $4(v-1)+u$ cards interleaved or $3(u-1)+v$ grouped. It also tests each of the $v$ variants encountered for that object and pays for one commitment. Thus

$$
T_I=u+5v-3,\qquad T_G=3u+2v-2.
$$

Every $(u,v)$ occurs once. Counting the values of $u$ that fit for each $v=1,2,3$ gives

| Allowance | Interleaved | Grouped | Deliveries across 13 feasible local jobs |
| --- | --- | --- | --- |
| 8 | $4+1+0=5$ | $2+2+1=5$ | 65 vs 65 |
| 12 | $4+4+0=8$ | $4+3+2=9$ | 104 vs 117 |

At eight units, the local tie hides **26 gains and 26 losses** across 288 local pairs. The entire net difference came from the 576 distributed pairs. Grouping reveals the third distinct object no earlier than read seven. Even a perfect first assignment needs $7+1+1=9$ units. Interleaving exposes all four objects in four reads. It delivered 124 distributed commissions at eight units. Grouping delivered zero.

## Forecasts and reversals

All [six forecasts](predictions.json) held against the [recorded traces](results.json). Only P1 decided the primary test.

| ID | Frozen prediction | Observation |
| --- | --- | --- |
| P1 | At least two families clear the absolute threshold | Three of three |
| P2 | Grouping reduces overall Scan delivery at eight | 124 fewer |
| P3 | Gains and losses both occur | 26 gains, 150 losses |
| P4 | Grouping leads on local jobs at twelve | 117 vs 104 |
| P5 | Batch changes the net count at eight | 52 vs 140, a net of −88 against Scan's −124 |
| P6 | Full reaches feasibility at forty with identical choices | Every layout attained 552 and chose the same plan per feasible job |

**Which forecasts test distinct claims?** At eight, local gains and losses balance within each job. Grouped cannot finish a distributed job. Every family difference is therefore zero or negative, so P1 implies P2. Each feasible local job supplies two gains and two losses at eight and one net gain at twelve. With no feasible local job there could be no gain at eight. Thus P3 and P4 both follow from the existence of at least one such job. P5 checks how changing the planner changes the comparison. P6 is a required implementation control. The six matches share evidence and logical dependencies.

An exploratory reversal appears in the [performance curves](curves.html). At 23 units Scan delivered 476 interleaved and 474 grouped. At 24 it delivered 483 and 487 respectively. Each layout improved, and the lead changed hands. The gap vanished at forty.

### How much depends on the operating point?

As a sensitivity check after collection, apply the same magnitude and prevalence thresholds to the [curves](curves.html) at every integer allowance. Count a family only if at least 29 more or fewer presentations succeed. This comparison keeps the two structured layouts and all jobs.

| Policy | Allowances where at least two families clear ten points |
| --- | --- |
| Scan | 6 and 8 through 11 |
| Batch | 6, 7 and 11 through 18 |
| Full | None |

At eight, switching from Scan to Batch leaves only the atlas above threshold. The same intervention can have a large effect under one policy and a smaller one under another. These 41 cutoffs reuse the same traces. Their frequency carries no information about how common such budgets are in practice.

## Four observations after collection

These [additional calculations](observations.test.mjs) explore the mechanism and limits of the frozen result. They leave the original population, predictions and verdict unchanged.

### A. Which balanced schedules pass?

The frozen generator picks a starting matrix for each commission. As a sensitivity check, give **all 72 commissions the same starting matrix** and keep the twelve paired rotations. Four object rows and four independent lists of three variants permit $4!(3!)^4=31{,}104$ starting matrices. Each set of twelve rotations has one representative with A first and A1 first in its row. That gives $31{,}104/12=2{,}592$ distinct shared schedules.

| Families clearing ten points at eight units | Shared schedules |
| --- | ---: |
| Three | 1,386 |
| Two | 1,194 |
| One | 12 |
| Zero | 0 |

**2,580 of 2,592 schedules pass the two-family criterion (99.54%).** Averaging across these schedules gives grouped-minus-interleaved changes of −10.15 points for Museum, −15.66 for Ensemble and −17.28 for Atlas. These are exact results for the shared-schedule construction. They give no prevalence estimate for other agents or workloads.

The twelve exceptions matter. Start with rows ABCD and variant orders 132, 123, 132, 132 respectively. The sealed planner verifies 41 versus 20 in Museum, 43 versus 15 in Ensemble and 78 versus 30 in Atlas. Only Atlas clears the threshold. Each card still occupies every slot once. The joint arrival times changed.

**Independent schedules.** [What changes when every job draws its own balanced schedule?](../../research/methodology/job-schedules.md) The extension compares the two-family and three-family criteria and tests the direction of the effect at 24 units.

### B. How much distributed work does the verdict require?

Keep the frozen schedules and the relative weights within each brief type. Give distributed briefs a common share $w$ of each family's workload and local briefs the remaining $1-w$. The local net is zero. Each family has 192 distributed pairs, with interleaved advantages $L_f$ of 31, 42 and 51 respectively. In percentage points,

$$
\Delta_f(w)=-100w\,L_f/192.
$$

The ten-point threshold is $w\ge19.2/L_f$. Atlas qualifies first at 37.65%, Ensemble at 45.71% and Museum at 61.94%. The **two-family criterion holds exactly when $w\ge16/35$**. At 40% only Atlas qualifies. At 50% two families qualify. At the original two-thirds share all three qualify. This calculation changes the weights alone.

### C. Equal delivery can conceal different execution

At forty units, each policy delivers every feasible presentation in both structured layouts. Compare the committed card IDs and actual execution charges within those same pairs.

| Policy | Both verified | Different plans | Grouped cheaper | Grouped dearer |
| --- | ---: | ---: | ---: | ---: |
| Scan | 552 | 174 | 11 | 29 |
| Batch | 552 | 191 | 11 | 34 |
| Full | 552 | 0 | 0 | 0 |

Scan chooses a different valid plan in **31.52%** of successful pairs. Forty pairs also differ in price. Batch changes 45 prices. Full's exhaustive comparison and canonical tie break eliminate both differences. The same delivery rate can hide changes in what the worker produces and how much it spends.

### D. Where did the 36 additional deliveries come from?

On distributed briefs at eight units, interleaved Scan and Batch share 88 successful first tests. Scan recovers another 36 after an initial rejection, split 11, 14 and 11 across Museum, Ensemble and Atlas. Each recovery uses five reads, two tests and one commitment.

$$
5+2+1=8.
$$

Batch waits for the next four-card boundary before testing a newly available alternative. That leaves too little work to commit. Grouped delivers no distributed commissions with either policy. On local briefs the two layouts tie at 65 each for Scan and 52 each for Batch. The 36 recoveries therefore explain the entire change in the **paired difference**, from −124 to −88. The value of the fifth card depends on when the planner can use it and how much work remains.

## 08B · Recorded workers

The [Evidence Room](evidence.html) preserves the original questions and paired 95% intervals. The [study notes](ARCHIVE.md) give the weighting and uncertainty calculations. These historical estimates have different units and interventions. They contribute no votes to 08A.

- **10D.** Adding Swap to Move changed reach. Luna's weighted delivery rose 13.46 points [8.93, 17.99]. Each menu had two attempts per target on 200 targets, weighted to 40,320 orders.
- **12D.** Aligning evidence across 384 matched menus at a 512-token report allowance raised choice accuracy by 15.89 points [9.38, 22.14] for Qwen and 6.77 [1.04, 12.24] for SmolLM2. Three SmolLM2 forecasts missed.
- **13E.2.** With joined swaps Qwen solved one of 144 newly attainable cases. Across 40 jobs and twelve matched seed blocks it delivered 13 versus 17, a change of −0.83 points [−2.29, 0.63]. The predicted five-point gain failed.

The [archive’s 24 orders](ARCHIVE.md#13e2--could-the-worker-use-two-reliable-shortcuts) assume enough commands. With the worker’s three-command limit, [Single reaches 15 orders and Joined reaches 23](../../experiments/agents/13e-2-direct-worker/README.md#what-three-commands-can-reach) even when work is free.

## Reproduce and audit

The [manifest](freeze.sha256) seals the protocol, [specification](SPEC.md), forecasts, [model](model.mjs), [collector](run.mjs) and lock utility. The [seal](lock.json) records 23 December 2026 at 19:29:52.306 UTC. [Collection](run-start.json) started at 19:29:56.464 and the [receipt](receipt.json) closed at 19:29:56.620. These timestamps are local and have no external attestation.

The [independent audit](verify.py) enumerates final assignments, reconstructs tests from card positions, checks all 7,776 traces and recounts outcomes at 41 budgets. [Negative controls](test_verify.py) include changed prices, future evidence, dropped pairs and temporary damage. The [archive checker](archive.py) reconstructs the [extract](archive.json) when original records are present. A portable copy checks its pinned digest.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

Before packaging any page, the [supplementary execution audit](execution.mjs) reconstructs each assignment from card positions and verifies the selected operations and every intermediate state. It checks permission, cumulative charges, untouched slots, family constraints and protected fields. It also counts actual calls to the sequential reader. The 7,776 executions used 81,502 reads, with 4,968 commitments and 12,096 intermediate states. The [execution tests](execution.test.mjs) include deliberately unlogged extra reads after later winning blocks, forged costs and transient changes to an untouched object.

The [historical audit](archive.py) checks the primary 13E.2 command bindings, paired requests, replies and disturbance histories against the source records when present. The [portable tests](test_archive.py) reject missing or duplicated disturbances, incorrect commands and altered state histories even without those source files. The [provenance notes](ARCHIVE.md) explain the difference between reconstruction and portable integrity checks.

From the repository root, run the portable check. The optional browser check also needs local Playwright and Chromium.

```sh
node scripts/contribution.mjs test demonstrations/same-agent
node scripts/browser.mjs
```

To rebuild the pages, run `cd demonstrations/same-agent` from the repository root first.

The [repository replay](../../scripts/replay.mjs) includes the collector replay, both test suites, independent reconstruction, historical checks and four offline page comparisons. Rebuild the pages with `node pack.mjs --build`. The [browser checks](check-pages.mjs) and [review checks](check-review.mjs) exercise the linked views, milestones and signed intervals in an isolated offline browser. Set PLAYWRIGHT_ENTRY and CHROME_PATH to your local module entry and executable if needed.

## A design decision

For a worker coordinating several objects under a tight allowance, offer an early view across objects. For a local correction, try keeping alternatives together. Measure both against the actual job mix. These worlds share a deliberately simple search procedure and a chosen price model. The magnitude here cannot establish how often changing an interface improves performance across agents in general.


## Questions for further study

**What arrives together?** Every individual card had the same distribution of positions across the two structured layouts. A planner that must combine cards depends on their joint availability. The timing of the last required operation can determine whether an entire plan fits. Test whether this persists with indexed retrieval and planners that adapt to the remaining budget.

**Whose work changed hands?** A net tie concealed 52 changed deliveries. Compare paired losses alongside mean gains, especially on objectives that earlier versions could handle. The [historical evidence](ARCHIVE.md) includes a case where the new reachable set grew and the delivery estimate fell.

**Where does the effect survive?** Compare the price of obtaining evidence in [The Shortest Crossing](../shortest-crossing/README.md) and the work a tool takes over in [The Printing House](../printing-house/README.md). Reprice memory, assignment generation and sorting before extending the magnitude claim beyond this planner. Keep the question of prevalence open.

The worker evidence uses selected observations from [10D](../../experiments/agents/10d-realization-gap/README.md), [12D](../../experiments/agents/12d-competence-window/README.md) and [13E.2](../../experiments/agents/13e-2-direct-worker/README.md). Each study explains the limits of its replay.
