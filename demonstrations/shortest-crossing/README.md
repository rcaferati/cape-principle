# The Shortest Crossing

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [15](../../research/conclusions/15-reasoning-sufficiency.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/shortest-crossing`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 07 · Fifteen minutes to the ferry*

**[01 · The Departure Board](index.html)** · **[02 · The Proof of Arrival](proof.html)** · **[03 · The Evening Timetable](timetable.html)**

[Protocol](PLAN.md) · [Frozen predictions](predictions.json) · [Recorded results](results.json) · [Receipt](receipt.json) · [Independent verification](verify.py)

> The direct train takes 14 minutes. The ferry leaves in 15. Should the planner keep looking?

If the passenger wants to catch the ferry, verifying that direct journey settles the question. Now the passenger asks for the fastest route to the pier. The train, the timetable and the work already done are exactly the same. **What counts as sufficient evidence has changed.**

With 60 units of work, the planner that stopped at sufficient evidence verified **10 of 16 answers**. Searching every route verified eight. Reversing the queue gave the lead to exhaustive search. How can the same planner save work over a whole evening yet serve fewer passengers before a cutoff?

## Try the three views

Open the pages locally in a browser. They work offline. Keep them together for navigation.

1. In **[The Departure Board](index.html)**, switch the passenger's request before taking another step. Try stopping at the first route on both *01 · Alder line* and *02 · Alder line · Twin*. The [protocol](PLAN.md) calls these *The faster detour* and *The direct train*. Change the price per bound check to see the total cost of stopping before you decide.
2. In **[The Proof of Arrival](proof.html)**, follow the unfinished routes. Which one could still beat the best train found so far? Compare the first candidate, the earliest point at which the planner can justify its answer and the step at which it actually stops.
3. In **[The Evening Timetable](timetable.html)**, give four planners the same queue. Change the price of checking a branch. Look at the last passenger each planner can serve before its work allowance runs out.

The navigation links keep the selected passenger and search step. **Inspect the full job** jumps to the chosen rule's stop, even if the shift ran out of work. The three presets and **Inspect first difference** select a comparison for you. Editing the price or queue order keeps the current ticket.

## What the worker can use

The passenger gives one of two briefs. **F** asks for a route that reaches Pier within 15 minutes, including arrival exactly at minute 15, or a justified finding that no such route exists. **T** asks for a fastest journey. Any route tied for fastest qualifies.

The reader sees the whole map. The worker inspects one path at a time in first-in, first-out order. Each expansion examines all outgoing tracks in the [published order](PLAN.md#maps-and-expansion-order). A path ending at Pier becomes a candidate. Others join the back of the queue. The worker keeps the shortest candidate found so far, preferring the first discovered on ties.

An **open path** is an unfinished journey the worker has yet to expand. The collection of open paths is the frontier. The reader may spot a shortcut before the worker does. The evaluator's exhaustive answer never informs the worker's search.

## How much evidence suffices?

At the end of expansion $t$, let $U_t$ be the shortest complete time found so far. Write $F_t$ for the frontier and $d(p)$ for the minutes already travelled along a path $p$. Define

$$
L_t=\min_{p\in F_t} d(p).
$$

The minimum of an empty set is infinity. Before the first candidate, the planner continues whenever any path remains open.

Every possible journey either has been discovered or starts with an open path. This holds at Central. Expanding a path replaces it with all its extensions, each of which either reaches Pier or enters the frontier. That preserves coverage. All travel times are positive, so extending any path can only increase its duration. If $T^*$ is the true fastest time and at least one candidate exists, then

$$
\min(U_t,L_t)\le T^* \le U_t.
$$

| Claim | Evidence required by this planner |
| --- | --- |
| This train catches the ferry | Validate the route with $U_t\le15$. Other trains cannot invalidate that journey. |
| No train catches the ferry | Every candidate is late and every open path has already taken more than 15 minutes. |
| This is a fastest route | Validate the route and check that $U_t\le L_t$. The bounds above then force $T^*=U_t$. |

An open path at exactly 15 minutes still fails this planner's strict test for ruling out the ferry. A sharper test could exploit the fact that at least one positive leg remains. The demonstration asks when this particular proof suffices. Other proofs can settle some cases earlier.

### When a correct answer still needs work

Consider the two opening maps. Central has three departures. The direct journey takes 14 minutes. Reaching A takes six and reaching B takes 15. The worker has inspected three tracks. It can now validate the direct route in one more work unit and settle the ferry question.

For the fastest route, the first test gives $U_1=14$ and $L_1=6$. The branch through A still matters. Both maps have a one-minute leg from B to Pier. Only the last leg from A differs.

| Map | Via A | Claiming the direct train is fastest at step 1 | Fastest journey certified at step 2 |
| --- | --- | --- | --- |
| The faster detour | $6+5=11$ | Wrong | Via A in 11 minutes |
| The direct train | $6+10=16$ | Correct without proof | Direct in 14 minutes |

After expanding A, the remaining branch through B already costs 15 minutes. On either map the worker can now prove the fastest time without inspecting the final leg from B. **On the second map the extra work changes only what the planner can justify.** Both cases matched prediction P1.

## Four ways to stop

| Rule | When it stops | When it checks the evidence |
| --- | --- | --- |
| First candidate | As soon as a route appears | At that stop |
| Fixed allowance | After two expansions, continuing if no route has appeared | At that stop |
| Exhaustive | When no paths remain open | At that stop |
| Sufficient evidence | At the first expansion with a candidate and a sufficient proof | At each expansion with a candidate |

All four stop at exhaustion at the latest. On the ferry brief, a planner with only late candidates submits **NONE** when it stops. It may be wrong. A cutoff partway through a job yields no submission at all.

The evaluator distinguishes a verified answer, a correct answer without sufficient proof, a wrong answer and an unfinished job. A correct guess earns credit for factual accuracy. The primary score counts verified answers only.

Across all eight maps, both briefs and all four stopping rules, no certified answer was wrong. On four of the eight fastest-route requests, the sufficient rule could stop before exhaustion. Both counts matched P6.

## What does checking cost?

Travel minutes measure a passenger's journey. Work units measure the planner's operations. The ferry deadline places no limit on work units in this model.

For a rule $r$ on job $j$, let $e$ count inspected edges, $h$ count distinct open paths whose bounds the planner checked, and $v$ count legs in the route submitted for validation. A **NONE** answer has $v=0$. At a price $b$ per new bound, total work is

$$
C_{r,j}(b)=e_{r,j}+b\,h_{r,j}+v_{r,j}.
$$

Every required bound test covers the entire frontier. If a checked path survives until the next test, the worker reuses its bound for free. Each new child needs its own check. A valid route to the ferry needs no frontier test. A final successful check is charged once. Failed checks consume work too.

Compare the sufficient rule $s$ with the exhaustive rule $a$ on the same job. Exhaustion leaves no open paths to check. Subtracting their costs gives

$$
C_a-C_s=(e_a-e_s)+(v_a-v_s)-b\,h_s.
$$

An early proof saves work when the inspection and validation work it avoids exceeds the cost of finding that proof. On a fastest-route request, both rules can return the same journey while spending different amounts of work establishing it.

**Try a manual decision.** On *Alder line*, ask for the fastest journey and expand Alder. At step two the planner has inspected four edges. Stopping now requires one bound check and two legs of validation, for a total of $6+b$. Finishing the search costs seven units including validation. At $b=0$ stopping wins, at $b=1$ they tie and at $b=3$ continuing wins. The Departure Board charges for a single manual checkpoint. The automatic sufficient rule already tested two paths at step one and reuses the surviving bound at step two. Its whole job costs $6+2b$.

### When proving enough costs more

Try these two fastest-route cases at $b=1$. Both comparisons matched P5.

| Map | Sufficient evidence | Exhaustive | Why the costs differ |
| --- | ---: | ---: | --- |
| High ground | $3+2+1=6$ | $9+0+1=10$ | Both open branches already cost at least 14 minutes. Two bound checks save six edge inspections. |
| Outer loop (The long way round) | $9+4+2=15$ | $9+0+2=11$ | The bounds remain too low to settle the decision. The planner pays for four checks and still inspects every edge. |

Summing the [recorded work](results.json) over a full evening gives the following totals. Here the allowance is large enough to finish every attempt. An answer can consume work even if it fails.

| Rule | Inspected edges | New bounds | Legs validated | Work at $b=1$ | Verified out of 16 |
| --- | ---: | ---: | ---: | ---: | ---: |
| First candidate | 50 | 22 | 14 | 86 | 6 |
| Fixed allowance | 68 | 15 | 17 | 100 | 10 |
| Exhaustive | 102 | 0 | 26 | 128 | 16 |
| Sufficient evidence | 73 | 26 | 24 | 123 | 16 |

The four work totals matched P3. The sufficient rule used **97, 123, 149 and 175** units at the four tested prices, as forecast in P4. Both the sufficient and exhaustive rules verified every answer. Their full-evening costs cross where

$$
97+26b=128 \quad\Longrightarrow\quad b=\frac{31}{26}\approx1.19.
$$

That crossing follows from the linear pricing rule. It lies between tested prices. At one unit per check the sufficient rule saves five units. At two it costs 21 extra. Changing the price leaves the stopping decisions fixed because these rules never consult the price when deciding whether to check.

**A breakdown after collection.** At $b=1$, the eight ferry requests cost 48 units under the sufficient rule and 63 under exhaustion. The eight fastest-route requests cost 75 and 65 respectively. The five-unit saving across the evening combines a saving of 15 on one brief with an extra cost of ten on the other.

## Spending one evening's allowance

Each planner receives the same ordered queue of requests and its own budget $B$. Search starts fresh on each job. Let $D_{r,i}$ be the total cost of completing the first $i$ jobs. With $D_{r,0}=0$ and $z_{r,i}=1$ for a verified answer and zero otherwise,

$$
D_{r,i}=\sum_{j=1}^{i} C_{r,j}(b),\qquad
S_r(B,b)=\sum_{i=1}^{16} \mathbf{1}\{D_{r,i}\le B\}\,z_{r,i}.
$$

The worker cannot skip a difficult request. If the next job does not fit, it spends the remaining allowance on that job and receives no credit for partial work. Unused work is $\max(0,B-D_{r,16})$. Each step in the score corresponds to a verified answer crossing the budget threshold. Earlier savings help the score only if they bring another verified answer within reach.

### The primary test

The [frozen comparison](predictions.json) starts with the faster detour and alternates the ferry and fastest requests on each map. Each worker has 60 units and pays one per new bound. All four rows matched P2.

| Rule | Verified | Correct without proof | Wrong | Unfinished |
| --- | ---: | ---: | ---: | ---: |
| First candidate | 6 | 3 | 2 | 5 |
| Fixed allowance | 9 | 0 | 1 | 6 |
| Exhaustive | 8 | 0 | 0 | 8 |
| Sufficient evidence | 10 | 0 | 0 | 6 |

The first-candidate rule completed the most attempts. Counting correct answers alone would give it nine, the same as the fixed allowance. Three of those nine lacked proof. Exhaustive search finished its eighth job at 58 units. Its ninth would require a total of 63. The sufficient rule finished ten at 59 units.

**A reversal identified after collection.** In the [Evening Timetable](timetable.html), reverse the same queue while keeping both the budget and the price fixed. Exhaustive search now verifies **six** answers and the sufficient rule **five**. The first jobs include *Two transfers* and the weak bounds on *Outer loop*. Exhaustion finishes its sixth request at 58 units. The sufficient rule would need 64. The full-evening costs are unchanged. The order determines which savings arrive in time to help.

## Four observations after collection

These [additional calculations](observations.test.mjs) use the recorded journeys. The six frozen predictions and the primary comparison above remain unchanged.

### 1. Reuse changes which rule saves work

The sufficient planner checks open paths 39 times across its checkpoints. Within each job, count each distinct path once and the bill falls to 26 checks. The other 13 checks reuse an earlier result. Hold the stopping points fixed and change only the price of reusing that information.

| Charging policy | Full evening | Work at $b=1$ |
| --- | ---: | ---: |
| Sufficient, reuse free | $97+26b$ | 123 |
| Exhaustive | $128$ | 128 |
| Sufficient, pay again each time | $97+39b$ | 136 |

Charging again turns a five-unit saving into an eight-unit penalty. Reuse helps here because the elapsed time on an unchanged path stays valid throughout the search. A new child needs its own check.

### 2. The two briefs have different break-even prices

Sum inspected edges and validation legs separately from bound checks for each group of eight requests. Equating each group's sufficient cost to its exhaustive cost gives two thresholds.

| Request | Sufficient | Exhaustive | Break-even price per check |
| --- | ---: | ---: | ---: |
| Catch the ferry | $41+7b$ | 63 | $22/7\approx3.143$ |
| Find a fastest route | $56+19b$ | 65 | $9/19\approx0.474$ |

The ferry threshold is about 6.6 times the fastest-route threshold. A timely journey settles the ferry question immediately. On a fastest-route request, even a timely journey can leave many alternatives to rule out. These thresholds follow from the linear model. The first lies beyond the highest tested price of three.

### 3. How often does the queue change the outcome?

Keep $B=60$ and $b=1$. Give every ordering of the 16 distinct requests equal weight, and give both planners the same ordering. Every completed job earns a verified answer under either rule.

| Higher verified count | Orders | Share of $16!$ |
| --- | ---: | ---: |
| Sufficient evidence | 8,561,123,020,800 | 40.92% |
| Tie | 8,218,099,814,400 | 39.28% |
| Exhaustive | 4,143,567,052,800 | 19.80% |

For an exact count, group queues by the set of $k$ passengers both planners finish before the first job that at least one cannot finish. Costs are positive, so every ordering of that set fits both budgets. Fix the next passenger. If only one planner can finish that job, it wins. If neither can, the scores tie. Each such choice accounts for $k!(15-k)!$ orders including the unserved tail.

A second count works backwards. If neither planner can finish the full list, removing its final job leaves both scores unchanged. Sum over each possible final job until at least one planner can finish the remaining list. Both methods account for all **20,922,789,888,000** orders. The shares describe this constructed workload under uniform ordering. Actual passenger frequencies are unknown.

### 4. A rule can adapt to the request

Try one additional rule. For a ferry passenger, validate the first timely route or search to exhaustion before reporting failure. For a fastest-route passenger, always exhaust the search. This decision uses the brief and candidates already discovered. It never consults the evaluator's answer.

Every stop either validates a timely route or has an empty frontier. The rule pays for zero bound checks. Across these maps the ferry jobs cost 42 units and the fastest jobs cost 65, giving **107 units for 16 verified answers** at each tested price. In forward order, jobs ten and eleven finish at 57 and 61 units. The rule therefore ties the primary leader at ten verified answers under the 60-unit limit.

At $b=1$ it saves 16 units over the sufficient rule. At $b=0$ the sufficient rule finishes in 97 units and wins on total work. This example, devised after collection, shows why finding the earliest sufficient proof and minimizing the work spent obtaining a proof are different objectives.

## What this demonstrates

> **Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.**

The [Reasoning Sufficiency Principle](../../FORMALISM.md#8-allocating-effort) asks what another step could change, what it would cost and what it would displace. For a real tool, expose the current candidate, the evidence still missing and the price of obtaining it. Let the agent decide whether to continue within the brief.

The maps are small, deliberately chosen and deterministic. They give no estimate of how common these cases are. A different processing order, a tighter bound or an interface that certifies routes for the worker can change the ranking. These work units measure operations in a stated procedure. They cannot measure a model's hidden reasoning or establish the best stopping rule for every objective.

## Reproduce and audit

The [freeze manifest](freeze.sha256) covers the [protocol](PLAN.md), [record schema](RECORD.md), [predictions](predictions.json), [engine](rail.mjs), [collector](run.mjs) and [lock utility](lock.mjs). The [local seal](lock.json) records 23 December 2026 at 19:11:32.741 UTC. [Collection began](run-start.json) at 19:11:48.671 UTC. These are local timestamps without external attestation.

The collector stored its observations before comparing them with the forecast. The [receipt](receipt.json) records zero discrepancies across six prediction groups. These checks use the same maps and traces. They do not constitute six independent replications.

The [Python audit](verify.py) independently reconstructs the search from simple journeys and their prefixes. The [negative controls](test_verify.py) challenge the evidence, including a frontier with an open branch removed. Omitting that branch could turn a premature stop into an apparently valid proof.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

Two further checks protect the interactive results.

- At commitment the [manual verifier](certificates.mjs) reconstructs the discovered candidate, open paths, proof and charges from the printed edges before displaying a verdict. Its [tests](certificates.test.mjs) check all 58 possible stops at four prices and reject fabricated claims, including a tied route the planner has yet to discover.
- The [passenger audit](test_ledger.py) compares 148,224 JavaScript ledger rows with the independent Python reconstruction. Swapping two equally priced requests in the ferry-first order changes 6,176 identities across 3,088 shifts while leaving totals intact. The test detects the swap in every affected shift.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/shortest-crossing
```

For the commands below, run `cd demonstrations/shortest-crossing` from the repository root first.

The [repository replay](../../scripts/replay.mjs) includes the collector replay, both test suites, independent reconstruction and all three page comparisons. Use `node pack.mjs --build` to regenerate the offline pages.

Run `node check-pages.mjs` with local Playwright and Chromium for the [browser checks](check-pages.mjs). Set PLAYWRIGHT_ENTRY and CHROME_PATH if needed. The [decision checks](check-decisions.mjs) cover navigation, manual commitments, accessible deadlines, 232 manual bills, 960 proof states and all 148,224 displayed passenger outcomes.
