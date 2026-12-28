# CAPE concept catalogue

**Creative Agency, Predictable Execution** · [Research](../README.md) · [Conclusions](../conclusions/README.md) · [Formulations](FORMULATIONS.md) · [Proposition register](PROPOSITIONS.md)

**What can the agent choose, what can it predict and what does it actually deliver?** CAPE starts with the [Effective Intelligence Hypothesis](#effective-intelligence-hypothesis) and [The CAPE Principle](#the-cape-principle). Use this catalogue to compare ideas, examine their limits and follow the evidence. For a task, give the agent [AGENTS.md](../../AGENTS.md). For help designing or evaluating an environment, consult [The CAPE Reference](../../REFERENCE.md).

The catalogue organizes **119 entries in 12 groups**. Follow a concept to the decision it changes, the conditions it needs and the evidence behind it. The [118 propositions](PROPOSITIONS.md) classify the claims by type and role. The [89 formulations](FORMULATIONS.md) let you compare different expressions of the same ideas. One proposition can inform several entries, and one entry can draw on several propositions.

## Find a concept

| Question | Group | Entries |
| --- | --- | ---: |
| What does CAPE ask us to improve? | [Foundations and purpose](#foundations-and-purpose) | 6 |
| Who controls the variation? | [Intent and consequences](#intent-and-consequences) | 11 |
| Which outcomes can the agent actually choose? | [Reach and reliability](#reach-and-reliability) | 13 |
| Which costs compete with the objective? | [Work and resources](#work-and-resources) | 13 |
| What does the agent need to know before acting? | [Information and choice](#information-and-choice) | 12 |
| Which effects can the system actually contain? | [Side effects and recovery](#side-effects-and-recovery) | 11 |
| Which choices must survive the current action? | [Choices over time](#choices-over-time) | 10 |
| When does a better representation pay for itself? | [Reuse and discovery](#reuse-and-discovery) | 5 |
| Where did a possible success go? | [Realization and reasoning](#realization-and-reasoning) | 10 |
| When can sound advice fail? | [Limits and counterexamples](#limits-and-counterexamples) | 8 |
| Which change is worth making? | [Prediction and investment](#prediction-and-investment) | 12 |
| How should CAPE apply to itself? | [Practice and revision](#practice-and-revision) | 8 |

**To follow an argument across studies**, use the numbered links to the [conclusions](../conclusions/README.md). For example, [future freedom](#future-freedom) asks which choices an action preserves. [Conclusion 02](../conclusions/02-future-freedom.md#when-does-a-choice-disappear) shows how the time of the decision changes the answer. [The value of an unused operation](#value-of-an-unused-operation) explains why testing only settled requests can hide a loss.

**To challenge an entry**, follow its evidence and the linked C-numbers. A design rule proposes what to pursue. A conditional result depends on its assumptions. A demonstration establishes a possibility in a constructed setting. A reported finding describes a particular run. A failed prediction stays visible. An open question, hypothesis or proposed model invites a test. Definitions, distinctions and aspirations organize the argument.

[How to extend the catalogue](#how-to-extend-the-catalogue) · [Types and roles](PROPOSITIONS.md#types-and-roles) · [Mathematical formalism](../../FORMALISM.md)

## Foundations and purpose

*What does CAPE ask us to improve?*  ·  [Index](#find-a-concept)

[Effective Intelligence Hypothesis](#effective-intelligence-hypothesis) · [The CAPE Principle](#the-cape-principle) · [Four fundamental specifications](#four-fundamental-specifications) · [Operational synthesis](#operational-synthesis) · [Philosophical aspiration](#philosophical-aspiration) · [Creative Agency over reasoning](#creative-agency-over-reasoning)

### Effective Intelligence Hypothesis

**The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.**

Effective intelligence is what the agent demonstrates on the objective under specified conditions. Define “strongly” before testing. A large loss can support this hypothesis while challenging a particular design rule.

*Hypothesis* · [Reference](../../REFERENCE.md#the-fundamental-hypothesis) · [The Same Agent](../../demonstrations/same-agent/README.md) · [C001](PROPOSITIONS.md#c001) · [C007](PROPOSITIONS.md#c007)

### The CAPE Principle

**Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

Creative Agency gives the agent room to discover, combine and try solutions the designer never anticipated. Predictable Execution lets the agent anticipate the relevant effects of a choice before it commits. Test each half independently.

*Design principle* · [Reference](../../REFERENCE.md#the-design-principle) · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C002](PROPOSITIONS.md#c002) · [C113](PROPOSITIONS.md#c113)

### Four fundamental specifications

**An objective, an environment, resources and an agent define the comparison.**

The objective sets success and authority. The environment determines consequences and timely observations. Resources determine feasibility. The agent supplies a way of choosing and acting. Record all six distinctions even when one implementation bundles several together.

*Definition* · [Reference](../../REFERENCE.md#the-four-fundamental-specifications) · [Formalism §1](../../FORMALISM.md#1-the-comparison) · [C005](PROPOSITIONS.md#c005) · [C007](PROPOSITIONS.md#c007) · [C008](PROPOSITIONS.md#c008) · [C014](PROPOSITIONS.md#c014) · [C033](PROPOSITIONS.md#c033) · [C047](PROPOSITIONS.md#c047)

### Operational synthesis

**Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.**

Try removing a distinction and then an operation. Which decision becomes impossible to justify? Which outcome becomes impossible to deliver? Count what it costs to keep each one available.

*Design rule* · [Conclusion 12](../conclusions/12-choosing-and-acting.md) · [Reference](../../REFERENCE.md#the-operational-synthesis) · [C006](PROPOSITIONS.md#c006)

### Philosophical aspiration

**The purpose of an intelligent environment is to improve intelligence's ability to allocate itself.**

A useful question for design is where, when and how much to think. Some improvements work by adding a missing capability even if the agent allocates effort exactly as before.

*Aspiration* · [Reference](../../REFERENCE.md#the-philosophical-aspiration) · [C003](PROPOSITIONS.md#c003)

### Creative Agency over reasoning

**Preserve the agent’s freedom to decide where, when and how much to think.**

Show the unresolved decision, the stakes, the remaining budget and the price of another check. Let the agent choose among exploration, verification and action within the limits the user set.

*Design rule* · [Reference](../../REFERENCE.md#help-the-agent-allocate-effort) · [Formalism §8](../../FORMALISM.md#8-allocating-effort) · [C004](PROPOSITIONS.md#c004) · [C093](PROPOSITIONS.md#c093)

## Intent and consequences

*Who controls the variation?*  ·  [Index](#find-a-concept)

[Intentional variation](#intentional-variation) · [Control over variation](#control-over-variation) · [Empowerment and authorized choice](#empowerment-and-authorized-choice) · [Creative quality](#creative-quality) · [Prediction from the agent’s perspective](#prediction-from-the-agents-perspective) · [Width of a forecast](#width-of-a-forecast) · [Fidelity to intent](#fidelity-to-intent) · [Authority and capability](#authority-and-capability) · [Independent verification](#independent-verification) · [Historical correctness](#historical-correctness) · [Identity and provenance](#identity-and-provenance)

### Intentional variation

**Preserve intentional variation. Eliminate incidental variation.**

Vary the request to find distinctions the system erases. Hold the request fixed and vary timing, retries and concurrent edits to find distinctions the system invents.

*Design rule* · [Conclusion 13](../conclusions/13-intentional-variation-and-creative-freedom.md) · [CAPE 01](../../experiments/reliability/01-order/README.md) · [Reference](../../REFERENCE.md#who-controls-the-variation) · [C010](PROPOSITIONS.md#c010)

### Control over variation

**Count the outcomes the agent can deliberately select.**

A lottery can produce many outcomes and guarantee none of them. A constant response is easy to predict and offers no choice. Count authorized, distinguishable targets under the same horizon and stopping rules.

*Distinction* · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [Reference](../../REFERENCE.md#who-controls-the-variation) · [C011](PROPOSITIONS.md#c011) · [C015](PROPOSITIONS.md#c015)

### Empowerment and authorized choice

**Influence over future observations and authority to produce a particular outcome are separate properties.**

In the deterministic case of Klyubin, Polani and Nehaniv’s channel model, k distinguishable reachable observations at a fixed horizon give log₂ k bits of empowerment. Specify whether early stopping is allowed. CAPE also asks whose choice this is, which outcomes are legitimate and what can be verified.

*Distinction* · [Klyubin et al.](https://uhra.herts.ac.uk/id/eprint/282/1/901241.pdf#page=3) · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C009](PROPOSITIONS.md#c009) · [C011](PROPOSITIONS.md#c011) · [C015](PROPOSITIONS.md#c015)

### Creative quality

**A larger repertoire establishes room for choice. How much does it improve the work?**

A count of strategies can include several ways to produce the same result. Even distinct results need a separate criterion for originality, usefulness or quality. The pattern counts answer a question about control.

*Open question* · [Pattern Foundry](../../demonstrations/pattern-foundry/README.md) · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C009](PROPOSITIONS.md#c009) · [C023](PROPOSITIONS.md#c023)

### Prediction from the agent’s perspective

**A deterministic system can still be unpredictable to the agent.**

Two hidden states can imply different effects of the same action. Specify what the agent knows at commitment, the consequence that matters and the tolerated error. A later log cannot supply missing evidence retroactively.

*Distinction* · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [Conclusion 07](../conclusions/07-timing-of-information.md) · [C012](PROPOSITIONS.md#c012) · [C057](PROPOSITIONS.md#c057)

### Width of a forecast

**Count how many relevant consequences remain possible for a fixed observation and action.**

For a finite nonempty set of size k, log₂ k measures ambiguity in bits. It ignores probabilities. Check whether a forecast contains the outcome as well as how narrow it is. A broad forecast can be accurate and useless for the decision.

*Definition* · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C012](PROPOSITIONS.md#c012) · [C027](PROPOSITIONS.md#c027)

### Fidelity to intent

**Predictability and fidelity answer different questions.**

A duplicate command can reliably erase a customized avatar. It is predictable and fails the request. Specify what must survive, what may change and which choices remain open to invention.

*Distinction* · [Reference](../../REFERENCE.md#check-fidelity-separately) · [C013](PROPOSITIONS.md#c013) · [C014](PROPOSITIONS.md#c014)

### Authority and capability

**Be precise about what must be preserved and deliberately open about what may be invented.**

Separate permission to read a source, its authority to issue instructions and permission to change the world. A brief to explore alternatives can authorize creating drafts while reserving promotion to the user.

*Design rule* · [Reference](../../REFERENCE.md#worked-example--from-exploration-to-approval) · [Agent guide](../../AGENTS.md) · [C014](PROPOSITIONS.md#c014) · [C015](PROPOSITIONS.md#c015) · [C113](PROPOSITIONS.md#c113)

### Independent verification

**Design systems in which intelligence is free to explore, execution is predictable, consequences are explicit, and correctness is independently verifiable.**

Derive the acceptance test from the request. Inspect the result and protected state using evidence capable of contradicting the executor’s own success report. Name any shared assumptions.

*Design rule* · [Conclusion 06](../conclusions/06-correctness-and-history.md) · [Conclusion 08](../conclusions/08-concentration-of-responsibility.md) · [The Search Desk](../../demonstrations/search-desk/README.md) · [Reference](../../REFERENCE.md#4-verify-the-history-the-objective-requires) · [C016](PROPOSITIONS.md#c016) · [C116](PROPOSITIONS.md#c116)

### Historical correctness

**A correct ending can hide an unacceptable history.**

In The Search Desk, 840 of 10,080 schedules in the unguarded case ended correctly after exposing a stale change. A terminal check and a check at every visible step answer different questions. Include progress if doing nothing would pass the safety test.

*Demonstrated possibility* · [The Search Desk](../../demonstrations/search-desk/README.md) · [Conclusion 06](../conclusions/06-correctness-and-history.md) · [C017](PROPOSITIONS.md#c017) · [C020](PROPOSITIONS.md#c020)

### Identity and provenance

**Check that the right object changed and that the right facts still hold.**

Two identical images may have different owners or histories. Record the intended target, what the change depends on, which objects it can alter and when the preview expires. A dependency can invalidate the edit without being edited itself.

*Design rule* · [Reference](../../REFERENCE.md#before-a-change-takes-effect) · [E04](../field-notes/studies.md#e04) · [F12B](../field-notes/studies.md#f12b) · [C018](PROPOSITIONS.md#c018) · [C019](PROPOSITIONS.md#c019)

## Reach and reliability

*Which outcomes can the agent actually choose?*  ·  [Index](#find-a-concept)

[Three layers of freedom](#three-layers-of-freedom) · [Reliable expressive freedom](#reliable-expressive-freedom) · [Predictability and creative freedom](#predictability-and-creative-freedom) · [A joint test of freedom and prediction](#a-joint-test-of-freedom-and-prediction) · [Price of a guarantee](#price-of-a-guarantee) · [Area between coverage curves](#area-between-coverage-curves) · [Number of commands and reachable outcomes](#number-of-commands-and-reachable-outcomes) · [Composition](#composition) · [Preserving the optimum](#preserving-the-optimum) · [Recognition and construction](#recognition-and-construction) · [Objective-relative optimality](#objective-relative-optimality) · [Average delivery and guarantees](#average-delivery-and-guarantees) · [Identity of the choices](#identity-of-the-choices)

### Three layers of freedom

**Distinguish what is possible, what is affordable and what the agent realizes.**

Available freedom concerns reach. Effective freedom applies the budget. Realized freedom concerns this agent’s delivery. Apply the same reliability requirement to the layers being compared and keep the identities of the targets.

*Definition* · [Reference](../../REFERENCE.md#three-layers-of-freedom) · [Formalism §5](../../FORMALISM.md#5-effective-intelligence) · [CAPE 10B](../../experiments/expression/10b-freedom/README.md) · [C021](PROPOSITIONS.md#c021) · [C008](PROPOSITIONS.md#c008) · [C026](PROPOSITIONS.md#c026)

### Reliable expressive freedom

**A target is reliably affordable when one admissible strategy can secure it within budget across the specified disturbances.**

A different successful plan for each unseen future is insufficient. State what the agent may observe and adapt to, which outcomes count as equivalent and whether the test demands a guarantee or a specified success rate.

*Definition* · [CAPE 10C](../../experiments/reliability/10c-reliability/README.md) · [Formalism §2](../../FORMALISM.md#2-the-two-scores) · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C026](PROPOSITIONS.md#c026) · [C027](PROPOSITIONS.md#c027)

### Predictability and creative freedom

**The creative value of predictability lies in what it enables intelligence to change without disturbing what it chooses to preserve.**

Every old guarantee survives if each old strategy has an authorized, affordable counterpart with a nonempty subset of its original consequences. Strict expansion also requires a new guarantee. With ensemble commands and three actions, free ordering raised the guaranteed repertoire from 696 to 1,155 while the same 1,155 scores remained possible. Individual commands alone gained nothing.

*Conditional result* · [Conclusion 13](../conclusions/13-intentional-variation-and-creative-freedom.md) · [Reference](../../REFERENCE.md#predictability-and-creative-freedom) · [The Conductor](../../demonstrations/conductor/README.md) · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [C027](PROPOSITIONS.md#c027) · [C028](PROPOSITIONS.md#c028)

### A joint test of freedom and prediction

**Which intentions can one strategy both deliver and keep within a stated limit on uncertainty?**

Apply both tests to the same strategy for each intention. Vary the budget and tolerated ambiguity of a named effect. A bound required before observation is stronger than a bound that applies separately after each signal. Report when the forecast is made.

*Proposed model* · [Joint test](../../FORMALISM.md#both-halves-of-the-cape-principle) · [C012](PROPOSITIONS.md#c012) · [C026](PROPOSITIONS.md#c026) · [C027](PROPOSITIONS.md#c027)

### Price of a guarantee

**Paying for a guarantee can cost more choices than the guarantee protects.**

With a one-action fee in The Conductor’s three-action comparison, compulsory ordering left 210 reliable scores. Optional ordering left 750. Check the cost of the guarantee and whether the earlier route can still be used.

*Demonstrated possibility* · [The Conductor](../../demonstrations/conductor/README.md) · [CAPE 10C](../../experiments/reliability/10c-reliability/README.md) · [C028](PROPOSITIONS.md#c028) · [C038](PROPOSITIONS.md#c038)

### Area between coverage curves

**Counting the budgets at which each target becomes affordable measures how many operations a design saves.**

For the same targets with finite integer minimum costs, sum the signed differences in coverage counts over all integer budgets from zero through saturation. Each target contributes its cost reduction. The Conductor saved 2,793 operations across 1,689 distinct scores in its comparison.

*Conditional result* · [The Conductor](../../demonstrations/conductor/README.md) · [C028](PROPOSITIONS.md#c028) · [C038](PROPOSITIONS.md#c038)

### Number of commands and reachable outcomes

**A larger vocabulary can express fewer outcomes.**

With four switches, six pair flips reach only the eight states of the starting parity. Four single flips reach all sixteen. Replacing operations and adding optional ones are different comparisons.

*Demonstrated possibility* · [Exploration 06](../../experiments/expression/x06-composition/README.md) · [C023](PROPOSITIONS.md#c023) · [C031](PROPOSITIONS.md#c031)

### Composition

**Choosing a tool for each request and combining tools within a plan are different capabilities.**

With known plans and free selection, picking the cheaper tool per target gives the union of two affordable sets. Mixing their operations can reach targets outside that union. A single tool chosen in advance may miss both advantages.

*Distinction* · [CAPE 10A](../../experiments/expression/10a-interfaces/README.md) · [CAPE 10B](../../experiments/expression/10b-freedom/README.md) · [C023](PROPOSITIONS.md#c023) · [C024](PROPOSITIONS.md#c024)

### Preserving the optimum

**Retaining every old feasible strategy with its costs and consequences protects the attainable optimum.**

The best previous strategy remains an option when the scoring rule and relevant probabilities stay fixed. An agent that searches a larger menu differently can still perform worse. Check whether the old plan remains recognizable and affordable to that agent.

*Conditional result* · [Formalism §3](../../FORMALISM.md#3-freedom-and-prediction) · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [C025](PROPOSITIONS.md#c025) · [C098](PROPOSITIONS.md#c098)

### Recognition and construction

**Recognizing that a solution exists and constructing one are different achievements.**

In 10E, Luna recognized 69 feasible orders and independently solved 69 without a hint. Only 30 orders overlapped. The separate prompts do not reveal the model’s internal stages.

*Reported finding* · [10E.1](../field-notes/studies.md#cape-10e1) · [10E.2](../field-notes/studies.md#cape-10e2) · [C022](PROPOSITIONS.md#c022) · [C094](PROPOSITIONS.md#c094)

### Objective-relative optimality

**The optimality of an interface lies in the relationship between what it makes possible and what intelligence seeks to accomplish.**

Name the brief, workload, trade-offs, authority and budget. A tool can dominate across a specified family. At four operations in Pattern Foundry, the Symmetry brush beat Individual on emblems. Individual beat Symmetry on posters.

*Design rule* · [Conclusion 01](../conclusions/01-optimal-interfaces.md) · [Pattern Foundry](../../demonstrations/pattern-foundry/README.md) · [C005](PROPOSITIONS.md#c005) · [C024](PROPOSITIONS.md#c024)

### Average delivery and guarantees

**A change can improve average delivery and weaken the worst case.**

Use the same workload and protections. Report the weighting of disturbances for the mean and the admitted set for a guarantee. In 11E Preview led on mean delivery and Recovery led on all-press coverage.

*Distinction* · [Formalism §2](../../FORMALISM.md#2-the-two-scores) · [CAPE 11E](../../experiments/prediction/11e-design/README.md) · [C026](PROPOSITIONS.md#c026) · [C028](PROPOSITIONS.md#c028) · [C076](PROPOSITIONS.md#c076)

### Identity of the choices

**Equal coverage can conceal different freedoms.**

For a finite labelled target set, equality under every target distribution implies identical successful sets. Give each target all the weight in turn. One average need not identify the successful set. At four operations two Pattern Foundry menus each reached 2,517 patterns and shared only 1,075.

*Conditional result* · [Pattern Foundry](../../demonstrations/pattern-foundry/README.md) · [Formalism §5](../../FORMALISM.md#5-effective-intelligence) · [Exploration 07](../../experiments/expression/x07-coverage/README.md) · [C048](PROPOSITIONS.md#c048) · [C076](PROPOSITIONS.md#c076)

## Work and resources

*Which costs compete with the objective?*  ·  [Index](#find-a-concept)

[Resource competition](#resource-competition) · [Effective abstraction](#effective-abstraction) · [Available versus required complexity](#available-versus-required-complexity) · [Independent decisions and exceptions](#independent-decisions-and-exceptions) · [Budget and reasoning efficiency](#budget-and-reasoning-efficiency) · [Measuring operational burden](#measuring-operational-burden) · [Capacity equivalence](#capacity-equivalence) · [The distribution of work](#the-distribution-of-work) · [Threshold crossings](#threshold-crossings) · [Scaling of operational complexity](#scaling-of-operational-complexity) · [Where the budget resets](#where-the-budget-resets) · [Limits of computation](#limits-of-computation) · [Efficiency and delivery](#efficiency-and-delivery)

### Resource competition

**The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue its objective.**

This trade holds for competing uses of a finite budget, with the return on the remaining work held fixed. Show which operations consume it. Work done in parallel, independent limits and learning can change the trade.

*Conditional result* · [Conclusion 14](../conclusions/14-computational-value-of-environmental-architecture.md) · [Reference](../../REFERENCE.md#resource-competition) · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [CAPE 02](../../experiments/budgets/02-budget/README.md) · [C029](PROPOSITIONS.md#c029) · [C033](PROPOSITIONS.md#c033)

### Effective abstraction

**An abstraction should reduce operational complexity without reducing expressive freedom.**

Try the usual request, an exception and a novel combination. A default earns its place when it removes repeated work and leaves an affordable route to the exceptions.

*Design rule* · [Conclusion 09](../conclusions/09-architecture-of-expression.md) · [Conclusion 04](../conclusions/04-expressive-and-operational-complexity.md) · [Reference](../../REFERENCE.md#make-complexity-optional) · [CAPE 10A](../../experiments/expression/10a-interfaces/README.md) · [C030](PROPOSITIONS.md#c030) · [C086](PROPOSITIONS.md#c086)

### Available versus required complexity

**Maximize the freedom of intelligence to express complexity while minimizing the burden required to manage it.**

Expressive complexity describes the range of meaningful choices. Operational complexity describes the work required to realize a fixed intention. An optional operation can enlarge the language and shorten the required plan.

*Design rule* · [Conclusion 04](../conclusions/04-expressive-and-operational-complexity.md) · [Conclusion 09](../conclusions/09-architecture-of-expression.md) · [The Printing House](../../demonstrations/printing-house/README.md) · [C031](PROPOSITIONS.md#c031) · [C032](PROPOSITIONS.md#c032)

### Independent decisions and exceptions

**Let the size of an instruction follow the number of independent decisions it expresses.**

State the common choice once, then the exceptions. Charge the cost of identifying the affected group. In a retrospective Printing House comparison, 52 of 78 patches that saved assignments sent more bytes.

*Demonstrated possibility* · [Conclusion 09](../conclusions/09-architecture-of-expression.md) · [The Printing House](../../demonstrations/printing-house/README.md) · [C032](PROPOSITIONS.md#c032) · [C060](PROPOSITIONS.md#c060)

### Budget and reasoning efficiency

**A computational allowance and the work an agent extracts from it are different quantities.**

In an additive model with efficiency η and budget B, available work is ηB. State what one work unit buys. Tokens, seconds and decisions need a measured conversion before they can share an axis.

*Distinction* · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [Reference](../../REFERENCE.md#budget-and-reasoning-efficiency) · [C033](PROPOSITIONS.md#c033) · [C035](PROPOSITIONS.md#c035)

### Measuring operational burden

**Compare the first tested budgets at which each interface meets the same reliability target.**

Hold agent, goal, score and other limits fixed. Compare differences only when both qualify. Their achieved rates can differ. A threshold difference alone cannot establish a constant overhead across the curve.

*Definition* · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [A common reliability target](../../FORMALISM.md#a-common-reliability-target) · [C033](PROPOSITIONS.md#c033) · [C036](PROPOSITIONS.md#c036)

### Capacity equivalence

**Improving the architecture of an environment can be computationally equivalent to increasing the reasoning capacity of the agent operating within it.**

With a fixed rate η > 0 of work per budget unit, saving Δ units of mandatory work for every goal frees as much capacity as adding Δ/η units of budget. Hold the strategy, required evidence and protections fixed. When savings vary, [equal counts can hide different choices](../conclusions/14-computational-value-of-environmental-architecture.md#the-same-count-different-briefs).

*Conditional result* · [Conclusion 14](../conclusions/14-computational-value-of-environmental-architecture.md) · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [CAPE 02](../../experiments/budgets/02-budget/README.md) · [C035](PROPOSITIONS.md#c035) · [C037](PROPOSITIONS.md#c037)

### The distribution of work

**Equal average costs can hide unequal burdens on individual objectives.**

Compare routes on the same labelled requests. Reassigning the same list of costs to different goals preserves its mean and unweighted coverage curve while changing who benefits.

*Distinction* · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [CAPE 10B](../../experiments/expression/10b-freedom/README.md) · [C036](PROPOSITIONS.md#c036) · [C038](PROPOSITIONS.md#c038)

### Threshold crossings

**The value of reducing operational complexity depends on how many objectives that reduction brings within reach.**

A saving matters to a binary budget test when it crosses the threshold. Count crossings in both directions. In 11C the first saved call rescued 90 books and zero clocks. The next saved call rescued 72 books and 117 clocks. With uniform cost error at most ε, estimated coverage at B − ε and B + ε bounds true coverage at B.

*Conditional result* · [CAPE 11C](../../experiments/prediction/11c-interface/README.md) · [Formalism §6](../../FORMALISM.md#6-resources-and-operational-burden) · [C038](PROPOSITIONS.md#c038) · [C046](PROPOSITIONS.md#c046)

### Scaling of operational complexity

**Minimize both operational complexity and the rate at which it grows with objective complexity.**

Estimate setup and marginal work separately. In CAPE 04, four cost rules tied at ten objectives. Full coverage cost 130 units with constant overhead and 1,560 with quadratic overhead. Which curve applies depends on the interface. A claim that the environment becomes the dominant limit as agents improve remains open.

*Design rule* · [CAPE 04](../../experiments/budgets/04-scaling/README.md) · [03](../field-notes/studies.md#cape-03) · [C039](PROPOSITIONS.md#c039) · [C040](PROPOSITIONS.md#c040)

### Where the budget resets

**The same total allowance can buy different plans when it resets at different boundaries.**

A long step can fail an individual deadline even if the session has enough time. A shared session can accumulate costs that each isolated operation could afford. State what can carry over.

*Distinction* · [F10](../field-notes/studies.md#f10) · [Conclusion 11](../conclusions/11-efficiency-and-effective-intelligence.md) · [C045](PROPOSITIONS.md#c045) · [C080](PROPOSITIONS.md#c080)

### Limits of computation

**Additional computational capacity can compensate for the cost of a viable strategy. It cannot compensate for the absence of one.**

First separate impossibility from a plan the agent failed to find. With no joining, 57 of 315 Last Cut cases were impossible under the stated stock rules. Changing a capability can exceed the old ceiling even for an ideal planner.

*Conditional result* · [Conclusion 10](../conclusions/10-limits-of-computation.md) · [The Last Cut](../../demonstrations/last-cut/README.md) · [CAPE 06](../../experiments/budgets/06-upgrades/README.md) · [C037](PROPOSITIONS.md#c037) · [C042](PROPOSITIONS.md#c042)

### Efficiency and delivery

**An operation can become cheaper without improving delivery, and delivery can improve while total spending grows.**

Track verified output, total cost and cost per verified success. When there are no successes, leave that ratio undefined. State whether setup, failed attempts and checking are included.

*Distinction* · [Conclusion 11](../conclusions/11-efficiency-and-effective-intelligence.md) · [E05](../field-notes/studies.md#e05) · [C046](PROPOSITIONS.md#c046) · [C083](PROPOSITIONS.md#c083)

## Information and choice

*What does the agent need to know before acting?*  ·  [Index](#find-a-concept)

[Sufficient distinctions](#sufficient-distinctions) · [One success and every choice](#one-success-and-every-choice) · [Information sufficiency](#information-sufficiency) · [Cost of deciding](#cost-of-deciding) · [Evidence of preservation](#evidence-of-preservation) · [Cost of finding a proof](#cost-of-finding-a-proof) · [Adaptive inspection](#adaptive-inspection) · [Timely feedback](#timely-feedback) · [Value of a free check](#value-of-a-free-check) · [Partial checks](#partial-checks) · [Cost of representation](#cost-of-representation) · [Simultaneous availability](#simultaneous-availability)

### Sufficient distinctions

**Preserve the information that changes a justified choice.**

Consider all situations the agent still cannot distinguish. If they demand incompatible responses, supply a timely distinction, change the available actions or defer the commitment. Charge for obtaining the distinction.

*Design rule* · [Conclusion 05](../conclusions/05-sufficient-information.md) · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [C047](PROPOSITIONS.md#c047) · [C059](PROPOSITIONS.md#c059)

### One success and every choice

**Information sufficient to guarantee success can be insufficient to preserve expressive freedom.**

If the acceptable menus are {A, B} and {A, C}, A works without knowing which applies. Preserving every directly selectable option requires identical menus within the unresolved group. Even pairwise overlaps need not give a common option across three menus.

*Conditional result* · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [Reference](../../REFERENCE.md#one-success-or-every-choice) · [C047](PROPOSITIONS.md#c047) · [C049](PROPOSITIONS.md#c049)

### Information sufficiency

**An environment can eliminate the need to answer a question by making its answer irrelevant to the correct action.**

After a lost confirmation, a safe operation keyed to the original commitment can work whether the first request succeeded or failed. Verify that the response works for every admitted history and preserves the choices the objective requires.

*Conditional result* · [Conclusion 05](../conclusions/05-sufficient-information.md) · [Conclusion 12](../conclusions/12-choosing-and-acting.md) · [F07](../field-notes/studies.md#f07) · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [C049](PROPOSITIONS.md#c049) · [C051](PROPOSITIONS.md#c051)

### Cost of deciding

**Count the work required to justify a decision before committing it.**

An answer can fit in one bit while establishing that bit takes a full search. Include retrieval, checks, interpretation and the cost of locating the decisive fact. Separate the agent’s work from the executor’s work.

*Distinction* · [Decision cost](../mathematics/decision-cost.md) · [The Observatory](../../demonstrations/observatory/README.md) · [C034](PROPOSITIONS.md#c034) · [C050](PROPOSITIONS.md#c050)

### Evidence of preservation

**The cheapest way to change something can leave an expensive question about what survived.**

In Exploration 05 a truthful count settled whether all six neighbors were preserved. When just one named neighbor mattered, the same count left 62 of 128 states undecided. A weaker obligation can need more specific evidence.

*Demonstrated possibility* · [Exploration 05](../../experiments/information/x05-observation/README.md) · [C016](PROPOSITIONS.md#c016) · [C047](PROPOSITIONS.md#c047) · [C050](PROPOSITIONS.md#c050)

### Cost of finding a proof

**A short certificate can be expensive to discover.**

An evaluator who knows the right fact to inspect can underprice the agent’s search. Give the agent only the evidence available at each step. With five writers, five facts can justify approval yet finding them can take ten questions. In The Observatory the 12-tick forecast of 96 completions across 24 skies missed twice. With no readings and with up to two optional readings the result was 72 each time.

*Demonstrated possibility* · [The Observatory](../../demonstrations/observatory/README.md) · [Decision cost](../mathematics/decision-cost.md) · [C052](PROPOSITIONS.md#c052) · [C053](PROPOSITIONS.md#c053)

### Adaptive inspection

**An early observation can change which question is worth asking next.**

Compare one feasible branching procedure against a fixed inspection order. A separate cheapest path chosen after each hidden state is revealed can describe a procedure no agent can actually follow.

*Conditional result* · [Formalism §7](../../FORMALISM.md#7-the-realization-gap) · [The Observatory](../../demonstrations/observatory/README.md) · [C053](PROPOSITIONS.md#c053) · [C057](PROPOSITIONS.md#c057)

### Timely feedback

**The value of information depends on the decisions that remain available when that information arrives.**

Track the source, freshness and scope of feedback. A preview that arrives after publication can aid recovery but cannot inform that publication. Revalidate when a dependency changes.

*Design rule* · [Conclusion 07](../conclusions/07-timing-of-information.md) · [Reference](../../REFERENCE.md#make-feedback-actionable) · [C057](PROPOSITIONS.md#c057) · [C110](PROPOSITIONS.md#c110)

### Value of a free check

**Free, usable information cannot reduce optimal expected value. An agent can still act on it badly.**

For a finite decision with fixed payoffs and jointly feasible optimal responses to each free signal, the expected gain is zero exactly when a common action maximizes conditional value for every positive-probability signal. This test concerns value. Preserving all choices is a stronger demand.

*Conditional result* · [Value of a free check](../../FORMALISM.md#value-of-a-free-check) · [CAPE 11A](../../experiments/prediction/11a-prediction/README.md) · [C049](PROPOSITIONS.md#c049) · [C057](PROPOSITIONS.md#c057) · [C099](PROPOSITIONS.md#c099)

### Partial checks

**Blocking one failure can redirect execution into another.**

In S05 a partial test changed which flawed programs survived. Count failures by class alongside total success. A missing preview check passed the first Search Desk scenario and failed once the old preview could already be in flight.

*Demonstrated possibility* · [The Search Desk](../../demonstrations/search-desk/README.md) · [S05](../field-notes/studies.md#s05) · [C058](PROPOSITIONS.md#c058) · [C020](PROPOSITIONS.md#c020)

### Cost of representation

**Minimize the information the agent must process while preserving the distinctions the objective needs.**

For 45 eight-title selections, the whole list averaged 51,263 tokens and the ordered strings 139.6, about 367 times as many tokens for the list. The comparison measures tokens. A layout audit could require the discarded structure.

*Reported finding* · [09A](../field-notes/studies.md#cape-09a) · [09B](../field-notes/studies.md#cape-09b) · [C034](PROPOSITIONS.md#c034) · [C059](PROPOSITIONS.md#c059) · [C060](PROPOSITIONS.md#c060) · [C061](PROPOSITIONS.md#c061)

### Simultaneous availability

**Equal exposure to individual operations can leave different combinations within reach.**

The Same Agent reordered identical operation cards. The needed combination could arrive too late. With eight planning units Scan delivered 65 of 864 assignments in grouped order and 189 in interleaved order. At forty it delivered 552 in each condition, yet 174 paired successes used different plans.

*Demonstrated possibility* · [The Same Agent](../../demonstrations/same-agent/README.md) · [C062](PROPOSITIONS.md#c062) · [C097](PROPOSITIONS.md#c097)

## Side effects and recovery

*Which effects can the system actually contain?*  ·  [Index](#find-a-concept)

[Enforcement at the point of change](#enforcement-at-the-point-of-change) · [Concentration of responsibility](#concentration-of-responsibility) · [Purity and authorization](#purity-and-authorization) · [Correctness under composition](#correctness-under-composition) · [Placement of a guard](#placement-of-a-guard) · [Termination and intent](#termination-and-intent) · [Scope of deduplication](#scope-of-deduplication) · [Safe recovery](#safe-recovery) · [Bounds on disruption](#bounds-on-disruption) · [Ownership of partial work](#ownership-of-partial-work) · [Interfaces and protocols](#interfaces-and-protocols)

### Enforcement at the point of change

**Find every route that can change the protected state.**

A mandatory check can remove repeated checks from callers. Count the writers that can breach the guarantee and the routes that bypass enforcement. Repository size alone says little about that task.

*Design rule* · [S03](../field-notes/studies.md#s03) · [S04](../field-notes/studies.md#s04) · [S12](../field-notes/studies.md#s12) · [C054](PROPOSITIONS.md#c054) · [C066](PROPOSITIONS.md#c066)

### Concentration of responsibility

**One shared check can simplify review and widen the damage from a single mistake.**

State who verifies the guard, when the proof expires and what a caller must still check. In S06.3 the inspection saving from trusting a rule disappeared when the reviewer had to test it. S06.2 found no accuracy advantage in its reserved cases.

*Demonstrated possibility* · [Conclusion 08](../conclusions/08-concentration-of-responsibility.md) · [S06.3](../field-notes/studies.md#s063) · [S06.2](../field-notes/studies.md#s062) · [S14](../field-notes/studies.md#s14) · [C055](PROPOSITIONS.md#c055) · [C056](PROPOSITIONS.md#c056)

### Purity and authorization

**A pure decision procedure can still authorize the wrong effect.**

A compiler can prevent the procedure itself from publishing. Verify the meaning of its returned instruction and the executor’s enforcement of authority at the moment of publication.

*Distinction* · [S07](../field-notes/studies.md#s07) · [S04](../field-notes/studies.md#s04) · [C067](PROPOSITIONS.md#c067) · [C014](PROPOSITIONS.md#c014)

### Correctness under composition

**Two components that each preserve an invariant in isolation can break it together.**

Two panels can each restore the state they found and still overwrite each other when they close out of order. Test overlapping lifetimes and shared ownership explicitly.

*Demonstrated possibility* · [S02](../field-notes/studies.md#s02) · [S09](../field-notes/studies.md#s09) · [E04](../field-notes/studies.md#e04) · [C068](PROPOSITIONS.md#c068) · [C072](PROPOSITIONS.md#c072)

### Placement of a guard

**Where a check runs determines what it can still protect.**

Blocking a stale write at the end of a cascade can leave earlier commitments exposed. Cutting an entire branch can also suppress valid work. Trace both the damage prevented and the intended effects lost.

*Demonstrated possibility* · [S08](../field-notes/studies.md#s08) · [S14](../field-notes/studies.md#s14) · [C069](PROPOSITIONS.md#c069)

### Termination and intent

**A system can repeat forever even when each listener finishes its own work.**

A save triggers a refresh that triggers another save. Rejecting every equal value may also discard a legitimate new revision. Track which intent generated the event and when that intent has been satisfied.

*Demonstrated possibility* · [S10](../field-notes/studies.md#s10) · [S01](../field-notes/studies.md#s01) · [C070](PROPOSITIONS.md#c070)

### Scope of deduplication

**Define what counts as the same commitment and where that identity is remembered.**

Two listeners can update one shared destination twice even if each listener emits only once. Test duplicate delivery, a new request for the same value and a retry after the first acknowledgement is lost.

*Distinction* · [S11](../field-notes/studies.md#s11) · [S01](../field-notes/studies.md#s01) · [F07](../field-notes/studies.md#f07) · [C071](PROPOSITIONS.md#c071) · [C018](PROPOSITIONS.md#c018)

### Safe recovery

**Before retrying, establish the state of the commitment or make the retry safe across all remaining possibilities.**

An absent receipt is compatible with a completed write. Use an executor that binds one result to a stable operation identity, a bounded wait with authoritative inspection or another route that works across unresolved histories. A spare attempt supplies capacity alone.

*Design rule* · [F07](../field-notes/studies.md#f07) · [Reference](../../REFERENCE.md#make-recovery-safe-under-uncertainty) · [C063](PROPOSITIONS.md#c063) · [C020](PROPOSITIONS.md#c020)

### Bounds on disruption

**A less predictable step can still be part of a cheaper guaranteed plan.**

In Exploration 04, reliable writes with audit cost nine calls. Allowing two lost replies and checking afterwards cost at most eight. Allowing three raised that bound to eleven. The comparison changes again when a replay key is available. Always name the disturbance limit.

*Demonstrated possibility* · [Exploration 04](../../experiments/reliability/x04-predictability/README.md) · [C028](PROPOSITIONS.md#c028) · [C063](PROPOSITIONS.md#c063)

### Ownership of partial work

**Record ownership before the earliest failure that could leave work behind.**

In F12B, identifying partial creations earlier made cleanup and a separately authorized retry possible across the simulated failure points. The model could not establish what collaborators saw during attachment.

*Demonstrated possibility* · [F12B](../field-notes/studies.md#f12b) · [C064](PROPOSITIONS.md#c064) · [C018](PROPOSITIONS.md#c018)

### Interfaces and protocols

**Attribute an advantage to the part of the implementation that changed.**

Separate data selection, expressive operations, attachment rules, session reuse and verification costs. The Figma comparisons concern particular implementations and simulations. They cannot rank all local tools against all MCP servers.

*Distinction* · [F03](../field-notes/studies.md#f03) · [F10](../field-notes/studies.md#f10) · [F13](../field-notes/studies.md#f13) · [C065](PROPOSITIONS.md#c065) · [C086](PROPOSITIONS.md#c086)

## Choices over time

*Which choices must survive the current action?*  ·  [Index](#find-a-concept)

[Future freedom](#future-freedom) · [Quantifiers of a promise](#quantifiers-of-a-promise) · [Price of delayed choice](#price-of-delayed-choice) · [The cost of an early saving](#the-cost-of-an-early-saving) · [Value of an unused operation](#value-of-an-unused-operation) · [Restricting future requests](#restricting-future-requests) · [Freedom after exploration](#freedom-after-exploration) · [Information at handoff](#information-at-handoff) · [Pricing unpromised options](#pricing-unpromised-options) · [Shared control](#shared-control)

### Future freedom

**Freedom can be consumed by the very actions through which it is exercised.**

Protect the choices still owed until the decision is due. F09 accepted every first group under both placement rules, yet only one rule completed all 128 groupings. A locally valid placement could exhaust the space needed next.

*Design rule* · [Conclusion 02](../conclusions/02-future-freedom.md) · [F09](../field-notes/studies.md#f09) · [The Last Cut](../../demonstrations/last-cut/README.md) · [C073](PROPOSITIONS.md#c073)

### Quantifiers of a promise

**Being able to deliver each request separately does not imply being able to defer the choice between them.**

If the client chooses later, require one feasible preparation and one rule that can handle every promised branch using only the evidence then available. Under the same weighting, success promised before inspection is bounded by joint success, which is bounded by average individual success.

*Conditional result* · [Future choice](../mathematics/future-freedom.md) · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [Exploration 03](../../experiments/future-freedom/x03-commitment/README.md) · [C074](PROPOSITIONS.md#c074) · [C075](PROPOSITIONS.md#c075)

### Price of delayed choice

**The cheapest way to keep every branch open can cost more than the most expensive known request.**

Under a worst-case cost, choosing preparation before learning the target cannot beat choosing it afterwards. In The Last Cut, deferral was free in 46 of 64 open-cutter settings and cost extra in 18. These are retrospective grid counts.

*Conditional result* · [The Last Cut](../../demonstrations/last-cut/README.md) · [Cost of restricting requests](../../FORMALISM.md#cost-of-restricting-requests) · [C074](PROPOSITIONS.md#c074) · [C079](PROPOSITIONS.md#c079)

### The cost of an early saving

**A shortcut saves work overall only when it costs less later than it saves now.**

When the worst continuations are jointly implementable, saving s now and adding r to the worst continuation changes the total threshold by r − s. Saving one call in the eight-cover example adds five later. Budgets 43 through 46 lose the full promise.

*Conditional result* · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [Future choice](../mathematics/future-freedom.md) · [C073](PROPOSITIONS.md#c073) · [C074](PROPOSITIONS.md#c074)

### Value of an unused operation

**An operation can be dispensable for every settled request and indispensable for keeping the choice open.**

In 25 of 64 fee settings, closing the cutter on the last day left both known-request minima intact and destroyed the delayed choice. Check the deadline for choosing before pruning apparently redundant capabilities.

*Demonstrated possibility* · [The Last Cut](../../demonstrations/last-cut/README.md) · [C073](PROPOSITIONS.md#c073) · [C074](PROPOSITIONS.md#c074)

### Restricting future requests

**A shorter menu protects a promise only if the restriction can be enforced within scope and budget.**

Removing requests from a calculation is free. Changing which requests can actually arrive may require an authorized operation. When unserved requests can still arrive, account for a safe response to them too.

*Conditional result* · [Cost of restricting requests](../../FORMALISM.md#cost-of-restricting-requests) · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [C074](PROPOSITIONS.md#c074) · [C075](PROPOSITIONS.md#c075)

### Freedom after exploration

**The cheapest way to show a first draft may leave the fewest alternatives available when it is time to choose.**

In Exploration 10, the client could select any inspected cover. At 20 calls the reusable components guaranteed four alternatives. Canvas and drafts guaranteed three despite a six-call head start. Include the cost of restoring the chosen draft.

*Demonstrated possibility* · [Exploration 10](../../experiments/future-freedom/x10-exploration/README.md) · [Future choice](../mathematics/future-freedom.md) · [C073](PROPOSITIONS.md#c073) · [C074](PROPOSITIONS.md#c074) · [C081](PROPOSITIONS.md#c081)

### Information at handoff

**What must be remembered depends on the questions that can still arrive.**

A short message can restore a later choice if it separates the cases the next agent cannot afford to inspect. At five reads, two extra bits preserved both queries across 20,160 histories. One bit preserved both on 11,760. The prediction that it could settle every withdrawal failed.

*Conditional result* · [Handoff results](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md) · [E03](../field-notes/studies.md#e03) · [C077](PROPOSITIONS.md#c077) · [C047](PROPOSITIONS.md#c047)

### Pricing unpromised options

**The value of optional flexibility depends on how the decision maker treats uncertainty.**

With one irreversible buy-or-decline decision and attainable savings extrema L and H, compare worst regrets max(0, price − L) and max(0, H − price). Deterministic minimax regret favors buying below the midpoint and ties there. Known probabilities and expected savings give a different test. An option owed to the user is a constraint.

*Conditional result* · [Conclusion 02](../conclusions/02-future-freedom.md) · [C078](PROPOSITIONS.md#c078) · [C079](PROPOSITIONS.md#c079)

### Shared control

**More control for one actor can reduce the number of schedules in which everyone succeeds.**

In Exploration 08, locking raised one participant’s successful schedules from 280 to 553 while joint successes fell from 280 to 172. Count joint success, individual success and whose choice disappears when actions overlap.

*Demonstrated possibility* · [Exploration 08](../../experiments/coordination/x08-interference/README.md) · [S09](../field-notes/studies.md#s09) · [C072](PROPOSITIONS.md#c072) · [C076](PROPOSITIONS.md#c076)

## Reuse and discovery

*When does a better representation pay for itself?*  ·  [Index](#find-a-concept)

[Representations for future work](#representations-for-future-work) · [Setup and reuse](#setup-and-reuse) · [Energy per verified execution](#energy-per-verified-execution) · [Finding the cheaper procedure](#finding-the-cheaper-procedure) · [Improve recurring work at its source](#improve-recurring-work-at-its-source)

### Representations for future work

**Retain enough state to answer the questions the next operation may ask.**

Two histories that display the same result can require different next actions. A running maximum suffices for a narrow stream of queries. Deletion, reversal or a different query can require a richer record.

*Design rule* · [Conclusion 03](../conclusions/03-better-representations.md) · [E01](../field-notes/studies.md#e01) · [E02](../field-notes/studies.md#e02) · [C082](PROPOSITIONS.md#c082) · [C047](PROPOSITIONS.md#c047)

### Setup and reuse

**A reusable operation earns back its setup cost only through work it actually saves.**

For fixed setup F and positive net saving s per use, break-even requires at least F/s uses. Reuse in Exploration 09 cost 41 calls with stable state and 121 with constant invalidation, against 72 fresh. Include invalidations, maintenance and failed sessions. Shortening the time to first receipt can lengthen the full review.

*Conditional result* · [Exploration 02](../../experiments/future-freedom/x02-reversibility/README.md) · [Exploration 09](../../experiments/information/x09-memory/README.md) · [E02](../field-notes/studies.md#e02) · [C080](PROPOSITIONS.md#c080) · [C081](PROPOSITIONS.md#c081)

### Energy per verified execution

**A different representation can reduce the energy used to deliver the same result.**

On one Apple M3 Max the supplied running maximum used less estimated process CPU energy per verified trace than rescanning. The estimate covers a particular process and machine. It cannot establish total system energy or a universal physical cost of intelligence.

*Reported finding* · [E05](../field-notes/studies.md#e05) · [C083](PROPOSITIONS.md#c083) · [C046](PROPOSITIONS.md#c046)

### Finding the cheaper procedure

**Repeated savings can repay the cost of discovering and validating a representation. When does that happen for a real agent?**

Separate discovery, validation, reuse and maintenance. A cheap known algorithm need not be found. The retrospective ranking reversal in E07A missed its prospective test in E07B. The discovery payback remains open.

*Open hypothesis* · [E06](../field-notes/studies.md#e06) · [E07A](../field-notes/studies.md#e07a) · [E07B](../field-notes/studies.md#e07b) · [C084](PROPOSITIONS.md#c084) · [C085](PROPOSITIONS.md#c085)

### Improve recurring work at its source

**When the same burden keeps returning, look for an authorized change to the environment.**

A reusable operation, a better representation or an enforced invariant can remove work from later decisions. Compare its upkeep and reach with the immediate fix. Respect the scope of the request.

*Design rule* · [Reference](../../REFERENCE.md#remove-recurring-work-at-its-source) · [Agent guide](../../AGENTS.md) · [C086](PROPOSITIONS.md#c086) · [C114](PROPOSITIONS.md#c114)

## Realization and reasoning

*Where did a possible success go?*  ·  [Index](#find-a-concept)

[Five counts of opportunity](#five-counts-of-opportunity) · [Realization factor](#realization-factor) · [Realization gap](#realization-gap) · [Delivery and the gap can rise together](#delivery-and-the-gap-can-rise-together) · [Allocation gap](#allocation-gap) · [Reasoning sufficiency](#reasoning-sufficiency) · [Cost of stopping](#cost-of-stopping) · [Hints and action](#hints-and-action) · [Allowance and return](#allowance-and-return) · [Reversal after a preparatory report](#reversal-after-a-preparatory-report)

### Five counts of opportunity

**Separate impossibility, lack of a guarantee, excessive cost and unused opportunity.**

For N equally weighted goals, X have some acceptable execution, R admit a guarantee before priced limits, K admit one within budget and Y are guaranteed by this agent. Then Y ≤ K ≤ R ≤ X ≤ N. The four successive differences locate the losses. Sampled success frequencies require a different score.

*Definition* · [Formalism §5](../../FORMALISM.md#5-effective-intelligence) · [Formalism §2](../../FORMALISM.md#2-the-two-scores) · [C008](PROPOSITIONS.md#c008) · [C021](PROPOSITIONS.md#c021) · [C026](PROPOSITIONS.md#c026) · [C087](PROPOSITIONS.md#c087)

### Realization factor

**Coverage combines the opportunity available and the share the agent realizes.**

When K is positive, Y/N = (K/N) × (Y/K). Using R instead gives (R/N) × (Y/R) when R is positive. The second factor then includes the budget loss. CAPE calls Y/R the realization factor. Y/K is the share of affordable guarantees realized. This identity alone makes no prediction about a new agent.

*Conditional result* · [Formalism §5](../../FORMALISM.md#5-effective-intelligence) · [C087](PROPOSITIONS.md#c087) · [C033](PROPOSITIONS.md#c033)

### Realization gap

**The realization gap is the distance between the best attainable score and this agent’s verified score under the same conditions.**

Write G = V − S. The benchmark must include the actual agent and respect the same evidence, authority, resources and score. If the optimum is unknown, a witnessed score L and proved upper bound U give max(0, L − S) ≤ G ≤ U − S.

*Definition* · [Formalism §7](../../FORMALISM.md#7-the-realization-gap) · [Reference](../../REFERENCE.md#the-realization-gap) · [C088](PROPOSITIONS.md#c088)

### Delivery and the gap can rise together

**When the attainable score rises faster than delivery, the realization gap widens.**

10D measured a related distance. Adding Swap to Move raised Luna’s estimated delivery from 52.38% to 65.83%. Its estimated distance to the four-action ceiling grew from 8.52 to 30.18 percentage points. The ceiling counts orders with a sufficiently short plan. Whether one eligible policy could reach it within the 2,048-token limit remains open.

*Reported finding* · [10D](../field-notes/studies.md#cape-10d) · [C089](PROPOSITIONS.md#c089) · [C099](PROPOSITIONS.md#c099)

### Allocation gap

**How much can the same agent recover by directing its effort differently?**

Hold its other procedures fixed. Let V_alloc be the best score among a declared family of feasible allocation rules including the current one. Then G_alloc = V_alloc − S. When this family lies within the realization benchmark, 0 ≤ G_alloc ≤ G. A missing operation cannot be recovered by reallocating effort.

*Definition* · [Formalism §8](../../FORMALISM.md#8-allocating-effort) · [Reference](../../REFERENCE.md#the-allocation-gap) · [C090](PROPOSITIONS.md#c090) · [C091](PROPOSITIONS.md#c091)

### Reasoning sufficiency

**Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.**

The agent needs the freedom to judge how much reasoning the objective requires. A verified 14-minute route meets a 15-minute deadline. A request for the fastest route can still require proof that nothing faster exists. [The Measure of Enough](../conclusions/15-reasoning-sufficiency.md#does-the-standard-serve-the-objective) asks whether the criterion captures the objective and whether the evidence meets it. Respect hard guarantees before trading expected benefit against effort.

*Design rule* · [Conclusion 15](../conclusions/15-reasoning-sufficiency.md) · [The Shortest Crossing](../../demonstrations/shortest-crossing/README.md) · [Reference](../../REFERENCE.md#reasoning-sufficiency) · [C092](PROPOSITIONS.md#c092) · [C093](PROPOSITIONS.md#c093)

### Cost of stopping

**The earliest sufficient proof need not be the cheapest way to justify a decision.**

At a check price of one, the sufficient rule used 123 units for 16 verified answers and exhaustive search used 128. Later comparisons found 136 with repeated checking and 107 with a rule tailored to the question. Those later comparisons were retrospective.

*Demonstrated possibility* · [The Shortest Crossing](../../demonstrations/shortest-crossing/README.md) · [C052](PROPOSITIONS.md#c052) · [C092](PROPOSITIONS.md#c092) · [C093](PROPOSITIONS.md#c093)

### Hints and action

**A true hint can reduce one error while leaving the agent less able to complete the task.**

In 10E.2 a feasibility hint reduced false impossibility answers from 98 to 35 but verified plans from 69 to 52 out of 200. The direction of the delivery change did not repeat in 10F. Record every terminal outcome.

*Reported finding* · [10E.2](../field-notes/studies.md#cape-10e2) · [10F](../field-notes/studies.md#cape-10f) · [C094](PROPOSITIONS.md#c094) · [C022](PROPOSITIONS.md#c022)

### Allowance and return

**More room to reason, more reasoning used and better results are three separate measurements.**

A higher cap removed observed cutoffs in 10F without establishing the predicted delivery gain. Preparatory reports helped Qwen on some software-test menus. The benefit depended on the task, presentation and budget.

*Reported finding* · [10F](../field-notes/studies.md#cape-10f) · [12D](../../demonstrations/same-agent/ARCHIVE.md#12d--what-changed-when-the-same-evidence-appeared-in-a-common-order) · [C095](PROPOSITIONS.md#c095) · [C096](PROPOSITIONS.md#c096) · [C097](PROPOSITIONS.md#c097)

### Reversal after a preparatory report

**A change in which interface wins can come from a larger loss on the other one.**

In 13E.2, adding Joined shortcuts raised affordable assignments from 288 to 432 of 480, while Qwen delivered 13 against Single’s 17. In 13E.3, with up to 512 tokens for a route audit, Joined delivered 7 and Single 1. Neither solved any of the 144 newly affordable jobs there. The +1.25-point difference missed the five-point target.

The 2,400 paired delivery flags let readers recompute the reversal and the drop from 47 to 14 deliveries across all five menus. The [recovery note](../../experiments/agents/13e-3-worker-audit/evidence/SCOPE.md) explains why total compute remains unknown after the restart. The original replies and model sessions remain private.

*Reported finding* · [13E.2](../../experiments/agents/13e-2-direct-worker/README.md#what-three-commands-can-reach) · [13E.3](../../experiments/agents/13e-3-worker-audit/README.md) · [C096](PROPOSITIONS.md#c096) · [C097](PROPOSITIONS.md#c097) · [C102](PROPOSITIONS.md#c102)

## Limits and counterexamples

*When can sound advice fail?*  ·  [Index](#find-a-concept)

[More options can lower delivery](#more-options-can-lower-delivery) · [Information can widen the gap](#information-can-widen-the-gap) · [Accurate previews of the wrong property](#accurate-previews-of-the-wrong-property) · [Learning through variation](#learning-through-variation) · [Work as rehearsal](#work-as-rehearsal) · [Reversals across agents](#reversals-across-agents) · [Value accuracy and decision quality](#value-accuracy-and-decision-quality) · [Frequency and stakes of mistakes](#frequency-and-stakes-of-mistakes)

### More options can lower delivery

**A genuinely useful new operation can raise the optimum and lower a bounded agent’s score.**

In A1, a shortcut solved the visible ordering problem but could leave the wrong flag. The optimum rose from 80% to 95%. One-step delivery fell from 80% to 79.83%. Deeper search reversed the result. This refutes a universal claim about actual delivery. The argument that retaining old strategies protects the optimum still holds.

*Demonstrated possibility* · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [Exploration 01](../../experiments/expression/x01-choice/README.md) · [C098](PROPOSITIONS.md#c098) · [C025](PROPOSITIONS.md#c025)

### Information can widen the gap

**Giving an agent more information can increase its realization gap if the interface does not make that information actionable.**

A signal can raise attainable value while the actual policy ignores it or reacts poorly. In the related allocation example in The Observatory, Cycle and Lookahead stayed at two completions while the attainable mean rose from two to three. Track V and S separately.

*Demonstrated possibility* · [CAPE 11A](../../experiments/prediction/11a-prediction/README.md) · [The Observatory](../../demonstrations/observatory/README.md) · [C099](PROPOSITIONS.md#c099) · [C057](PROPOSITIONS.md#c057)

### Accurate previews of the wrong property

**An accurate forecast can make a poor decision rule more persuasive.**

A2’s planner optimized the lamps lit after one step. A correct preview drew it toward a worse final result. Across 625 payoff tables, 100 favored delay, 100 favored preview and 425 tied. The planner that optimized final delivery never lost by receiving the preview.

*Demonstrated possibility* · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [C099](PROPOSITIONS.md#c099) · [C103](PROPOSITIONS.md#c103)

### Learning through variation

**An unexpected detour can teach a useful strategy even as it weakens a guarantee.**

The tested learner could reproduce the useful experience in controlled exploration. Test whether exploration can be made deliberate before treating accidental exposure as indispensable.

*Demonstrated possibility* · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [C100](PROPOSITIONS.md#c100) · [C010](PROPOSITIONS.md#c010)

### Work as rehearsal

**Removing an apparently incidental step can also remove useful practice.**

In the learning example, a required step trained a later choice. Test the downstream effect or supply equivalent practice before classifying the whole step as overhead.

*Demonstrated possibility* · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [C101](PROPOSITIONS.md#c101) · [C029](PROPOSITIONS.md#c029)

### Reversals across agents

**The same change can help one agent and hurt another on the same workload.**

Report per-agent changes and which objectives moved. A gain in the group mean can hide losses for the agents who most need support. Separately, a less efficient agent can outperform a more efficient one through a better interface.

*Demonstrated possibility* · [Adversarial tests](../../docs/series/adversarial/REVIEW.md) · [CAPE 05](../../experiments/budgets/05-crossover/README.md) · [C102](PROPOSITIONS.md#c102) · [C041](PROPOSITIONS.md#c041)

### Value accuracy and decision quality

**An agent can become more accurate in its evaluation of every available strategy and still make a worse decision.**

The choice depends on relative order. Smaller individual errors can reverse a close ranking. Score both the estimates and the consequences of the selected strategy.

*Demonstrated possibility* · [CAPE 11B](../../experiments/prediction/11b-value/README.md) · [C103](PROPOSITIONS.md#c103)

### Frequency and stakes of mistakes

**The damage from a mistake depends on its frequency and what was at stake.**

For nonnegative decision loss, mean loss equals the probability of a loss times the mean loss when positive. If there are no losses the total is zero and the conditional mean is undefined. One rare error can dominate many harmless disagreements.

*Conditional result* · [CAPE 11B](../../experiments/prediction/11b-value/README.md) · [Formalism §7](../../FORMALISM.md#7-the-realization-gap) · [C104](PROPOSITIONS.md#c104) · [C076](PROPOSITIONS.md#c076)

## Prediction and investment

*Which change is worth making?*  ·  [Index](#find-a-concept)

[Forecasting a known policy](#forecasting-a-known-policy) · [The cost of concluding failure](#the-cost-of-concluding-failure) · [Cost of selecting a strategy](#cost-of-selecting-a-strategy) · [Uncertainty in the optimum](#uncertainty-in-the-optimum) · [Transfer to unfamiliar work](#transfer-to-unfamiliar-work) · [Choosing the design and predicting its gain](#choosing-the-design-and-predicting-its-gain) · [When a ranking is secure](#when-a-ranking-is-secure) · [Predictable amplification](#predictable-amplification) · [Competing improvements](#competing-improvements) · [Joint gains](#joint-gains) · [Optimal investment](#optimal-investment) · [Context and execution together](#context-and-execution-together)

### Forecasting a known policy

**A prospective gap forecast needs a model of how the agent chooses and what follows each choice.**

In the finite sequential model the expected gap is the expected sum of losses against optimal continuation. The transition law must hold for alternative actions too. The optimizing decisions must fit one feasible policy at the start and every relevant continuation. Fitting a total alone cannot locate the mistaken step.

*Conditional result* · [Formalism §7](../../FORMALISM.md#7-the-realization-gap) · [CAPE 11A](../../experiments/prediction/11a-prediction/README.md) · [C105](PROPOSITIONS.md#c105) · [C087](PROPOSITIONS.md#c087)

### The cost of concluding failure

**A budget sufficient to realize every success can still interrupt an unresolved search.**

In The Last Cut, the bounded planner reached its maximum coverage at eight visits. A failed search could take nine visits to finish. Keep a cutoff distinct from an established impossibility.

*Demonstrated possibility* · [The Last Cut](../../demonstrations/last-cut/README.md) · [C038](PROPOSITIONS.md#c038) · [C095](PROPOSITIONS.md#c095)

### Cost of selecting a strategy

**The union of successful plans is an upper bound for a selector that must choose one of them.**

At five visits in The Last Cut, Greedy solved 239 cases and Heuristic solved 151. Heuristic contributed 11 that Greedy missed. A perfect free selector would cover 250. A working selector still needs information and time to make the choice.

*Distinction* · [The Last Cut](../../demonstrations/last-cut/README.md) · [C024](PROPOSITIONS.md#c024) · [C038](PROPOSITIONS.md#c038) · [C105](PROPOSITIONS.md#c105)

### Uncertainty in the optimum

**With a known optimum, delivery and gap forecasts have equal absolute errors.**

The same miss can be large relative to a small gap. When the optimum is also estimated, report uncertainty in both terms. A separate best response for each hidden state may overstate the attainable benchmark.

*Distinction* · [Formalism §7](../../FORMALISM.md#7-the-realization-gap) · [CAPE 11D](../../experiments/prediction/11d-transfer/README.md) · [C088](PROPOSITIONS.md#c088) · [C107](PROPOSITIONS.md#c107)

### Transfer to unfamiliar work

**Predicting most choices correctly did not predict the cost of the remaining mistakes well enough.**

In 11D the model got 91.67% of held-out choices right. Mean absolute gap error was 1.48 percentage points, against 0.35 for reusing the calibration gap. The required one-point improvement was impossible against that baseline. The model also lost outright.

*Failed prediction* · [CAPE 11D](../../experiments/prediction/11d-transfer/README.md) · [C106](PROPOSITIONS.md#c106) · [C109](PROPOSITIONS.md#c109)

### Choosing the design and predicting its gain

**We can successfully predict which interface to build even when we overestimate how much it will help.**

In 11E Preview won on mean delivery. The forecast gain was 24.64 points and the measured gain 18.74. Calibration alone also picked it and was closer. Recovery won when a guarantee across presses was required.

*Demonstrated possibility* · [CAPE 11E](../../experiments/prediction/11e-design/README.md) · [11E results](../../experiments/prediction/11e-design/evidence/RESULTS.md) · [Formalism §10](../../FORMALISM.md#10-testing-claims) · [C108](PROPOSITIONS.md#c108) · [C109](PROPOSITIONS.md#c109)

### When a ranking is secure

**A uniform error bound can be useful even when exact scores are out of reach.**

If every candidate score is within ε of its forecast, the predicted winner loses at most 2ε to the true best. A forecast lead greater than 2ε certifies the winner. An average error is insufficient for that certificate.

*Conditional result* · [Formalism §9](../../FORMALISM.md#9-comparing-designs) · [C103](PROPOSITIONS.md#c103) · [C108](PROPOSITIONS.md#c108)

### Predictable amplification

**Can we engineer environments that amplify intelligence predictably?**

Predict the direction, size and limits of the effect on new agents and tasks. Evaluate against a simple baseline. The known-policy calculations, the transfer miss and the design win answer different parts of this question.

*Open hypothesis* · [CAPE 11A](../../experiments/prediction/11a-prediction/README.md) · [CAPE 11D](../../experiments/prediction/11d-transfer/README.md) · [CAPE 11E](../../experiments/prediction/11e-design/README.md) · [C109](PROPOSITIONS.md#c109) · [C111](PROPOSITIONS.md#c111)

### Competing improvements

**Changing the environment can produce a larger gain than any permitted improvement to the agent alone.**

At budget 50 in study 06, the new search strategy added three objectives. Free search answers could add at most five under the old interface. Automatically preserving settings added eight. The ceiling depends on which changes the model permits.

*Demonstrated possibility* · [CAPE 06](../../experiments/budgets/06-upgrades/README.md) · [C042](PROPOSITIONS.md#c042) · [C037](PROPOSITIONS.md#c037)

### Joint gains

**Improving both the agent and the interface can produce supermultiplicative gains.**

Measure all four combinations. With comparable positive scores and a meaningful zero, the joint gain exceeds the product of the separate ratios when S₁₁S₀₀ > S₁₀S₀₁. Additive interaction compares differences and can give a different verdict. A zero baseline has no defined gain ratio.

*Conditional result* · [Formalism §9](../../FORMALISM.md#9-comparing-designs) · [CAPE 07](../../experiments/budgets/07-interaction/README.md) · [C043](PROPOSITIONS.md#c043)

### Optimal investment

**The optimal distribution of investment between intelligence and its environment depends on the complexity of the objectives that intelligence can reach.**

Fix the investment budget, operating budget, workload and what each investment buys. Evaluate all feasible splits. A different set of goals near the affordability threshold can move the optimum.

*Conditional result* · [CAPE 08](../../experiments/budgets/08-allocation/README.md) · [Formalism §9](../../FORMALISM.md#9-comparing-designs) · [C044](PROPOSITIONS.md#c044) · [C038](PROPOSITIONS.md#c038)

### Context and execution together

**The same two improvements can substitute for one another at one deadline and reinforce each other at another.**

Take completion times of 8, 5, 5 and 4 for neither improvement, context alone, execution alone and both. At deadline four only the combination succeeds. At five either improvement suffices. The additive interaction changes from +1 to −1. This is an arithmetic example.

*Demonstrated possibility* · [Formalism §9](../../FORMALISM.md#9-comparing-designs) · [C112](PROPOSITIONS.md#c112) · [C110](PROPOSITIONS.md#c110)

## Practice and revision

*How should CAPE apply to itself?*  ·  [Index](#find-a-concept)

[The feedback loop](#the-feedback-loop) · [Context and authority](#context-and-authority) · [Choice and resilience](#choice-and-resilience) · [Guidance as an interface](#guidance-as-an-interface) · [Effect of the guide](#effect-of-the-guide) · [Claims that risk failure](#claims-that-risk-failure) · [Accountable judgment](#accountable-judgment) · [The spirit of evolution](#the-spirit-of-evolution)

### The feedback loop

**Connect observation, expression, authorization, execution and verification so the result of one action can guide the next.**

Follow one complete decision. Can the agent identify what matters, express a solution, establish authority, act within scope and detect whether it worked before another commitment? A failure at any link can waste the rest.

*Design rule* · [Reference](../../REFERENCE.md#design-an-environment) · [Agent guide](../../AGENTS.md) · [C110](PROPOSITIONS.md#c110) · [C057](PROPOSITIONS.md#c057)

### Context and authority

**Information can describe the task accurately without granting permission to act.**

Houck and colleagues’ CAFE(S) examines how assembled context represents human intent. CAPE follows that evidence into the available actions, their authorized effects and the result returned for the next decision. Treat evidence, instructions and authorization as separate inputs.

*Distinction* · [Houck et al.](https://doi.org/10.1145/3847288) · [Agent guide](../../AGENTS.md) · [C014](PROPOSITIONS.md#c014) · [C059](PROPOSITIONS.md#c059) · [C110](PROPOSITIONS.md#c110)

### Choice and resilience

**Can we make good choices easier and mistakes cheaper to correct while preserving the range of solutions?**

Compare prevention, preview and recovery on the same workload. Measure ordinary delivery, guarantees under disturbance and the cost of correcting an error. Keep the earlier expressive routes available during the comparison.

*Open hypothesis* · [CAPE 11E](../../experiments/prediction/11e-design/README.md) · [Reference](../../REFERENCE.md#make-recovery-safe-under-uncertainty) · [C111](PROPOSITIONS.md#c111) · [C063](PROPOSITIONS.md#c063)

### Guidance as an interface

**Give the agent the instructions that change its present decision and a route to the detail it may need.**

Keep assumptions, exceptions and verification close to the action. A shorter guide can remove reading work or hide a necessary distinction. Compare what the agent can still do after distillation.

*Design rule* · [Reference](../../REFERENCE.md#apply-cape-to-its-own-documentation) · [Agent guide](../../AGENTS.md) · [C114](PROPOSITIONS.md#c114) · [C061](PROPOSITIONS.md#c061)

### Effect of the guide

**Does a small default guide with accessible detail improve verified work per unit of effort?**

Three Qwen pilots with an earlier guide missed the five-point target. The guide scored 42 versus 47 and 40 versus 49 correct decisions out of 240, then one verified delivery out of 480 for both conditions in the builder test. Those pilots do not establish the effect of today’s guide.

*Open hypothesis* · [13](../field-notes/studies.md#cape-13--testing-the-guide) · [Reference](../../REFERENCE.md#test-the-advice) · [C115](PROPOSITIONS.md#c115) · [C097](PROPOSITIONS.md#c097)

### Claims that risk failure

**State what would change your mind before measuring the result.**

Specify the comparison, success criterion, alternative explanation and independent check. Freeze forecasts before collection. Keep misses, ties and later discoveries visible and distinguish a constructed example from evidence about a population.

*Design rule* · [Formalism §10](../../FORMALISM.md#10-testing-claims) · [Contribution guide](../../CONTRIBUTING.md) · [C116](PROPOSITIONS.md#c116) · [C016](PROPOSITIONS.md#c016)

### Accountable judgment

**Keep contribution open and make delegated review inspectable, bounded and appealable.**

Identify the rule, evidence, reviewer and path to challenge the decision. The maintainer decides which contributions to accept unless that authority has been explicitly delegated. A written procedure alone establishes neither fairness nor automation.

*Design rule* · [Governance](../../docs/GOVERNANCE.md) · [Contribution guide](../../CONTRIBUTING.md) · [C118](PROPOSITIONS.md#c118)

### The spirit of evolution

**The research may expand indefinitely. The core should remain as small as possible.**

A new result can refine a condition, add a counterexample or change the advice for one task. Recording it in the catalogue leaves the foundations intact. Drawing a conclusion across studies and featuring it in the README each require a separate decision.

*Editorial rule* · [Reference](../../REFERENCE.md#the-editorial-guideline) · [C117](PROPOSITIONS.md#c117)

## How to extend the catalogue

1. **Start with a decision.** Describe when the idea would change a design, a measurement or an interpretation. Search the [register](PROPOSITIONS.md) for an earlier formulation. Add a new entry when the decision or the conditions really differ. Keep alternative wording with the existing idea.
2. **Show its limits.** Give a source, the smallest useful example and the conditions under which the claim fails or remains open. Say which observations were predicted and which were found afterwards. Identify evidence a reader cannot reproduce from this repository.
3. **Connect the record.** Link related propositions in both directions when relevant. Keep the wording and identifiers in the register stable. A new idea can cite its study directly. Retain corrections and failed tests.
4. **Connect the studies.** When the same question recurs, strengthen an existing [conclusion](../conclusions/README.md) or [propose a new one](../../CONTRIBUTING.md#propose-a-conclusion). Explain which findings agree, where they diverge and what would change the answer.
5. **Review README inclusion separately.** Explain which decision readers would otherwise miss, how broadly the guidance holds and what the shorter wording must preserve.

[Back to the index](#find-a-concept) · [Challenge a claim](../../CONTRIBUTING.md#challenge-a-claim)
