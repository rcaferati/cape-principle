# What the evidence says about CAPE

[Conclusions by question](README.md#conclusions) · [Three project claims](#three-claims-with-different-tests) · [Forecasts](#can-we-engineer-a-predictable-improvement) · [Challenge a claim](../../CONTRIBUTING.md#challenge-a-claim)

**An interface can make more work attainable while the agent using it delivers less.** The [same design change](#the-effective-intelligence-hypothesis) helped one planner and hurt another. Each conclusion below pairs a finding with its boundary and a question that could change the answer.

## Evidence by conclusion

The [mathematical formalism](../../FORMALISM.md) states the assumptions behind each result. The [experiment index](../../experiments/README.md) distinguishes complete studies, selected calculations and reports. The [field notes](../field-notes/studies.md) report additional observations whose original recordings are outside this collection. Replaying a result checks the calculation without adding an independent sample.

<a id="evidence-01"></a>

### 01 · The Relativity of Optimality

In [Pattern Foundry](../../demonstrations/pattern-foundry/README.md#frozen-comparison), changing the brief from emblem to poster reverses the ranking of the individual and symmetry brushes at four strokes. In [The Portrait Gallery](../../experiments/prediction/11e-design/evidence/RESULTS.md), Preview gave the tested controller the highest average delivery rate. Recovery led when all four presses had to succeed. A [post-run comparison](01-optimal-interfaces.md#a-worked-example-from-cape-11e) found that Recovery led on both criteria with optimal route choices.

*Does selecting a tool for each brief still pay after switching costs?* [Full argument](01-optimal-interfaces.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-02"></a>

### 02 · The Price of Freedom

Even with [the approval queue known](../field-notes/studies.md#f09), an early placement blocked 64 of 128 sequences. In [The Last Cut](../../demonstrations/last-cut/README.md#when-did-the-client-lose-the-choice), the first delivery can take away the right to choose on day three. In the [revision log](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#what-changed), five reads suffice for either an audit or a withdrawal in 3,960 histories. Only 720 allow that promise before reading.

*What would it cost to preserve the choice until the user decides?* [Full argument](02-future-freedom.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-03"></a>

### 03 · The Intelligence of Forgetting

[Tracking the highest revision](../field-notes/studies.md#e05) saved estimated process CPU energy in all 48 comparisons of supplied programs. In [E06](../field-notes/studies.md#e06), three of six model-written programs retained the maximum. Each used 60.39% fewer history reads than rescanning and still used twice the allowed number. All six gave correct answers. None met the read budget. A [retrospective ranking reversal](../field-notes/studies.md#e07a) at 600 J [failed to repeat](../field-notes/studies.md#e07b).

*At equal reliability, can later savings repay discovery and maintenance?* [Full argument](03-better-representations.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-04"></a>

### 04 · The Power and Burden of Complexity

[One comparison per arrival](../field-notes/studies.md#s03) sufficed for all 5,040 orders of seven revisions. In [The Printing House](../../demonstrations/printing-house/README.md#four-presses-two-independent-decisions), two presses support the same 262,144 editions at a fixed year. Correcting the year requires seven submitted values on one press and one on the other. A full redesign requires seven on both. In a [post-run count](../../demonstrations/printing-house/README.md#2-fewer-assignments-can-mean-more-bytes), 52 of 78 patches that saved assignments sent more bytes.

*Which costs grow when the number of protected exceptions rises?* [Full argument](04-expressive-and-operational-complexity.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-05"></a>

### 05 · The Freedom to Remain Uncertain

In [The Cost of Forgetting](../field-notes/studies.md#e03), two reads leave 96 possible histories in each example. All 96 agree on the next revision in one case. In the other, 72 require revision 6 and 24 require revision 5. With five reads, [two extra bits](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md) preserved both withdrawal and audit on all 20,160 histories. One bit settled 18,960 withdrawals, missing the prediction of full coverage.

In [The Lost Confirmation](../field-notes/studies.md#f07), both immediate retries used two calls and 36 tokens. Only the operation that enforced a single result from the first attempt verified all 88 disturbed cases. The executor still had to coordinate attempts and retain the result.

*Which distinctions become essential if the user gains a new operation?* [Full argument](05-sufficient-information.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-06"></a>

### 06 · The Integrity of the Path

In [The Revision](../field-notes/studies.md#f05), both stack strategies reached the right ending in all 512 orders. Private replay protected unrelated choices throughout all 512. Public replay did so in one. A post-run comparison in [The Cost of Coordination](../field-notes/studies.md#e04) found 576 pairs with identical publications, active entries and displayed values throughout. In each pair, one receipt revealed a duplicate acceptance.

In [The Search Desk’s retrospective test](../../demonstrations/search-desk/history.test.mjs), two implementations with an injected fault agree at every step. An independent check rejects both at the third snapshot. An endpoint can suffice when only the result matters.

*What is the smallest independent record that explains a breach and identifies the first action that caused it?* [Full argument](06-correctness-and-history.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-07"></a>

### 07 · The Timing of Information

In [The Next Decision](../field-notes/studies.md#s05), preview gave 48 correct endings against 24 for later feedback at one edit and one check. We selected this comparison after collection. All 24 extra successes came from unchecked second choices. With five edits and five checks available, both reached 120 correct endings. Preview avoided faulty edits in all 120 orders, later feedback in only 24.

In [The Island Post](../../experiments/prediction/11a-prediction/evidence/README.md#results), earlier information helped the courier when the quote incorporated onward connections. In [The Misleading Forecast](../../experiments/counterexamples/a2-forecast/README.md), an accurate preview could hurt a planner that valued immediate progress over completion.

*When is a slower preview worth more than a cheap retry?* [Full argument](07-timing-of-information.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-08"></a>

### 08 · The Duality of a Shared Rule

In [Who May Write?](../field-notes/studies.md#s04), seven copies of a rule became one. Each design still performed 282,240 account checks. A shared omission affected 13,068 cases against at most 5,040 for one local omission. A [post-run deduction](08-concentration-of-responsibility.md#can-the-same-average-conceal-a-different-risk) shows how equal expected counts can conceal failures concentrated in one release.

In [The Containment](../field-notes/studies.md#s14), all three designs admitted one stale write when the fault affected only the root and 121 when it affected every writer. In [The Cost of Coordination](../field-notes/studies.md#e04), we predicted more incorrect observations from a shared omission than the sum across four separate local tests. Both counts came to 480 on the shared layout. The wrong values differed in 280 of them.

*How often do maintainers introduce each fault and how often does review catch it?* [Full argument](08-concentration-of-responsibility.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-09"></a>

### 09 · The Architecture of Expression

In a post-run comparison of [The Design Session](../field-notes/studies.md#f10), naming one spacing choice reduced the cost of the same verified edit from 174 to 20 message tokens. A preinstalled helper updated 27 fields. In [The Cost of Distinct Decisions](../field-notes/studies.md#s063), three short overrides cost less than two long ones for the same five rules.

In [Pattern Foundry’s retrospective comparison](../../demonstrations/pattern-foundry/README.md#after-the-freeze--which-choices-differ), the adaptive brush reached 2,909 patterns in at most four operations. It kept all 2,517 patterns available to the individual brush but lost 1,050 of the symmetry brush’s 2,517. With enough operations all three reach the same patterns.

*Does the shorter route still support each deliberate exception?* [Full argument](09-architecture-of-expression.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-10"></a>

### 10 · The Architecture of Possibility

At 132 message tokens, a change in first placement let [The Canon](../field-notes/studies.md#f09) complete 99 of 128 approved sequences. The archived rule could complete at most 64 at any message budget on that board. In [The Composition](../field-notes/studies.md#f03), a larger program allowance let the same explicit drawing method cover all 210 briefs, up from ten.

**A failed search alone cannot establish a ceiling.** In [The Last Cut](10-limits-of-computation.md#three-planners-missed-the-same-76-cases), three planners missed the same 76 cases at five visits. More search recovered zero, 18 and 19. In [10F](../field-notes/studies.md#cape-10f), 49 of the 176 targets with all eight receipts verified went unsolved despite a four-action solution for each. Both comparisons are retrospective.

*Which missing operation would make the task possible under the same protections?* [Full argument](10-limits-of-computation.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-11"></a>

### 11 · The Purpose of Efficiency

In [The Seventh Call](../../experiments/prediction/11c-interface/evidence/README.md#results), lowering the cost of conversion first reduced spending without raising clock delivery. Lowering it again allowed 117 more cases to finish. Each used seven calls instead of six. The script followed a fixed rule. It shows what a saving can fund, leaving the value of discretion open.

**After collection.** All 96 [coding submissions](../field-notes/studies.md#s062) passed. At a hypothetical limit of 46–52 tokens, every recorded guarded patch would fit and no distributed patch would. In [The Same Agent](11-efficiency-and-effective-intelligence.md#can-the-saving-travel), each attempt had its own allowance. At 30 units the planner saved 1,179 units overall yet lost three deliveries.

*If agents can choose how to spend a saving, when do they use it to improve the result?* [Full argument](11-efficiency-and-effective-intelligence.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-12"></a>

### 12 · The Anatomy of Agency

In [The Lost Confirmation](../field-notes/studies.md#f07), enforcing one result per intent from the first attempt verified all 88 disturbed requests by tick 2. An ordinary retry verified none at the same message cost. The executor handled storage and coordination. Waiting for conclusive evidence worked in all 88 cases with 48 tokens and time through tick 10. It missed the original deadline in every case.

In the [revision log study](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#what-changed), two extra bits at handoff and five reads kept either request available in all 20,160 histories. The separate prediction that one bit would settle every withdrawal failed in 1,200 histories.

*When is learning what happened cheaper than making the same response safe?* [Full argument](12-choosing-and-acting.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-13"></a>

### 13 · The Direction of Predictability

At three operations in [The Conductor](../../demonstrations/conductor/README.md#factorial-comparison), the same 1,155 scores were possible with ensemble cues under either rule. Free ordering raised the guaranteed count from 696 to 1,155. With individual cues alone it added zero. A [one-operation fee](../../demonstrations/conductor/README.md#sensitivity--what-if-predictable-execution-has-a-price) left 210 guarantees with compulsory ordering and 750 with optional ordering.

**Retrospective checks.** [Applying ensemble cues first](13-intentional-variation-and-creative-freedom.md#how-much-order-is-enough) guaranteed all 1,155 scores even though 6,552 programs still had multiple endings. At [five operations with a fee of one](13-intentional-variation-and-creative-freedom.md#what-would-narrow-the-claim), compulsory submission order gained 636 choices and lost 540.

*Can an agent recognize which scores require that guarantee?* [Full argument](13-intentional-variation-and-creative-freedom.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-14"></a>

### 14 · The Architecture of Capacity

In [the inspection model](../../experiments/budgets/02-budget/evidence/README.md#a-case-we-can-solve-exactly), either removing four required reads or raising the allowance by four doubled coverage from four sizes to eight. The [equivalence](../../FORMALISM.md#6-resources-and-operational-burden) assumes a fixed strategy and one additive budget. Saving memory may leave a call limit untouched.

**Retrospective comparison.** In [A4 and 11C](14-computational-value-of-environmental-architecture.md#the-same-count-different-briefs), an extra call and a change in the price of conversion each let Sprint guarantee 36 of 108 book briefs. Only 18 appeared in both sets. These are unweighted counts.

<a id="clock-job-440"></a>

**11C correction.** The [original walkthrough](../../experiments/prediction/11c-interface/evidence/source/README.md.frozen) gave eight calls for clock job 440. The [protocol](../../experiments/prediction/11c-interface/evidence/FREEZE.md#pipeline-and-acceptance) requires **nine**. Staging and settlement cost two, turning the dials costs five, and submission and audit cost two. Sprint spent seven and stopped before submission. The [forecast](../../experiments/prediction/11c-interface/evidence/predictions.json) and [record](../../experiments/prediction/11c-interface/evidence/results.json) agree at all three prices (clock panels, row index 439). The [current walkthrough](../../experiments/prediction/11c-interface/evidence/README.md#try-the-replay) reflects the correction. The result stands.

*Which choices would an increase in budget have to preserve to match the redesign?* [Full argument](14-computational-value-of-environmental-architecture.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

<a id="evidence-15"></a>

### 15 · The Measure of Enough

In [The Shortest Crossing](../../demonstrations/shortest-crossing/README.md#what-does-checking-cost), both planners verified all 16 answers. Doubling the price per new bound check from one to two raised the cost of early proof from 123 to 149 units. Exhaustive search cost 128 at either price.

**Retrospective comparison.** At a price of one, [three requests](15-reasoning-sufficiency.md#same-answer-same-cost) had a correct answer that different planners reached at the same cost. Only some had proved it. The comparison uses the study’s fixed standard of proof. The [test of that standard](15-reasoning-sufficiency.md#does-the-standard-serve-the-objective) is a separate argument.

In [The Observatory](../../demonstrations/observatory/README.md#experiment-c--when-should-analysis-stop), four ticks allowed a second reading when needed. Across 24 skies, conditional stopping matched the 48 completions of always taking two readings and used 40 readings instead of 48. At twelve ticks, we predicted 96 completions and recorded 72 both without readings and with up to two optional readings.

*What could pass the test and still fail the person who asked for the work?* [Full argument](15-reasoning-sufficiency.md) · [Challenge](../../CONTRIBUTING.md#challenge-a-claim)

[Back to the questions](README.md#conclusions) · [Propose a conclusion](README.md#propose-or-challenge-a-conclusion)

## Three claims with different tests

### The CAPE Principle

> **Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

This is a design objective. We can test whether an intervention preserves intentional variation, removes an unwanted effect and improves delivery. Each requires its own evidence.

In [01](../../experiments/reliability/01-order/README.md) the caller retained every choice of card order while a single publication in request order removed the scheduler’s influence. A live feed that owes the reader every intermediate arrival would fail that same design. In the [F12B offline simulation](../field-notes/studies.md#f12b), earlier ownership tracking preserved the drawing scripts and raised reliable completion from zero to five designs under two types of placement failure. Under the later failure alone both implementations already passed. The initial page attachments still occurred.

**Rejected interpretations.** The [adversarial review](../../docs/series/adversarial/REVIEW.md) found counterexamples to three universal predictions. Removing an action helped one planner. Delaying truthful feedback helped another avoid a misleading cue. Requiring a useful manifest beat making it optional for one reuse strategy. Restricting agents as a general rule also failed its test.

### The Effective Intelligence Hypothesis

> **The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.**

**Supported for the scripted agents tested and for specific changes in Luna’s card tasks. The general magnitude remains open.** In all twelve comparisons in the [adversarial review](../../docs/series/adversarial/REVIEW.md), the difference between the highest and lowest scores reached at least five percentage points. In [A4](../../experiments/counterexamples/a4-combined/evidence/README.md#scores-at-seven-calls), the same change to a bookbinding interface had opposite effects on two scripted planners at seven calls.

| Weighted score | Restricted | Expanded | Change in percentage points |
| --- | ---: | ---: | ---: |
| Best attainable | 80% | 100% | +20 |
| Sprint | 80% | 26.67% | −53.33 |
| Dispatch | 46.67% | 100% | +53.33 |

The two columns change three features together. This comparison establishes an interaction with the decision rule. The [separate interventions](../../experiments/counterexamples/a4-combined/evidence/README.md#scores-at-seven-calls) isolate individual changes. [Sending only requested titles](../field-notes/studies.md#cape-09a) reduced input volume about 367-fold in one replay. In a [separate ranking pilot](../field-notes/studies.md#cape-09b), strings beat the whole list 12 to 6 at a 256-token output cap and 11 to 10 at 1,024. The list also required selection and reordering. [10D](../field-notes/studies.md#cape-10d) tested live strategy choice across the three interfaces of [10A](../../experiments/expression/10a-interfaces/README.md). We have no estimate of a typical effect across agents or of a change in creative quality.

**Why the scores can diverge.** Fix the workload, weights, budget, acceptance rules and protections. Let $V$ be the best attainable score using only observations available in time, $S$ the agent’s verified score under the same rules and $G$ its [realization gap](../../REFERENCE.md#the-realization-gap).

$$
G=V-S,\qquad \Delta S=\Delta V-\Delta G.
$$

If every former policy remains available at the same or lower cost with the same outcomes and protections, $V$ cannot fall. Sprint’s gap grew from 0 to 73.33 points, more than erasing the 20-point increase in $V$. This identity explains the observed difference. A forecast must predict choices or losses before seeing the outcome.

### Can we engineer a predictable improvement?

**We correctly chose an interface in one test and predicted the wrong direction in another.** Separate the choice, the size of the change and transfer to unfamiliar work.

| Test | What held | What challenged the claim |
| --- | --- | --- |
| [10D · Available strategies](../field-notes/studies.md#cape-10d) | Combined improved estimated delivery over Move by 13.46 percentage points, meeting the primary forecast. | The four-action ceiling rose by 35.11 points, widening the estimated distance between delivery and that ceiling. |
| [10E · Feasibility](../../experiments/agents/10e-1-recognition/recognition/index.html#audit) | Both secondary predictions held. Luna distinguished feasible targets above chance and gave fewer incorrect IMPOSSIBLE answers with confirmation. | Confirmation reduced delivery by 8.5 percentage points. The primary forecast required an improvement of at least ten points with a positive lower bound. |
| [10F · Reasoning allowance](../field-notes/studies.md#cape-10f) | With confirmation, increasing the output ceiling from 2,048 to 8,192 eliminated 70 cutoffs in 178 paired attempts. | Solves rose from 47 to 51. Only the cutoff prediction held. Neither a ten-point improvement nor a plateau was established. |
| [11A · Known decision rule](../../experiments/prediction/11a-prediction/README.md) | The predicted gap of 18 deliveries in 216 was exact. | Under a different timetable, revealing the tide early raised the optimum from 204 to 216 while the courier stayed at 117. The forecast relied on knowing the rule. |
| [11B · Valuation](../../experiments/prediction/11b-value/README.md) | Changing the weight given to two fixed cues improved delivery on average. | On one sheet every absolute error halved and the selected value fell from 80 to 70. Ranking determines the decision. |
| [11C · Cheaper execution](../../experiments/prediction/11c-interface/README.md) | With choices fixed, cutting the conversion cost by one call brought 90 books within budget. Cutting it by two brought in another 72 books and 117 clocks. | The first saving brought no clocks within budget. Count the objectives that cross the budget boundary. |
| [11D · Transfer](../../experiments/prediction/11d-transfer/evidence/RESULTS.md) | On unseen tasks and interfaces the forecast matched 91.67% of choices. | Mean absolute gap error was 1.48 points against 0.35 for carrying the old estimate forward. The primary transfer test failed. |
| [11E · Design guidance](../../experiments/prediction/11e-design/evidence/RESULTS.md) | The frozen recommendation, Preview, raised mean delivery from 51.29% to 70.02% at an unchanged 71.96% optimum. | The forecast overstated the gain by 5.90 points. Recovery won when success on every press was required. |

## Four practical tests and their limits

Start with [the objective](#evidence-01), check [which choices survive](#evidence-02), ask [which distinctions matter](#evidence-05) and [verify the required history](#evidence-06). Predictability asks what the agent can count on in advance. Fidelity asks whether the result and its history respected the brief. A [compiler check](../field-notes/studies.md#s07) prevented publication inside a pure decision function while allowing it to authorize a stale reply. [AGENTS.md](../../AGENTS.md) gives the practical checks.

## What must the agent establish before acting?

A reviewer considers delaying a cache check until a fresh reply arrives. Earlier replies can still be waiting. The cache may end with the right revision even if it stored an obsolete one for a tick. The decision depends on which writers can publish **before** the fresh reply and which guarantees already hold.

| Question | Observation | Limit |
| --- | --- | --- |
| How much evidence suffices? | [S12](../field-notes/studies.md#s12) added four private writers without changing a one-fact proof of safety. Giving those writers access to the same key raised the minimum to five. | A follow-up found that running the owner last and inspecting the full trace exposed every failure in this fixture. A different observation can change the problem. |
| What does finding that evidence cost? | [S13](../field-notes/studies.md#s13) needed ten questions to guarantee a verdict with five coupled writers. Every particular verdict had a proof of five facts or fewer. | Each question revealed one bit. The reviewer could compute freely between questions. |
| What can enforcement save? | [S14](../field-notes/studies.md#s14) reduced the bound to six with one mandatory shared rule of unknown correctness. Uncertainty about both the rule and five bypasses raised it to eleven. | Shared checks can themselves fail. In [S06.3](../field-notes/studies.md#s063), including the guard in the audit erased a three-preview saving. |
| What did an agent actually spend and deliver? | A [follow-up analysis in S06.2](../field-notes/studies.md#s062) found shorter submitted patches in all 48 matched pairs. All 96 coding sessions passed. | The task reached a ceiling. Patch length cannot establish a reasoning cost or a change in reliability. Those agents did not perform the S13 inspection task. |

The [inspection calculation](../mathematics/decision-cost.md) gives an exact bound for a specified way of asking questions. To test a claim about agents, hold their objective, authority, evidence access and required checks fixed within each comparison. Vary the interface, record the information sought before commitment and compare verified delivery at the same resource limit. Include setup, coordination and repair costs where they fall. A safe private trial can be the cheapest way to learn.

### How far can one mistake reach?

Three kinds of evidence change the diagnosis.

- **Propagation.** In [S08](../field-notes/studies.md#s08) the same branch carried 40 unwanted writes on a stale reply and 40 required writes on a fresh reply. Cutting the branch lost legitimate behavior.
- **Interaction.** [S09](../field-notes/studies.md#s09) found two callbacks that passed separately and failed together. [S10](../field-notes/studies.md#s10) found a cycle that continued without new input. [S11](../field-notes/studies.md#s11) showed how the same overlap could give linear growth, a plateau or zero duplicates. Compare the four absolute outcomes alongside the interaction.
- **Fault scope.** In the [S14 cascade](../field-notes/studies.md#s14) one faulty local rule admitted one stale write. One faulty shared rule admitted 121. Restricting the shared defect to the root restored the local result. These are conditional consequences. Choosing a design on expected harm would also require evidence about the likelihood and severity of failures.

## What an abstraction can save

> **Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.**

**Distinguish possible, affordable and realized choices.** [10A](../../experiments/expression/10a-interfaces/README.md) found that mixing operations saved at least one call on 18,422 of 40,320 targets even against the cheaper single tool per target. [10B](../../experiments/expression/10b-freedom/README.md) reached every order in five calls with mixing, six with per-target selection and seven with either fixed tool. The eventual range was identical. These are optimal plans. A [bounded search](../../docs/series/explorations/REVIEW.md) gives a counterexample to simply adding tools. A shortcut raised optimal coverage from 6 to 7 of 7, yet a planner with three reads saw its mean coverage fall from 6 to 4.75. A fourth read restored all seven.

**Name the guarantee.** In [10C](../../experiments/reliability/10c-reliability/README.md) interruptions could expose partial edits. When the brief prohibited that exposure, direct, isolated and verified execution guaranteed 71, 1 and 1 orders at four calls. At eleven the counts were 71, 14,897 and 38,710. Direct execution led on quiet work. The cost of staging and recovery buys a specific protection against visible partial orders and uncertain delivery.

## How far the resource argument goes

The [resource competition model](14-computational-value-of-environmental-architecture.md) makes a precise prediction when operational work and objective work consume the same scarce resource. At fixed strategy, removing one required inspection frees the same room as adding one inspection to the budget. An extra unit changes delivery only if a valid plan now fits. Discovery costs, a change of strategy or another binding limit can change the outcome.

The [reasoning sufficiency test](15-reasoning-sufficiency.md#when-should-the-agent-stop) asks what else that inspection might have done. In [A3](../../experiments/counterexamples/a3-work/README.md), mandatory preparation yielded 896 more verified exports than automatic handling for one policy. The gain was **7.29 percentage points across all 12,288 requests**. All 896 additional successes came in the 4,096 requests after training, a gain of **21.875 points** in that phase. Private rehearsal preserved the gain with eight fewer calls per run. Before removing an operation, check what the agent learned from it, what mistakes it could catch and how those functions will survive.

| Claim | Demonstration | Boundary |
| --- | --- | --- |
| Overhead can grow differently from the objective. | In [04](../../experiments/budgets/04-scaling/README.md) full coverage cost 130 units under constant overhead and 1,560 under quadratic overhead, a factor of 12. | These were imposed cost functions. In the [03 replay](../field-notes/studies.md#cape-03) surplus scans rose or fell with request size depending on what the interface returned. |
| The interface can reverse an agent ranking. | In [05](../../experiments/budgets/05-crossover/README.md) the less efficient search guaranteed twice as many objectives at 50 units when assigned a better interface. | The comparison defines ability by worst-case inspections for a specific search problem. A ranking of live models remains untested. |
| Improving the environment can beat improving the agent. | At 50 units in [06](../../experiments/budgets/06-upgrades/README.md), preserving 60% of settings added eight objectives. Even free search added only five. | At five units the agent upgrade won. The comparison charges the agent for inspections and excludes the environment’s internal work. |
| Joint improvements can exceed multiplicative gains. | In [07](../../experiments/budgets/07-interaction/README.md) one configuration covered 17 sizes originally, 20 and 47 separately, and 100 together. The multiplicative prediction was about 55. | At fixed size the inspection savings added exactly. Whole objectives and budget cutoffs also produced ties and smaller gains. |
| The best investment depends on what becomes reachable. | In [08](../../experiments/budgets/08-allocation/README.md), changing the operating limit changed the preferred allocation at fixed prices. | Changing prices also changed the answer. No universal investment split follows from this model. |

## The question for 10D

*This proposal preceded 10D and made no frozen prediction. Compare it with the [results of 10D and 10E](#what-10d-and-10e-changed).*

**When a new interface makes a successful strategy affordable, does a live agent find and use it?**

A direct comparison could use [10A’s three interfaces](../../experiments/expression/10a-interfaces/README.md) for the same rearrangement tasks. Offer swap alone, move alone or both. Hold the model, starting states, permissions, budgets and verification requirements fixed. Let the agent choose its plan without seeing the optimal one. Score the attainable result independently, then verify the submitted actions and the required history. Compare targets newly within reach with targets already affordable under every interface. Keep the effect of giving the agent a guide separate.

Report changes in $V$, $S$ and $G$ together. Higher $V$ with flat or falling $S$ would count against the prediction that the agent converts the added opportunity into better delivery. Higher $S$ at unchanged $V$ would show better use of existing opportunities. Record any protection lost or extra work transferred to the environment. Neither a shorter trace nor a larger menu alone answers the question.

## What 10D and 10E changed

**10D.** [Giving Luna both tools](../field-notes/studies.md#cape-10d) let it solve 41 of 120 attempts that required a combination. On 54 it incorrectly declared the target impossible. That left two practical questions. Can Luna recognize a feasible order? Would telling it the order is feasible help it find a plan?

**10E tested both questions on new orders.** In [10E.1](../field-notes/studies.md#cape-10e1) balanced accuracy reached 63.25%. In [10E.2](../field-notes/studies.md#cape-10e2), confirmation changed neither the operations nor their consequences. All 200 planning targets had a four-action solution. Under this action limit, the gap between attainable and delivered coverage grew from **65.5 to 74 points**. The paired 95% interval for the change in delivery ran from −16 to −1 points.

**What we learned.** The cue discouraged abstention, yet the model hit the output limit on 80 confirmed attempts against 16 unaided. [Compare the paired outcomes](../../experiments/agents/10e-1-recognition/recognition/index.html#planning). Treating all unfinished attempts as wasted reasoning would go beyond the evidence. Dropping them would compare different subsets of orders.

**The follow-up question.** Would extra capacity restore delivery? The [original proposal](../mathematics/study-notes.md#how-we-could-test-the-hypothesis) called for varying the allowance in both conditions.

## What 10F could distinguish

The [replication](../field-notes/studies.md#cape-10f) used fresh attempts at four output ceilings. For the confirmed prompt, moving from 1,024 to 2,048 tokens took solves from 20 to 47 out of 178. The primary comparison from 2,048 to 8,192 gave a smaller, uncertain gain of 2.25 percentage points. The paired 95% interval ran from −6.18 to +10.67 points. At 2,048, the confirmed group solved four more targets than the unaided group. The earlier disadvantage of confirmation did not recur in that estimate.

The output limit, actual usage and value of another reasoning step are different quantities. A fresh attempt can find a shorter path or spend more tokens and still fail. Estimating the [allocation gap](../../REFERENCE.md#the-allocation-gap) would require comparing ways of spending the **same** allowance, using only information available when each decision was made. These budget comparisons leave that question open.
