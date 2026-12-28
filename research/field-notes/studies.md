# Field notes from the CAPE studies

[Research index](../README.md) · [The CAPE Principle](../../README.md)

These notes describe what the original studies measured and where their conclusions stop. Follow the [study codes](../../experiments/README.md#series) to the evidence and verification instructions. Some checks use selected observations. The original live collections remain private.

[Model studies](#cape-10d) · [Figma](#f03) · [Side effects](#s01) · [S08–S14](#when-effects-compound) · [Energy](#e01)

## CAPE 03

Study entry · [03](../../experiments/budgets/03-overhead/README.md)

**Does overhead grow with the task?** A reader scanned every returned layer once to recover selected titles in a ten-row directory. Reading enclosing rows instead of individual titles added 28 scans on average for four titles and 56 for eight. Fetching the whole list reversed the trend. As the request grew, more of the fixed response became useful. All 12,276 reads across four directories returned the requested titles. All four shared one layout.

## CAPE 09A

Study entry · [09A](../../experiments/information/09a-tokens/README.md)

**The token cost of the same answer.** For each of the 45 ways to select eight titles from the archived Studies directory, the reader could receive the whole list or just the ordered strings. Under the `o200k_base` tokenizer, the means were 51,263 and 139.6 tokens, respectively. The ratio was about **367 to 1**. A layout review could require details the strings omit. This comparison measured input volume alone.

## CAPE 09B

Study entry · [09B.1](../../experiments/information/09b-1-copy-ranking/README.md)

**09B.1 · What changes when a model sees more of the document?** In 12 matched synthetic ranking cases with a 256-token output cap, GPT-6 Luna answered 12 correctly from ordered strings, 10 from title layers, 10 from rows and 6 from the whole list. Three whole-list attempts exhausted the cap. At 1,024 tokens the strings and list scores were 11 and 10. Each condition ran once per case. The list also required selection and reordering, so the pilot cannot isolate the effect of input length.

## CAPE 10D

Study entry · [10D](../../experiments/agents/10d-realization-gap/README.md)

**When more orders fit within four actions, how many more can a model deliver?** GPT-6 Luna received 200 eight-card orders drawn from five groups. It had two fresh attempts per order with each of [three interfaces](../../experiments/expression/10a-interfaces/README.md). Each attempt allowed up to four actions and 2,048 output tokens including reasoning. The 1,200 responses were scored by replaying the submitted operations. Estimates weight each group by its share of all 40,320 orders.

The **four-action ceiling** is the fraction of all orders reachable in at most four actions. The last column subtracts estimated delivery from that ceiling before rounding. The study did not establish the best score an eligible policy could achieve under the full [benchmark conditions](../../FORMALISM.md#2-the-two-scores).

| Available operations | Four-action ceiling | Estimated delivery | Estimated distance to ceiling |
| --- | ---: | ---: | ---: |
| Swap | 22.52% | 20.37% | 2.15 points |
| Move | 60.90% | 52.38% | 8.52 points |
| Both | 96.01% | 65.83% | 30.18 points |

**The primary prediction held.** Giving Luna both operations improved delivery over Move by 13.46 percentage points before rounding the individual scores. The paired 95% interval ran from +8.93 to +17.99 points. The test required a gain of at least five points with a lower endpoint above zero. The comparison changed the menu and its description together.

Among 120 attempts requiring both operations, Luna solved 41 and called 54 impossible. On 13 of 60 orders it did both across the two attempts. Retrying just the failures could have mistaken ordinary variation for the effect of a hint.

## CAPE 10E

Study entry · [10E.1](../../experiments/agents/10e-1-recognition/README.md) · [10E.2](../../experiments/agents/10e-2-planning/README.md)

[Explore all 400 orders](../../experiments/agents/10e-1-recognition/recognition/index.html) · [Inspect the forecasts](../../experiments/agents/10e-1-recognition/recognition/index.html#audit)

We excluded every 10D order. Each new task started at ABCDEFGH, allowed both operations and set a four-action limit. Half the orders required exactly four actions and both operations. The other half needed five. The schedule interleaved 800 requests to GPT-6 Luna with fresh contexts, low reasoning effort and a 2,048-token output limit including reasoning.

### CAPE 10E.1

Study entry · [10E.1](../../experiments/agents/10e-1-recognition/README.md)

**[Can Luna recognize feasibility?](../../experiments/agents/10e-1-recognition/recognition/index.html#recognition)** Luna answered YES on 69 of 200 feasible orders and 12 of 200 orders requiring five actions. It answered NO on 127 feasible orders and 184 five-action orders. Four incomplete answers in each group counted as errors.

Balanced accuracy averaged the hit rate of 34.5% and the correct rejection rate of 92%. The result was **63.25%**. Its 95% interval of 59.5% to 67% cleared the 50% benchmark, meeting secondary prediction P2. This tests discrimination near the four-action boundary. The balanced sample cannot estimate the rate of success across all eight-card orders.

### CAPE 10E.2

Study entry · [10E.2](../../experiments/agents/10e-2-planning/README.md)

**[Does confirming feasibility help Luna plan?](../../experiments/agents/10e-1-recognition/recognition/index.html#planning)** Each feasible target received both prompts regardless of its recognition verdict. Only one line changed, from “Feasibility unknown.” to “Verified feasible within four actions.” Neither prompt supplied a move. We replayed the submitted operations and required the exact target in at most four legal steps.

| Outcome across the same 200 targets | Without confirmation | With confirmation |
| --- | ---: | ---: |
| Verified solution | 69 | 52 |
| Incorrect IMPOSSIBLE | 98 | 35 |
| Wrong order | 15 | 29 |
| Too many actions | 2 | 4 |
| Output limit reached | 16 | 80 |

**The primary prediction P1 missed in the opposite direction.** We expected at least ten percentage points of improvement with the lower 95% endpoint above zero. The net change was **−8.5 percentage points**, with a paired 95% interval of −16 to −1. Fewer incorrect IMPOSSIBLE answers met secondary prediction P3.

Luna solved 31 orders in both conditions, 21 only with confirmation and 38 only without it. Neither attempt succeeded on 110. Both intervals in 10E used 10,000 bootstrap samples, keeping each target’s responses together within its feasibility group.

**After scoring**, we compared the sets of 69 feasible orders that received YES and 69 that Luna solved unaided. Only 30 overlapped. The separate recognition verdict never entered the planning prompt. These results cannot establish a sequence of internal reasoning stages.

Compare [FADHGCBE](../../experiments/agents/10e-1-recognition/recognition/index.html?target=FADHGCBE#replay), solved unaided but cut off with confirmation, with [GDEHCABF](../../experiments/agents/10e-1-recognition/recognition/index.html?target=GDEHCABF#replay), called impossible unaided and solved with confirmation. Overall, 20 of the 38 orders solved only unaided hit the output limit with confirmation.

The confirmation added one input token per pair. On 79 of the 80 confirmed attempts cut off by the cap, reported reasoning used all 2,048 output tokens and Luna returned no visible text. A single limit leaves open whether useful search was interrupted or effort was wasted.

**What can readers verify?** The original independent audits checked task labels, requests, recorded responses, scoring and usage against the two protocols. The portable 10E replay retains card orders, actions, outcome labels and aggregate statistics. Readers can inspect these records and replay the plans offline. It omits raw responses, request identifiers and individual usage records. Replaying a plan cannot authenticate a model response or reproduce the original inference.

## CAPE 10F

Study entry · [10F · Original](../../experiments/agents/10f-original/README.md) · [10F · Replication](../../experiments/agents/10f-replication/README.md)

**Reasoning Sufficiency.** Would a higher output limit recover the lost solutions in [10E.2](#cape-10e2)? The first collection stopped after a response failed validation. We excluded all 22 targets it touched and froze the replication on the remaining 178 feasible orders. Each received both prompts at four ceilings in fresh contexts. All 1,424 attempts count. Two unverified responses at 2,048, one per prompt, earned no credit. The output limit covered reasoning and the visible answer.

| Tokens allowed | Solved without confirmation | Solved with confirmation | Cut off with confirmation |
| ---: | ---: | ---: | ---: |
| 1,024 | 20 | 20 | 152 |
| 2,048 | 43 | 47 | 70 |
| 4,096 | 49 | 56 | 0 |
| 8,192 | 47 | 51 | 0 |

**The primary prediction missed.** We expected at least ten percentage points of improvement with confirmation from 2,048 to 8,192 and a positive lower bound. Luna gained 31 solutions and lost 27, a net **+2.25 points** with a paired 95% bootstrap interval from −6.18 to +10.67. Both prompts gained four solutions. Only the forecast about fewer cutoffs held. The last doubling also failed the test for a plateau.

The smaller step from 1,024 to 2,048 improved confirmed delivery by 15.17 points in a secondary comparison. Above 2,048, permission to use more tokens changed actual usage much less. Mean reported reasoning rose from 1,669 to 1,766 tokens at 8,192 with confirmation, counting verified receipts. Each attempt could take a different path. We cannot tell how an interrupted response would have ended or how much work was necessary. The replication used new attempts on a subset of the earlier targets, so it leaves transfer to new tasks open.

**Post-run comparison for [Conclusion 10](../conclusions/10-limits-of-computation.md#which-budget-ran-out).** Group the attempts by target and keep those with a verified receipt in all eight conditions. This excludes two different targets for this comparison only. Of the remaining 176 targets, 49 went unsolved across all eight attempts. Every target had a four-action solution. For `GHBDFCAE` both 1,024-token attempts hit the limit, the confirmed 8,192-token attempt returned the wrong order and the other five declared it impossible. The [10A verifier](../../experiments/expression/10a-interfaces/evidence/README.md#how-we-know-the-paths-are-shortest) checks shortest paths independently. The portable 10E replay shows earlier attempts on the same task family.

## CAPE 13 · Testing the guide

Study entry · [13A](../../experiments/agents/13a-direct/README.md) · [13A.2](../../experiments/agents/13a-2-audit/README.md) · [13E](../../experiments/agents/13e-builders/README.md) · [13E.2](../../experiments/agents/13e-2-direct-worker/README.md) · [13E.3](../../experiments/agents/13e-3-worker-audit/README.md)

Three local pilots with Qwen2.5-Coder-7B-Instruct compared the brief alone, the brief with the core and the brief with the agent guide. Both texts were frozen before the current revision of the operational synthesis. In each pilot we predicted that the guide would improve the primary score over the brief alone by at least five percentage points. All three missed that target.

| Reported outcome per condition | Brief alone | With frozen core | With earlier guide |
| --- | ---: | ---: | ---: |
| 13A · Correct decisions out of 240 | 47 | 46 | 42 |
| 13A.2 · Same tasks with up to 512 tokens for a preparatory report | 49 | 46 | 40 |
| 13E · Verified deliveries out of 480 assigned jobs | 1 | 2 | 1 |
| 13E · Worker calls | 440 | 400 | 480 |

The paired 95% intervals for the change in decision accuracy included zero in both 13A runs.

In 13E only the interface builder received the guidance. Each of 12 builds per condition was assigned the same 40 jobs. One baseline build and two core builds failed installation. Their jobs scored zero without a worker call and stayed in the denominator. With four deliveries across all three conditions, the tie between the brief and the guide gives little evidence of equivalence.

These figures come from the three local Qwen results reports. The original sessions and frozen prompts remain outside this repository. The [operational synthesis](../../README.md#the-operational-synthesis) in the core has since been revised, and the [guide](../../AGENTS.md) has changed. The pilots measured the earlier versions only.

**Unrun proposals.** The 89 investigations exclude 13B (expressive freedom), 13C (reasoning sufficiency), 13D (adaptation) and 13F (distillation).

## F03

Study entry · [F03](../../experiments/expression/f03-composition/README.md)

**The Composition.** Choose one featured card in each grid of 1 through 20 cards. The 210 briefs required moving its illustration and changing its title while keeping the rest editable. At 512 drawing-program tokens per brief, a fixed repeating pattern delivered zero exceptions, explicit drawing commands delivered 10 and a loop with one conditional delivered all 210.

For every 20-card featured brief, the flexible loop used 485 source tokens and the explicit program used 1,917. Both produced the same 127 editable layers and identical pixels in the offline replay. For one ordinary card, explicit commands were cheaper at 185 tokens against 251. A post-run check found that the explicit programs [covered all 210 briefs at 1,917 tokens](../conclusions/10-limits-of-computation.md#a-larger-budget-helped-draw-the-page). These counts describe the tested programs and encoding.

## F05

Study entry · [F05](../../experiments/future-freedom/f05-revision/README.md)

**The Revision.** Ten changes were reversed by repeatedly choosing the oldest or newest remaining decision. Across all 512 orders, public and private undo and replay reached every correct ending. Public replay kept unrelated decisions intact throughout just one order. Private replay published once per reversal and protected them in all 512. At 598 communication tokens, continuous protection earned an average of 11 consecutive revisions out of 20 for public replay and 20 for private replay.

Three other policies reversed a selected decision directly. All protected unrelated decisions in every order. Looking up prior values cost 452 tokens per session, retaining them in receipts cost 366 and asking the editor to restore the named decision cost 340.

In a separate illustration, undoing a spacing decision beneath seven later choices took 15 internal changes and 57 communication tokens for each stack. Public replay exposed 14 intermediate states with a protected choice displaced. The private stack published once. The model assumed atomic publication and excluded the internal costs of copying, checking and publishing. The simulation cannot tell us how often a collaborator would see a temporary change.

The forecast of 511 public orders with a breach held. A separate cost forecast missed. Looking up each old value cost 23.50% more than retaining the values from the original receipts, below the predicted premium of at least 25%.

## F07

Study entry · [F07](../../experiments/reliability/f07-lost-confirmation/README.md)

**The Lost Confirmation.** A request for one editable draft timed out. Across eight designs and eleven disturbed schedules per design, an ordinary retry created 80 duplicates and left eight single results unproven. Each case began with an empty tray, one writer and one intent. Every recovery call returned reliably in one tick. The protected operation verified all 88 by tick 2. Both policies used the same identifier on both attempts, with two calls and 36 communication tokens. Only the protected executor enforced one result per exact intent from the first attempt through late arrivals. Each attempt had separate permission. The executor bore additional storage and coordination costs.

**Retrospective check.** Fix the design and the immediate retry policy. The client saw a timeout followed by an acknowledgment in all eleven schedules. For an ordinary append, ten schedules ended with two drafts and one with a single draft. With enforcement, all eleven ended with one. The [comparison in Conclusion 05](../conclusions/05-sufficient-information.md#when-can-the-interface-remove-the-question) counts possible outcomes for this property alone.

The original could arrive as late as tick 9. Arrivals ran before the read at the same tick. Inspecting at tick 9 verified 80 existing drafts at 27 tokens each. The eight dropped requests needed a replacement at tick 10, bringing each total to 48. Moving inspection from tick 2 to tick 9 lowered the mean from 42.27 to 28.91 tokens. Each extra tick saved $21/11\approx 1.91$ tokens, above P10’s forecast of 0.6 to 1.6. Compared with the immediate protected retry, inspection at tick 9 saved 19.70% on average, exceeding P10’s minimum of 5%. The combined prediction missed.

**Cost breakdown from the recorded messages.** In each dropped case the initial request cost 15 communication tokens, the read and its empty reply cost 12, and the replacement and its acknowledgment cost 21. The study scored complete runs against inclusive limits of 40 tokens and tick 3. The protected retry met both in all 88 cases. Inspection at tick 9 met the token limit in 80 cases and the deadline in none. [Conclusion 12](../conclusions/12-choosing-and-acting.md#the-cost-of-both) examines the token allowance separately.

## F09

Study entry · [F09](../../experiments/future-freedom/f09-canon/README.md)

**The Canon.** The simulated placement rule knew the queue of eight approved designs. Extending the top row with one design left only 1,000 pixels of width beneath it. A group of seven required 7,840. Starting below the previous entry made 9,400 available. Both rules accepted every first group. Across all 128 consecutive groupings, the original rule completed 64 and the alternative completed all 128 in order. The 64 losses all began with a single design. These limits apply to the archived board and placement rule. The model preserved each group and its position in the approval order.

**Post-run comparison for [Conclusion 10](../conclusions/10-limits-of-computation.md#when-132-tokens-beat-the-old-ceiling).** Under `o200k_base`, the requests and replies for a completed sequence of $g$ groups cost $32+20g$ tokens. A budget of 132 covers at most five groups. At 192 the allowance covers eight groups. Of the seven gaps between designs, each divider starts another group. Under the archived rule, a divider in the first gap forces the first design to stand alone and blocks completion. The revised rule permits dividers in all seven gaps. Choosing up to four dividers therefore gives 57 completions under the archived rule and 99 under the revision.

| Placement | 132 tokens | 192 tokens |
| --- | ---: | ---: |
| Archived rule | 57 | 64 |
| Reserve space | 99 | 128 |

Matching sequences by their dividers, the 71 original misses split into seven with too many groups alone, 42 with a first divider alone and 22 with both obstacles. These prices exclude planning, rendering and the cost of changing the implementation. All ten original forecasts held.

## F10

Study entry · [F10](../../experiments/budgets/f10-design-session/README.md)

**The Design Session.** One spacing decision could change 27 fields. With a shared allowance of 512 message tokens for an entire simulated session, the field-by-field workflow completed zero of 288 promotions. A preinstalled helper that expanded design choices completed all 288. Giving each stage its own allowance let both finish. The full comparison went from fields with separate checks (A) to choices with attached receipts (B). Averaging across verification settings attributed 801.78 of the 856.78 tokens saved per session to how the choices were expressed. Attaching receipts saved the remaining 55. The token count excludes the helper’s internal work.

**Post-run comparison.** In all 288 regular sessions, restoring spacing to 156 changed 27 fields on 25 layers. For this edit, the fields workflow with an attached receipt (I) and the choices workflow (B) both used a seven-token receipt. Their requests took 167 and 13 tokens respectively, for totals of 174 and 20. Both produced the same verified draft. This comparison uses the primary `o200k_base` encoding and a menu tailored to the tested briefs.

**Scoring correction.** The original scorer read the wrong names for the two bounds of forecast P6. The corrected scorer and the independent verifier agree. The median of the paired cost ratios was 3.9091, outside the predicted interval of 1.8 to 3.5. The other miss, P7, predicted that listing fields would cost less on the first draft in at least 10% of sessions. It did so in 24 of 288 (8.33%). Both original verdicts stand.

## F12B

Study entry · [F12B](../../experiments/reliability/f12b-contained-creation/README.md)

**Contained creation.** We compared two versions of a custom design plugin in an instrumented offline model. With unchanged drawing scripts, two authorized submissions and 350 drawing tokens per design, the number of designs reliably achievable rose from zero to all five when we included failures both before and after a move. With only the later failures, both versions already delivered all five. Tracking ownership earlier enabled recovery. Both versions still made 123 initial attachments to the current page across the five quiet designs. The model could not establish what a collaborator would see.

## F13

Study entry · [F13](../../experiments/expression/f13-creative-session/README.md)

**The Creative Session.** We predicted a lead of at least two alternatives for the CLI. At 3,072 message tokens, the simulated CLI and MCP workflows each verified seven editable designs. Only the CLI also verified the refinement and promotion. In the uninterrupted session, the original cost gap was 2,718 tokens. Repricing the recorded work with filtered replies and unchanged requests removed 1,700 tokens (62.55% of the gap), leaving 1,018. When both clients also had prepared helpers to expand short requests, only the 24-token setup difference remained. This second comparison excludes the cost of building and maintaining the helpers. The study did not run the official Figma MCP or compare live products.

## S01

Study entry · [S01](../../experiments/reliability/s01-late-reply/README.md)

**The Late Reply.** Checking that a reply belonged to the current request got all 64 final states right. A repeated notification still caused a second write in 24 schedules. Checking whether the reply had already been published prevented those duplicates in both JavaScript and compiled TypeScript. The result depends on a requirement to publish exactly once.

## S02

Study entry · [S02](../../experiments/reliability/s02-cleanup-order/README.md)

**The Cleanup Order.** Panels shared settings. Clearing a setting to its default upon closure passed all 48 ending checks and only 12 complete histories. Popping a stack passed 30 histories. Tracking which panels remained active passed all 48. That registry used additional state. Counting writes alone would miss its upkeep.

## S03

Study entry · [S03](../../experiments/coordination/s03-growing-repository/README.md)

**The Growing Repository.** Seven revisions arriving once each give 5,040 orders. Publishing every new high permits 64 sequences of visible updates. Each sequence is an increasing subset of revisions 1 through 6 followed by 7. Comparing each arrival with the current maximum passed all 5,040 histories. Publishing every arrival passed one. Waiting for 7 passed 720. The experiment supplied the comparison rule. How much reasoning it takes to discover that rule remains open.

## S04

Study entry · [S04](../../experiments/verification/s04-who-may-write/README.md)

**Who May Write?** With seven writers, all three complete implementations agreed on 40,320 cases and performed 282,240 account checks each. Among the 35,280 cases containing one previous-account reply, deliberately omitting one local check caused 720 to 5,040 failures, depending on its location. Omitting the shared check caused 13,068. In 8,028 of those cases the display ended correctly. The [seven hypothetical releases](../conclusions/08-concentration-of-responsibility.md#can-the-same-average-conceal-a-different-risk) are a later deduction. The study assigned no probability to introducing an omission.

A separate control used all 5,040 orders in which every reply came from the active account. The display had to publish each new highest revision immediately. A shared rule that rejected every write suppressed **13,068 required updates** across those orders. Every order failed. [Conclusion 15](../conclusions/15-reasoning-sufficiency.md#does-the-standard-serve-the-objective) uses this control to test a proposed success criterion.

## S05

Study entry · [S05](../../experiments/information/s05-next-decision/README.md)

**The Next Decision.** A controller saw five proposals in each of 120 preference orders. It knew positions and verdicts but could not inspect the programs. Each full-history check tested every displayed value and publication decision in two public cases. Only E passed both cases and all 40,318 held-out cases. The controller had to install a proposal. A separate scoring check after the choice never reached the controller or counted against its budget.

**Frozen comparisons.** All ten forecasts matched. With one edit and up to five checks, preview selected E in all 120 orders, using 360 checks in total. Feedback after installation selected E in 24 orders, using 120 checks. With five edits and five checks available, both selected E in all 120 orders and used 360 checks each. Preview used 120 edits. Later feedback used 360, repairing a faulty choice in 96 orders. Ignoring the verdicts left both routes at 24 successes.

**Checking only final values.** With five checks and five edits available, feedback at either timing increased correct selections from 24 of 120 with scoring alone to 30 of 120. An exploratory count showed that selections of programs capable of publishing a previous account’s value also rose, from 48 to 60. The incidence of that error in use depends on how often the triggering conditions arise.

**After collection.** At one edit and one check, both routes used 120 edits and 120 checks. E came first in 24 orders. Preview also succeeded in 24 of the 96 orders in which the controller rejected the first choice and installed the second unchecked. This comparison follows from the frozen rank formula. The [two advantages across all 30 budget pairs](../conclusions/07-timing-of-information.md#when-can-retries-recover-the-same-result) are later deductions from the same records. These are counts of simulated operations and orders, with no measured time or user exposure.

## S06.1

Study entry · [S06.1](../../experiments/verification/s06-1-maintenance/README.md)

**The Maintenance Task.** All 12 coding sessions requested a preview and delivered a correct first proposal. With five writers, distributed checks took 373 submitted tokens across three sessions and a shared guard took 73. After the run, grouping repeated edits reduced those totals to 74 and 73 while reproducing the exact programs. The shorter representation was a retrospective comparison.

## S06.2

Study entry · [S06.2](../../experiments/verification/s06-2-interacting-effects/README.md)

**The Cost of Interacting Effects.** All 96 fresh coding sessions used grouped edits. Every task allowed a uniform edit across its writers. Every session passed all 490 reserved histories, including the 24 sessions without previews. The predicted correctness advantage for shared guards at five writers missed. The observed lead was zero at both two and five writers. Two of seven forecast intervals contained the observations.

**Post-run comparison for [Conclusion 11](../conclusions/11-efficiency-and-effective-intelligence.md#two-correct-patches).** Match submissions by task, writer count, language and diagnostic condition, and preview allowance. The guarded patch was shorter in all 48 pairs, by a median of 34 tokens. For one five-writer JavaScript retry task without previews, the distributed patch used 53 tokens and the guarded patch 19. Both passed.

These are the lengths of the final submitted edits in `o200k_base`. Each entry gives the token count followed by the number of submissions of that length. Count each submission once.

| Design | Tokens × submissions | Total tokens |
| --- | --- | ---: |
| Distributed checks | 53 × 15, 57 × 16, 70 × 8, 88 × 1, 105 × 8 | 3,195 |
| Shared guard | 19 × 16, 23 × 15, 31 × 2, 36 × 1, 37 × 12, 46 × 2 | 1,283 |

At each hypothetical allowance, add the frequencies of lengths at or below it. The original allowances were zero, one or three previews, with no assigned token budget for the patch. These counts exclude the brief, feedback, reasoning and execution. They describe the recorded edits and leave performance under a binding token limit open.

## S06.3

Study entry · [S06.3](../../experiments/verification/s06-3-distinct-decisions/README.md)

**The Cost of Distinct Decisions.** With five writers, moving the same mix of retry, refresh and restore rules between sites changed the minimum from three previews to two in one pair of 51-token guarded edits. Across 1,925 assignments, trusting three shared checks saved exactly three previews in every assignment. Including faults in those shared checks removed the saving in every assignment. The menu tested each common check separately. Choosing the cheapest tests assumed knowledge of what each could detect.

**Original comparison.** With the most frequent policy as the default, mean guarded edit length rose from 18.4 tokens for one distinct policy to 92 for five. The fivefold increase exceeded the forecast of 3.9 to 4.9 times.

**Post-run comparison.** For each of the 1,925 assignments, we tried each policy present as the default. We counted the complete compact JSON edit with `o200k_base` and checked the expansion against the five explicit predicates. Changing the original tie-break shortened 630 edits with the same number of overrides. [Ten more became shorter with an additional override](../conclusions/09-architecture-of-expression.md#when-can-three-exceptions-cost-less-than-two). The search cost is outside this measure.

## S07

Study entry · [S07](../../experiments/verification/s07-cost-of-operational-guarantees/README.md)

**The Cost of Operational Guarantees.** A compiler rejected two attempts to publish from a decision declared pure in Koka. It accepted a pure decision that authorized an obsolete reply. A runtime check caught that stale permission in JavaScript, TypeScript and Koka. Restricting where an effect can occur and deciding whether that effect is valid are different obligations.

## When effects compound

S08–S14 used deterministic fixtures in JavaScript, strict TypeScript and native Koka. The three implementations agreed on the recorded behavior. A separate Python implementation checked each study. All 152 frozen predictions matched. Many are related deductions from the same rules. The counts describe the tested schedules and provide no estimate of how often these failures occur in production or how well a coding agent would perform.

For two mechanisms A and B, fix the initial state, external input, scheduling rule, obligations and observation period. Measure one kind of harm $H$ with neither mechanism, each alone and both together. The excess over the additive prediction is

$$
I=H(A,B)-H(A)-H(B)+H(\varnothing).
$$

A positive value shows amplification on that measure. A zero can hide offsetting effects. Keep forbidden writes, missed updates and incorrect observations separate. One bad write can count on more than one measure.

## S08

Study entry · [S08](../../experiments/coordination/s08-cascade/README.md)

**The Cascade.** A late reply reached a screen and 120 descendants. Cutting the first branch prevented 40 stale writes and lost 40 required updates in the matching fresh run. Checking freshness at the screen kept every path open, blocked every stale write and delivered all 121 valid updates. Two successive links jointly exposed 13 records, giving $I=13$ forbidden writes. The tested parallel links gave zero. The first mechanism can be a prerequisite for the second.

## S09

Study entry · [S09](../../experiments/coordination/s09-collision/README.md)

**The Collision.** A opens, B opens, A closes, B closes. Under the Snapshot rule on a shared register, A restores the base while B still owns it. B then restores A after A has closed. Wrong owner observations were 0, 0, 0 and 2 across the four conditions. The whole sequence was synchronous.

Across six cleanup rules, all 720 solo histories passed. There were 50 collisions in 360 matched comparisons. Of those 50, 22 ended with the correct owner and 18 displayed the correct value at every checkpoint. A separate follow-up found eight in both groups. Private settings and disjoint lifetimes had no collisions. Two rules that tracked ownership correctly passed every tested order.

**Follow-up example.** Compare Reset and Live registry in the original traces, lines 1220 and 1224. Both display 1, 0, 0, 0 and finish at Base. When A closes, Reset installs Base while Live registry leaves B in control. Both B and Base display 0. The difference appears in the owner at the third checkpoint.

## S10

Study entry · [S10](../../experiments/coordination/s10-feedback-loop/README.md)

**The Feedback Loop.** A storage event refreshes the screen and the refresh triggers another save. With one delivery and one outgoing event per tick, neither listener alone saved a duplicate. Together they saved four in eight ticks. The full state after two ticks matched the starting state with a notification waiting. Under that schedule the cycle repeats indefinitely.

Sending two copies per delivery produced only three duplicates by tick eight, yet left nine events waiting. Each delivery added one net event. Suppressing equal values stopped the echo but missed the new revision in all four tests of a deliberate repeat with both listeners enabled. Checking revisions or keeping a storage refresh from triggering another save preserved every required save without duplicates in the paired tests.

## S11

Study entry · [S11](../../experiments/coordination/s11-amplification/README.md)

**The Amplification.** Two listeners tried to save the same revision. With intact routes and $k$ stores in common, accepting every request gave $k$ duplicates. Overlap always began at store 1. Checking every store except store 1 held duplicates at one for any positive overlap. A separate receipt for each store eliminated duplicates while preserving every required save with both listeners enabled.

A shared record of only the last save made order decisive. With 32 shared stores, finishing A before B caused 32 duplicates. Alternating the listeners caused zero. We covered every interleaving through four stores per listener and four specified orders at each larger size. One global receipt on disjoint routes of 32 each prevented duplicates and missed 63 required saves.

**Read the four counts beside the interaction.** With 32 shared stores and separate receipts, neither listener enabled leaves 32 stores unsaved. Either listener alone covers every store. Together they still miss zero. The contrast for missed saves is $0-0-0+32=32$ because the two remedies overlap. A positive contrast alone cannot establish that the combined system violated its contract.

## S12

Study entry · [S12](../../experiments/verification/s12-local-change/README.md)

**The Local Change.** An edit delays a cache protection until the owner publishes a new revision. Even a temporary stale write in one allowed order is a failure. A reviewer knows which writers could reach the protected key. One question reveals one route or guard setting. For each relevant writer, a disabled route or a working check proves that writer safe. One enabled route with a broken check proves failure.

With one relevant writer, adding four private writers caused 12,288 required private saves across the proposed schedules and left the shortest proof of safety at one fact. Giving all five writers access raised it to five. Failures still took two facts to prove. The final protected revision always agreed with the original program.

**Follow-up after scoring.** In configuration 682 all routes were off. The execution histories matched for private and shared destinations across both versions and all six owner positions. Proving the change safe still took one fact versus five because the reviewer could not see those histories. In this fixture, access to a full test with the owner last would expose every failure. Changing what the reviewer can observe changes the decision problem.

## S13

Study entry · [S13](../../experiments/verification/s13-breaking-point/README.md)

**The Breaking Point.** We reused S12’s verdicts. A reviewer could choose each question based on earlier answers. With five coupled writers, all 1,024 configurations had a proof of at most five facts. At five questions the recorded tree still left 384 configurations unresolved. At nine it left two. Every fixed list of nine distinct questions left 162 unresolved.

The minimum worst-case cost was ten questions. The first answer about each writer can leave danger possible, either by confirming that the route is on or that its guard is off. The second answer can make the writer safe. As long as an unresolved writer remains, either verdict is possible on that path. The [worked example](../mathematics/decision-cost.md) gives the assumptions behind the bound. Computation between questions is free in this model.

## S14

Study entry · [S14](../../experiments/verification/s14-containment/README.md)

**The Containment.** We placed the check in each callback, in one guarded commit, or in an executor receiving pure proposals. In the five-writer cache task the worst case fell from ten questions about independent local checks and routes to six for one mandatory shared check and the routes. With unknown bypasses as well, it rose to eleven. If all checks are known correct and mandatory, every placement needs zero questions. Establishing that guarantee in a real application may take work.

**A separate runtime comparison** broke one installed copy of the rule. In the largest cascade a faulty root check admitted one stale write before the children stopped it. A faulty shared rule admitted 121 in both shared designs. All three admitted one stale write when only the root was affected and 121 when every writer was affected. Across the tested fixtures, all 29,464 comparisons with the same writers affected agreed on histories after removing route labels. The study measured fault reach and assigned no fault probabilities.

With two legitimate revisions of the same value and five stores, the correct implementations each ran 20 checks and made ten saves. The executor also received 20 proposals. Value checks missed five saves. Refusing every request missed ten. These operation counts do not establish execution time.

The original archive covers 110,184 histories per language, 72 inspection tables and 10,122 decision paths. This repository includes a [separate calculation](../mathematics/decision-cost.md) of the inspection bounds. The [side-effect studies](../../experiments/README.md#side-effects) include the recorded schedules and independent checks. Native compiler tests require the specified toolchains.

## E01

Study entry · [E01](../../experiments/information/e01-entropy-of-consequences/README.md)

**The Entropy of Consequences.** A display showed revision 2 twice after either `2, 1` or `2, close`. On receiving 3, the first display had to advance and the second had to remain at 2. A closure flag preserved the missing distinction. The study enumerated 92,460 orders across two display rules and six sizes. The required information depends on the next operation.

## E02

Study entry · [E02](../../experiments/information/e02-cost-of-remembering/README.md)

**The Cost of Remembering.** A reader asked the same 64 questions, 16 about each of the four highest ranks, with identical answers. The model charged 16 units per retained slot read, including reads during maintenance. Both strategies paid eight units for appends. Building and maintaining the index added 562 units before queries. Each query then cost 16 units with the index, against an average of 15 for a scan at five entries or 39.5 at twelve.

The index cost 1,594 units in both sessions. Scanning cost 968 early and 2,536 late. At the early timing, repeating the same mix cannot repay the index. At the late timing, 24 queries save two units because $24(39.5-16)-562=2$. These are modeled costs. Electricity use and reasoning effort were outside the study.

## E03

Study entry · [E03](../../experiments/future-freedom/e03-cost-of-forgetting/README.md)

**The Cost of Forgetting.** The frozen two-arrival control (P1) compared `5 then 2` with `5 then 3`. Both displayed 5 twice. Withdrawing 5 required different answers. Reading the newest log entry once settled each case.

Six distinct IDs drawn from 1 through 8 give 20,160 arrival histories. The reader knows the count and the leader. With leader 7, reading 4 then 6 from the newest end leaves 96 possible histories, all requiring 6 after withdrawing 7. Reading 4 then 3 also leaves 96, but 72 require 6 and 24 require 5.

**Post-run calculation.** Give all 20,160 histories equal weight and follow the second log from newest to oldest. Each row conditions on the particular entries observed. The last column gives the Shannon entropy of the required revision.

| IDs read | Compatible histories | Require 6 | Require 5 | History entropy (bits) | Reply entropy (bits) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4, 3 | 96 | 72 | 24 | 6.585 | 0.811 |
| 4, 3, 2 | 18 | 12 | 6 | 4.170 | 0.918 |
| 4, 3, 2, 1 | 4 | 2 | 2 | 2 | 1 |
| 4, 3, 2, 1, 6 | 1 | 1 | 0 | 0 | 0 |

In a separate comparison, allow up to five ID reads in total for either a withdrawal or a chronological audit. A sorted index covered every withdrawal and no audit. The log covered 13,560 withdrawals and 3,960 audits. All 3,960 auditable histories allowed either choice. With equally weighted requests the index led on average, 50% against 43.45%. The two requests are alternative futures from the same record. Each has its own allowance.

## E04

Study entry · [E04](../../experiments/coordination/e04-cost-of-coordination/README.md)

**The Cost of Coordination.** Closing panel 3 beneath visible panel 4 invalidated an earlier plan to restore 3 on closing 4. The next owner should be 2. The visible setting alone missed that change.

As predicted, removing a shared membership check admitted a second retirement in all 576 duplicate histories even though every displayed value stayed correct.

**Post-run comparison.** We paired Guard with the same policy missing its membership check (`guard-live`) on 288 ordinary and 288 early duplicates. We compared each recorded step. The publications, active entries and displayed values matched in every pair. Only the receipt for the second retirement changed, from refusal to acceptance.

In a separate set of 576 account-switch histories, a missing local account check damaged 360 histories per site and a missing shared one damaged 576. The local failures overlapped. Two forecasts missed. On the shared layout the four local counts of incorrect setting observations summed to 480, exactly matching the shared omission despite the forecast of a larger shared effect. With the shared check missing, 136 of 576 histories ended with the correct display, below the predicted range of 145 to 235. Only 96 ended with the complete state correct.

**After collection.** On the shared layout, the shared omission and the responsible local omission produced different wrong values in 280 of the 480 incorrect observations. The four local tests together covered 576 distinct account-switch histories across all layouts, even though their failure counts summed to 1,440.

## E05

Study entry · [E05](../../experiments/energy/e05-physical-machine/README.md)

**The Physical Machine.** On one Apple M3 Max, remembering the running maximum used less estimated process CPU energy per verified trace than rescanning the history in all 48 randomized pairs. At 128 arrivals the median saving was 98.1% for the core workload and 94.4% with setup, in-memory storage and additional verification. We overestimated how much that additional work would narrow the advantage. Both programs were supplied. The result concerns the cost of executing a known rule.

## E06

Study entry · [E06](../../experiments/energy/e06-intelligent-machine/README.md)

**The Intelligent Machine.** The same local Qwen2.5-Coder 7B model worked with a supplied rescan, a supplied running maximum or a base it wrote before seeing the changes. All six model-written bases passed. We predicted four to six would also meet the read budget. **None did.**

On 246 hidden streams with 1,343 arrivals, the rescan required 6,781 history reads. In rounds 3, 4 and 5 the model kept the maximum but read the newest value twice per step. Each program used 2,686 reads, 60.39% fewer than the rescan. After scoring, a hand edit stored the repeated expression once and met the 1,343-read limit with identical registers and displays. The model received no credit for that edit.

Across 18 sessions and 105 responses the model delivered 46 of 72 changes. All 18 sessions failed the final change, even after a retry. Some meter windows were too short even when every start succeeded. The frozen comparison required comparable windows at equal reliability. Whether later savings repaid discovery remains open. Gross onboard system readings include inference, checks, retries and background activity. E05 used a different measurement boundary. Neither study isolates reasoning energy or measures wall electricity.

## E07A

Study entry · [E07A](../../experiments/energy/e07a-retrospective-frontier/README.md)

**The Retrospective Frontier.** We reapplied budgets to E06 after observing its outcomes. Under 600 J shared across a session, both Running and Discover delivered 14 of 24 changes. Count distinct changes delivered in at least four of six sessions and Running led 3 to 2. Require five and Discover led 2 to 1. The thresholds were selected retrospectively. This replay contributed no new observations.

## E07B

Study entry · [E07B](../../experiments/energy/e07b-prospective-frontier/README.md)

**The Prospective Frontier.** We froze the predicted reversal and collected 18 fresh sessions with new seeds on the same host, model, tasks, order and repair policy. Across three starts and 109 responses, 44 of 72 changes verified before applying any allowance. With 600 J shared, Running delivered Gap and Rise while Discover delivered Gap alone at both thresholds. **The primary prediction missed.** Every admissible completion of the missing readings gives that verdict. Three checks held, three missed and four remained open under the frozen rules.

**Retrospective check of the starting programs.** We reviewed the six Discover programs after scoring. All passed. Rounds 3, 4 and 6 retained the maximum and repeated the newest read, using 2,686 history reads each. The others rescanned, using 6,781 each. None met [E06’s 1,343-read limit](#e06). This count was outside the frozen prediction about energy and reliability.

After scoring we found that both starts passed Rise on three first attempts. Running recovered twice within budget and Discover never recovered. The retry rule stayed fixed. Neither recording tests a different recovery policy or behavior under a live cutoff. Both apply allowances to completed sequences, including the cost of preceding failures. The sample tests repeatability on familiar tasks.

**What the energy studies establish.** The evidence supports an execution saving on a fixed workload. The energy cost of model discovery at equal reliability and the best starting condition on new work remain open. See the [claim-by-claim review](../conclusions/evidence.md) for what carries forward.

**Later interpretation.** To assess [reasoning sufficiency](../../REFERENCE.md#reasoning-sufficiency), check what a lower-cost procedure still lets the agent learn, try and verify. E05 measured process CPU energy for known programs. [10E.2](#cape-10e2) counted tokens under one output allowance. Neither supplies a conversion between tokens and energy or a universal stopping rule.
