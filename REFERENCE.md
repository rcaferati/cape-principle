# The CAPE Reference

*On the Architecture of Effective Intelligence*

**Creative Agency, Predictable Execution** · [The CAPE Principle for Agentic Systems](README.md)

**Giving an agent a task?** Supply [AGENTS.md](AGENTS.md) with the brief, the limits of its authority and the evidence you need. The guide stands alone.

Use this reference when designing an environment or investigating a result. Start with the question that could change your decision. Each section includes the conditions under which its advice applies.

| Question | Start here | Follow the argument |
| --- | --- | --- |
| Which choices should the agent control? | [Understand CAPE](#understand-cape) | [Two tests for variation](#who-controls-the-variation) · [One success or every choice](#one-success-or-every-choice) |
| Why did the agent fall short? | [Diagnose a shortfall](#diagnose-a-shortfall) | [Three layers of freedom](#three-layers-of-freedom) · [Realization gap](#the-realization-gap) · [Allocation gap](#the-allocation-gap) |
| What should the environment take care of? | [Design an environment](#design-an-environment) | [Four practical tests](#four-practical-tests) · [Exceptions](#make-complexity-optional) · [Recovery](#make-recovery-safe-under-uncertainty) |
| Did the change help? | [Evaluate a change](#evaluate-a-change) | [Exploration to approval](#worked-example--from-exploration-to-approval) · [Test the advice](#test-the-advice) |

[Conclusions by question](research/conclusions/README.md) · [Definitions and proofs](FORMALISM.md) · [Evidence and counterexamples](research/conclusions/evidence.md)

## Understand CAPE

How should we design environments so intelligence can operate more effectively? The hypothesis asks how much the environment matters. The CAPE Principle proposes which properties to pursue. Test each independently.

<a id="the-effective-intelligence-hypothesis"></a>

### The fundamental hypothesis

> **The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.**

Effective intelligence is the ability an agent demonstrates on an objective under the conditions in which it works. Hold the agent, objective, resources, authority and acceptance criteria fixed. Change what the agent can observe, express, try or verify. Measure what it delivers and what it preserves.

Before testing the **Effective Intelligence Hypothesis**, define “strongly.” Name the agents, tasks and changes of interest, a meaningful effect size and what would count against the hypothesis. An interface change that seriously harms performance can support the hypothesis while challenging the design advice that motivated the change.

In [The Same Agent](demonstrations/same-agent/README.md#forecasts-and-reversals), we required delivery to change by at least ten percentage points in either direction in two of three task families. Reordering the same operation cards for the planner Scan met that threshold in all three at eight planning units. At forty, delivery rates were equal.

<a id="the-cape-principle"></a>

### The design principle

> **Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

**Creative Agency** gives the agent room to discover, combine and try solutions beyond those the designer anticipated. The user sets the objective and decides which choices to reserve.

**Predictable Execution** lets the agent anticipate the relevant consequences of a choice using evidence available before it acts. An agent can surprise us with a composition and still know exactly which draft will change, who can see it and what happens if a write is interrupted.

When greater expressive freedom conflicts with greater predictability, the [objective](research/conclusions/01-optimal-interfaces.md) determines which consequences must remain predictable and which possibilities must remain open.

#### Why preserve Creative Agency?

We build environments for intelligence partly because we expect intelligence to discover things we do not already know. Restricting exploration to uses the architect can already foresee risks making the limitations of one intelligence the boundaries of another.

> **We can understand the value of preserving our capacity for discovery without knowing what we will discover.**

Some possibilities reveal their value only through use. Where the brief and budget allow, give the agent a way to [test an unfamiliar approach](FORMALISM.md#9-comparing-designs) in an isolated draft. The user retains control over publication.

> **An environment can improve the immediate performance of intelligence by restricting its agency. That does not necessarily make it a better environment for intelligence.**

In [A4’s bookbinding study](docs/series/adversarial/REVIEW.md#a4--the-combined-test), moving from the expanded design (111) to the restricted design (000) removed the extended format, delayed the forecast and required a manifest. On the same jobs at seven calls, weighted delivery rose from 26.67% to 80% for Sprint and fell from 100% to 46.67% for Dispatch. The [attainable optimum](FORMALISM.md#5-effective-intelligence) fell from 100% to 80%. In a [separate comparison](research/methodology/bookbinding.md#scope-and-reproduction), hiding the extra route only for plain requests helped Sprint and left Dispatch’s delivery unchanged.

If Sprint’s immediate delivery is the only objective, the restricted design beats the expanded one. If the user must retain the option to order the extended format, that design fails the brief. The reversal refutes the claim that expanding all three freedoms can never reduce an agent’s delivery. Whether freedom to explore improves discovery requires a [separate test](research/methodology/architectural-decisions.md#if-the-aim-is-discovery).

#### Predictability and creative freedom

> **The creative value of predictability lies in what it enables intelligence to change without disturbing what it chooses to preserve.**

Ask who controls the variation. A single request might have four possible endings because of message timing. Removing three unintended endings can give the agent a choice it could never guarantee before. Repeat that test across different requests to see how many [deliberate choices survive](#when-predictability-expands-reliable-freedom).

### The four fundamental specifications

1. Objective
2. Environment
3. Resources
4. Agent

| Specification | What to record | What can otherwise go wrong |
| --- | --- | --- |
| Objective | The criterion for success and the authority granted, including decisions reserved for later. | A high-scoring result can involve an unauthorized publication. |
| Environment | The consequences of each operation and what the caller can observe before each decision. | A deterministic command can act on a hidden selection. |
| Resources | The cost of each viable route, which activities share an allowance and when it runs out. | A smaller reply can hide an expensive search. |
| Agent | The rule or observed behavior that selects and carries out a strategy using the available evidence. | An affordable plan may go undiscovered. |

These specifications retain six distinctions. Changing only the target, permission, effects, observations, allowance or agent policy can change the result. Imagine two commands whose effects swap when the active document changes. Showing the active document can restore control without adding a command. Granting permission, raising a budget and teaching a different strategy address other failures.

### The operational synthesis

> **Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.**

First decide whether the brief requires one acceptable result or the ability to choose among alternatives. The [same evidence can meet the first requirement and fail the second](#one-success-or-every-choice). The [lost confirmation example](research/conclusions/12-choosing-and-acting.md#one-request-two-ways-to-restore-the-choice) compares paying for a better observation with paying for an operation that safely handles either case.

### The philosophical aspiration

> **The purpose of an intelligent environment is to improve intelligence's ability to allocate itself.**

Creative Agency includes deciding how to approach a problem and when to change course. Predictable Execution gives the agent grounds for that judgment. Knowing that a trial is private and reversible may justify trying it immediately. Knowing that a write will be public may justify more investigation first.

**An intelligent environment should preserve intelligence's freedom to determine how it exercises itself.** Keep the person's objective, budget, permissions and required safeguards fixed. Give the agent discretion over the remaining effort. [Test whether that discretion helps](#the-allocation-gap) on the decisions it can actually make.

### Who controls the variation?

**Preserve intentional variation. Eliminate incidental variation.** Run two tests against the brief.

1. **Change the intention.** Hold execution conditions fixed. Can the agent make the meaningful difference it chose?
2. **Keep the intention fixed.** Vary timing, delivery, retries or unrelated state. Which promised effects and protections survive?

In [CAPE 01](experiments/reliability/01-order/README.md), a caller ranks three cards. Each of six requests runs under each of six reply orders. A request is guaranteed only if it works under all six schedules.

| Publication rule | Correct final rows in 36 runs | Rankings guaranteed | Rankings guaranteed in one publication |
| --- | ---: | ---: | ---: |
| Always sort alphabetically | 6 | 1 of 6 | 1 of 6 |
| Append each card on arrival | 6 | 0 of 6 | 0 of 6 |
| Place by requested position and republish each time | 36 | 6 of 6 | 0 of 6 |
| Collect in request order and publish once | 36 | 6 of 6 | 6 of 6 |

The first two rules score equally. The fixed sort needs a way to express a choice. Arrival order produces every ranking, but timing controls which one appears. The last two rules agree on every final row. A requirement to publish exactly once distinguishes them. On a live arrival feed, timing itself might be the requested information.

### One success or every choice

Suppose a draft must preserve several components. For this comparison, obtaining and using the signal costs nothing and leaves the available layouts unchanged. In one file state, layouts A and B work. In another, A and C work. Each layout is a meaningful choice. The agent sees the same signal in both states.

| Promise | Does the signal suffice? | Reason |
| --- | --- | --- |
| Deliver one valid layout | Yes | A works in both states. |
| Keep every valid layout selectable | No | B would fail in the second state and C in the first. One bit identifying the state restores the missing choice. |

Let $D(h)$ be the set of authorized, affordable responses that guarantee success in history $h$. Let $H(z)$ contain all histories consistent with the signal $z$ available at decision time. The safe responses on that evidence are

$$
D^*(z)=\bigcap_{h\in H(z)}D(h).
$$

For a finite decision with a [lookup table the agent can use within budget](FORMALISM.md#4-information-and-choice), a guaranteed response exists for every signal exactly when every reachable group has a nonempty intersection. The agent must respond alike to identical evidence. Conversely, choosing one common response per group gives a policy. A unique exact answer is a special case. All histories in the group must then agree on that answer.

**Checking pairs alone can miss a conflict.** Each pair of menus among {A, B}, {B, C} and {A, C} overlaps. No single command works across all three.

**Preserving every choice is stricter.** If each command selects a distinct intended result directly, the intersection must equal every menu in the group. This holds exactly when those menus are identical. When the executor can safely select an implementation, compare the intentions the caller can still select. Several internal routes to the same result may be interchangeable.

**What is the minimum signal?** Assume a finite, nonempty set of possible states. Every menu is nonempty. Each command directly selects a distinct choice and has the same meaning across states. A writer who knows the state sends one fixed-length message. It is the reader’s only information about that state. To guarantee one result, find the smallest set of commands that intersects every menu. One message per selected command suffices, and any successful decoder supplies such a set. To preserve every choice, send one distinct message per distinct menu. If A always works and any subset of $k$ optional layouts may work, the first task needs no distinguishing bits and the second needs $k$ fixed-length bits. If encoding, sending or using the message consumes resources, recheck which choices remain affordable.

For a sequence, test a whole policy that can branch on evidence available later. A common first step can leave an impossible decision tomorrow. Include the cost of discovering and using the policy. An existence proof leaves the behavior of a particular agent open.

## Diagnose a shortfall

An agent returns one layout when the brief requires five. Could it create five without changing the approved page? Could it afford to verify all five? Did it find the route that would have worked? Answer those questions in order. Each points to a different intervention.

### Three layers of freedom

| Layer | Question | Where to intervene |
| --- | --- | --- |
| **Available freedom** | Does any permitted strategy reach the intended outcome? | Check the available operations, information, authority and ways to combine them. |
| **Effective freedom** | Can a suitable strategy finish and verify the result within budget? | Reduce mandatory work, change strategies or revisit the resource limit. |
| **Realized freedom** | Did this agent discover, select and execute such a strategy? | Locate the first consequential divergence in its observations, choices or execution. |

Consider the five drafts again.

- Permission to create drafts alone leaves publication outside the authorized set. More computation cannot grant it.
- If each verified draft requires two calls and batching is unavailable, eight calls pay for four. Delivering all five requires ten.
- If a permitted operation can deliver and verify all five in eight calls, overlooking it leaves an affordable choice unrealized.

For **reliable expressive freedom**, require one strategy that works across every allowed disturbance within budget. It may branch on evidence available in time. A different solution for each hidden history is insufficient if the agent cannot tell which history occurred. Distinguish a safe stop from guaranteed delivery.

Use the same success criterion when comparing the three layers. An agent can get lucky on a task it could never guarantee. Compare expected scores against expected scores, and guarantees against guarantees.

Compare **which outcomes** fit the budget. In [Pattern Foundry](demonstrations/pattern-foundry/README.md), each of the two fixed brushes can produce 2,517 patterns with a budget of four operations. A [retrospective comparison](demonstrations/pattern-foundry/README.md#after-the-freeze--which-choices-differ) found only 1,075 in common. A change of brief can reverse which brush gives the designer more useful choices.

**The value of expressive freedom depends on the agent's ability to discover and exercise it.** Test expressibility by exhibiting a working strategy. Test discoverability by observing unaided choices. In a separate comparison, try supplying the strategy and include the cost of doing so. A failure to deliver by itself cannot tell you which decision failed.

**[Choosing between designs](research/methodology/architectural-decisions.md#shared-evaluation-contract).** Identify which choices must remain available, when they must remain available, the reliability each requires and the consequences that must remain bounded. Check those commitments individually. Among the designs that preserve them, compare what the intended agent can verify and deliver under the full resource limits.

If the user will choose later, test the alternatives from the [same prepared state](FORMALISM.md#4-information-and-choice). A higher count or average can conceal the loss of a required choice. The [reliability-preservation corollary](research/mathematics/guarantee-preservation.md#reliability-preservation) gives a stronger test. Keeping every intention within reach at every threshold it previously met is equivalent to preserving or improving each intention’s best achievable reliability.

Preserving the reliability of each individual choice does not guarantee the [preservation of the freedom to choose among them](research/mathematics/future-freedom.md#how-much-can-an-average-conceal).

### When predictability expands reliable freedom

The [preservation test](research/conclusions/13-intentional-variation-and-creative-freedom.md#what-would-narrow-the-claim) follows from [Formalism §3](FORMALISM.md#3-freedom-and-prediction). Fix the initial conditions, objectives, permissions, budget $B$ and allowed disturbances. Compare histories of the same relevant consequences in both environments. Include protected state, intermediate effects, failure and noncompletion, even when the agent cannot see them.

For objective $g$, let $A_g$ be the set of histories that satisfy the brief, including verified delivery when required. Let $P_E(g,B)$ contain the authorized strategies in environment $E$ that fit the budget under every allowed disturbance. Each strategy $a$ can use only information available by the time it must decide. Let $C_E(a)$ contain **all** its possible histories under those conditions.

The set of objectives the environment lets an agent guarantee is

```math
F_E(B)=\{g\mid \exists a\in P_E(g,B),\quad
\varnothing\ne C_E(a)\subseteq A_g\}.
```

Requiring at least one possible history prevents an impossible action from counting as a guarantee. An action that always stops safely fails a brief requiring delivery. For a fixed finite list of objectives, the fraction in this set measures reliable expressive freedom.

Suppose every eligible old strategy with possible executions has a counterpart for the same objective in the new environment. Each counterpart remains authorized and affordable, and its possible histories satisfy

$$
\varnothing\ne C_{E_2}(a')\subseteq C_{E_1}(a).
$$

Every old guarantee survives. If the old histories all satisfied the brief, every remaining history does too. Hence $F_{E_1}(B)\subseteq F_{E_2}(B)$.

The set grows only if a previously unguaranteed objective gains a strategy that works in every case. The proof leaves open which strategy the agent will find and how often it will succeed on average.

**A concrete case of strict growth.** In [The Conductor](demonstrations/conductor/README.md), the planner sets the whole ensemble to a new variation, restores the opening bass and changes the strings. The three commands produce four possible endings under six arrival orders. Applying them in submission order preserves both exceptions in the final score for all six orders. The planner can still choose any of the same commands.

At three operations with no ordering fee, the individual controls guarantee 693 scores either way. With ensemble controls, the same 1,155 scores are possible either way, but restoring order raises the guaranteed count from 696 to 1,155. The **459 additional choices** are precisely the scores that require a shared change and one or two exceptions at this budget.

**Check the price of the guarantee.** Charging one operation on every ordered batch breaks the affordability premise. At the same budget, mandatory ordering leaves 210 guaranteed scores with ensemble controls. Letting the planner choose the route before delivery keeps all 696 previous guarantees and adds 54, for 750. [Vary the fee and budget](demonstrations/conductor/agency.html) and check both gains and losses. An optional route helps only if the planner can select it in time and the brief permits either route.

[CAPE 10C](experiments/reliability/10c-reliability/evidence/README.md#the-eight-card-result) illustrates the value of a specific guarantee. Under all modeled disturbances and a strict rule against exposing partial work at interruption, an isolated draft guaranteed 14,897 of 40,320 orders at eleven calls. Verified execution guaranteed 38,710. A safe retry saved one recovery call, bringing 23,813 more orders within reach. The study priced calls and excluded the executor's storage costs.

### Budget and reasoning efficiency

**Budget** is the allowance. **Reasoning efficiency** is how effectively the agent converts that allowance into verified results. Under a shared additive budget, a plan fits when objective work plus operational work fits. Removing ten units of mandatory work can bring the same plans within reach as adding ten units of capacity, provided the information, choices, safeguards and other costs stay the same.

A [lower qualifying allowance](FORMALISM.md#6-resources-and-operational-burden) means the agent met the same reliability target at a smaller tested cap. Test a [shift of the whole success curve](FORMALISM.md#a-common-reliability-target) separately. Record what the agent actually spent before claiming a saving in work.

[More budget can make a costly strategy affordable](research/conclusions/10-limits-of-computation.md). It cannot confer authority, supply a missing operation or resolve two permanently indistinguishable histories requiring incompatible actions. In [The Last Cut](demonstrations/last-cut/README.md#experiment-c--the-limits-of-planning), 57 of 315 order and stock combinations were physically impossible without joins. A search cutoff cannot establish impossibility. Shorter outputs and fewer cutoffs alone establish little about successful delivery.

### Resource competition

> **The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue its objective.**

This applies when both kinds of work compete for the same scarce resource. If one person must do both jobs in sequence, each minute spent rebuilding lost overrides leaves a minute less to assess the design. [The Architecture of Capacity](research/conclusions/14-computational-value-of-environmental-architecture.md) shows when a larger budget would preserve exactly the same choices as a cheaper interface. A check that exposes a concurrent edit can itself serve the objective. Look for a shared limit before treating saved work as capacity recovered for another purpose.

### Reasoning sufficiency

> **Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.**

This [practical rule for agents](AGENTS.md#reasoning-sufficiency) depends on the freedom to judge how much reasoning the objective requires. [The Measure of Enough](research/conclusions/15-reasoning-sufficiency.md) asks two questions. Could a result pass the test and still fail the brief? Could the test reject a legitimate solution? Revisit a provisional test when evidence exposes a mismatch. Keep mandatory checks and refer changes to the objective or permissions to whoever controls them.

An environment can show what another check could establish or enable, what it costs and what resources would remain to act. Finding the earliest proof can itself consume more work than finishing the search.

In [The Shortest Crossing](demonstrations/shortest-crossing/README.md), a verified 14-minute journey meets a 15-minute deadline. Proving it is fastest requires ruling out quicker routes. Count the cost of deciding when to stop. Across 16 requests at one unit per new check, stopping at sufficient evidence took 123 units with free reuse, against 128 for exhaustive search. A [retrospective calculation](demonstrations/shortest-crossing/README.md#1-reuse-changes-which-rule-saves-work) priced the same stopping decisions at 136 units when repeated checks were charged again.

### The realization gap

For the same workload, scoring rule, observations, budget and guarantees, let **V** be the best attainable score and **S** the agent's verified score.

Check that one eligible policy can achieve the benchmark across cases. To [attribute a loss to one decision](FORMALISM.md#7-the-realization-gap), check which improvements remain possible after that action. Combining the best response to each later observation can credit the agent with a program it cannot run.

**G = V − S** is the [unrealized opportunity](research/conclusions/11-efficiency-and-effective-intelligence.md#where-a-gain-can-appear). Between two interfaces, **ΔS = ΔV − ΔG**, taking each change as new minus old. If opportunity rises by 20 points and the gap grows by 30, delivery falls by 10. A working strategy gives a lower bound on V when the optimum is unknown.

In [CAPE 10D](research/field-notes/studies.md#cape-10d), adding Swap to Move raised the share of orders reachable in at most four actions from 60.90% to 96.01%. GPT-6 Luna’s estimated delivery rose from 52.38% to 65.83%. Its estimated distance to the **four-action ceiling** widened from 8.52 to 30.18 percentage points. The study left open whether one eligible policy could reach that ceiling within the 2,048-token limit. The comparison changed the menu and its description together.

This identity explains a measured difference. To predict one, specify in advance which strategies the agent will choose, what feedback it will see and what each route will cost. Check those predictions on unfamiliar cases. Measure both how often the decision loses value and how much is lost when it does.

### The allocation gap

How much better could this agent do by directing its effort differently? Keep the agent, task distribution, environment, budget, permissions, mandatory checks and scoring rule fixed. Vary only how the agent distributes effort across exploration, planning, execution, verification and recovery. Include stopping early. A choice can depend only on evidence available by that point.

Let $S$ be the expected verified score under the agent’s current allocation rule. Let $V_{\mathrm{alloc}}$ be the best expected score among the feasible allocation rules under comparison, including the current rule. The proposed [allocation gap](FORMALISM.md#8-allocating-effort) is

$$
G_{\mathrm{alloc}}=V_{\mathrm{alloc}}-S.
$$

If those rules form a subset of the strategies used to define the realization gap under the same conditions, then $0\le G_{\mathrm{alloc}}\le G$. An agent can allocate perfectly and still fail every time because an essential tool is missing. Adding a tool changes the environment and calls for a fresh comparison.

**Illustration.** Eight equally likely drafts each need one repair. The agent can spend one pass on either the avatars or the layout, followed by a required independent check. Its only clue is a warning. Each type of warning occurs four times and points to the right repair three times. Only the right repair succeeds.

| How to spend the pass | Avatar warning | Layout warning | Verified drafts |
| --- | ---: | ---: | ---: |
| Always repair avatars | 3/4 | 1/4 | 4/8 |
| Always repair layout | 1/4 | 3/4 | 4/8 |
| Follow the warning | 3/4 | 3/4 | 6/8 |

With either warning, following it gives the highest expected score. An agent that always repairs avatars leaves **25 percentage points** available through reallocation. Scoring it against eight perfect choices would give the comparison access to the answer after the fact.

Now show the warning only after the repair. The best available rule drops to four successes, and the same agent still delivers four. The gap has closed because an opportunity disappeared.

The reverse happened in a [retrospective comparison in The Observatory](demonstrations/observatory/README.md#3-a-larger-allocation-gap-can-reflect-a-better-opportunity). On the mixed sky with six follow-ups and an open schedule, replacing free identities with free exact needs raised the attainable mean from two completions to three. Cycle still delivered two. Its allocation gap grew from zero to one. Report attainable and delivered scores alongside either gap.

To test this idea, name the allocation rules before scoring, vary them on matched cases and verify results independently. When the best feasible allocation is unknown, a demonstrated improvement gives a lower bound on the gap under those conditions. Token totals alone cannot tell us which allocation would have worked better.

## Design an environment

> **Design systems in which intelligence is free to explore, execution is predictable, consequences are explicit, and correctness is independently verifiable.**

**Intent → context → decision → authorized action → verification → updated context → next decision.**

Use the evidence from each action to choose the next one. Keep five responsibilities distinct.

| Responsibility | Design decision | Check |
| --- | --- | --- |
| Intelligence | Provide the purpose, constraints and criteria. Leave meaningful choices open. | Can the agent propose a valid solution beyond the examples? |
| Expression | Offer composable operations, reusable rules and direct exceptions. | Can it change one title and also construct an entirely new page? |
| Authorization | Bind each change to its permitted operation, target and expected state. Separate observation from mutation. | Can a previous read or write accidentally authorize a new change? |
| Execution | Bound side effects, isolate drafts and define what happens under interruption or retry. | What would become visible if the operation stopped halfway through? |
| Verification | Provide evidence independent of the operation's success message. | Would a wrong target, duplicate or temporary violation be detectable? |

### Four practical tests

The [four specifications](#the-four-fundamental-specifications) describe the situation. Use these tests to decide what to change.

#### 1. Optimality depends on the objective

**The optimality of an interface lies in the relationship between what it makes possible and what intelligence seeks to accomplish.** Name [the objective and the criterion](research/conclusions/01-optimal-interfaces.md) before ranking tools, languages or workflows. Compare actual capabilities, libraries, feedback and costs. In [CAPE 11E](experiments/prediction/11e-design/evidence/RESULTS.md), a preview won on mean delivery. A recovery feature won on the share of jobs guaranteed to succeed across all four simulated presses. Specify which promise matters.

#### 2. Preserve future freedom

**Freedom can be consumed by the very actions through which it is exercised.** Preserve the user's ability to choose until the decision is due. Check that the information needed to choose will still be available and each promised option will still be executable.

[One policy](research/conclusions/02-future-freedom.md) must be able to select and execute the right plan after the request arrives. Count the cost of storing and selecting plans and [enforcing any restriction on requests](FORMALISM.md#cost-of-restricting-requests). If requests outside the offered menu can still arrive, the same policy needs an affordable, authorized response to each of them. A permitted refusal can preserve a safeguard while leaving a request undelivered.

For a choice of one alternative, test every branch from the **same prepared state**. Add preparation, the most expensive remaining branch, publication and verification. If the budget is 43 calls, spending 36 now and needing up to 9 to recover a draft plus 2 to publish and verify requires 47. Saving one extra draft for 1 call can reduce the worst recovery cost to 4, bringing the total to 43. For delivery of all alternatives, cost the joint plan.

In [The Last Cut](demonstrations/last-cut/README.md#experiment-b--choosing-later), an artisan with pieces of four and six metres could make either exhibition if the client chose before the second delivery. No single second delivery kept both choices open.

To [price the delay](FORMALISM.md#4-information-and-choice), compare the cheapest plan that keeps every choice open with the most expensive of the individually optimal plans. A [retrospective count](demonstrations/last-cut/README.md#experiment-d--when-flexibility-costs-more) found no premium in 46 of 64 fee settings and an extra cost in 18 when a final cut was available. Without that cut, no budget could keep the promise.

#### 3. Preserve sufficient information

**An agent can remain uncertain about the world while being completely certain about what it should do.**

Group [histories that look identical](research/conclusions/05-sufficient-information.md) through the interface. Check for a response that works in **every** history in the group. If none exists, retain the missing distinction, recover it in time or change the operation so one response works throughout the group.

A display that keeps the highest revision shows 5 after either `5, 2` or `5, 3`. That is enough to process revision 6. Withdrawing 5 requires the runner-up. Repeated withdrawals may require the whole history or a way to recover it. The harder question is how the agent [discovers a representation](research/conclusions/03-better-representations.md) that retains what future requests need.

#### 4. Verify the history the objective requires

**A correct final state does not establish that the process that produced it was correct.** Decide which intermediate effects matter, to whom and for how long. If the work must stay in the background, protect the user's focus, pointer and selection. If collaborators must never see partial work, stage privately and publish only the authorized result.

Use a trace, an independent observer or a tested guarantee covering the relevant transitions. A final screenshot cannot establish uninterrupted protection. [Two implementations can agree on the same error](research/conclusions/06-correctness-and-history.md#could-the-checker-disagree). If historical evidence is unavailable, distinguish what you verified at the end from what you cannot establish about the path.

In [The Search Desk](demonstrations/search-desk/README.md#how-much-must-a-reviewer-know), a fresh reply can hide an earlier stale write. Local guards and a shared gate run the same number of checks. A gate saves review work only if verifying that every relevant write passes through it costs less than checking each guard.

### Help the agent allocate effort

Design environments that help intelligence determine where, when and how much to think. Preserve the agent's freedom to make those judgments within the user's authorization.

| Decision | What the environment can provide | What to check |
| --- | --- | --- |
| **Where** to spend effort | Scoped observations, composable actions and reusable rules | Which distinctions affect the objective? Which exist only because of the interface? |
| **When** to explore, verify, reconsider or act | Timely feedback, isolated trials and visible points of commitment | Can the agent still change course when it learns something useful? |
| **How much** effort to spend | Visible costs, remaining budget, uncertainty and consequences of error | What could another step improve and what would it displace? |

For a heading change, an explicit target and a readback may suffice. For a new design system, evidence of conflicting constraints may justify an extra prototype. Better allocation can mean thinking more on one task and less on another. A missing editing operation calls for a different intervention. Even an agent that already knows the solution may lack a way to express it.

### Remove recurring work at its source

When an agent repeatedly repairs the same mistake, trace the first operation that made the repair necessary. Check what the environment could guarantee once for every caller. If changing the tool is outside the task, finish through a safe existing route when possible and report the proposed improvement separately.

For example, rebuilding eleven avatar overrides after every new draft costs time and creates eleven chances for error. An authorized change could let the agent clone a named revision with overrides intact, while retaining fresh construction for designs that need it. Test copies and deliberate exceptions. Check that the agent can tell when to use each route and compare verified deliveries at equal cost.

Keep a regression case for the original failure. Count development, discovery, maintenance and verification costs. A [shared rule](research/conclusions/08-concentration-of-responsibility.md) can spread one mistake to every caller. Test what happens when it fails.

**Investing effort can change future choices.** A background workflow let a design agent explore alternatives while the user kept working. When the scope allows that kind of improvement, compare finishing the immediate task with investing in the workflow. Estimate how often the problem will recur, what future work the change would free up and what today's delay would cost. Revisit the estimate after reuse.

### Make complexity optional

> **Maximize the freedom of intelligence to express complexity while minimizing the burden required to manage it.**

**Expressive complexity** describes the range of meaningful choices. **Operational complexity** describes the work required to realize a fixed intention. [Effective abstraction](research/conclusions/09-architecture-of-expression.md#does-the-shortcut-keep-the-exception) reduces that work while preserving the choices, including deliberate exceptions.

A [larger set of options](research/conclusions/04-expressive-and-operational-complexity.md) can leave the cost of an ordinary edit unchanged. In [The Printing House](demonstrations/printing-house/README.md), widening the palette from two borders per plate to eight gave the press 4,096 times as many possible six-plate editions. Patching changed the cost of a separate task. To correct only the date of an existing edition, the editor supplied one value instead of seven. Count what the editor specifies, what travels over the wire and what the press copies, checks and writes. In a [retrospective count](demonstrations/printing-house/README.md#2-fewer-assignments-can-mean-more-bytes), 52 of the 78 patches that saved assignments sent more bytes than replacement under this encoding.

- Let the agent state a shared decision once and express exceptions directly. Applying a rule to 100 headings with one exception should require one rule and one exception when a reliable group selector exists. Include the cost of selecting the right group.
- Keep existing strategies available at their original cost and check whether agents still find them. Offer useful defaults with room to depart from them. Check unfamiliar cases that fall outside the defaults.
- Measure overhead for one item and for larger workloads. Reduce both the fixed burden and the rate at which it grows. Separate the effort of finding a strategy from the cost of executing it.

### Make feedback actionable

Keep scoped observation cheap and repeatable. A title check may require only text. Detecting clipping requires layout evidence. Judging visual hierarchy may require the whole page. Offer more detail when needed and make omissions recoverable.

Provide a warning [while the agent can still change course](research/conclusions/07-timing-of-information.md) or afford a repair. Check which decisions actually change. A more accurate forecast can reinforce a poor strategy if the agent optimizes the wrong intermediate result. When a trial is safe and cheap to undo, observing the result may cost less than an elaborate preview.

Ask when the agent can use all the required facts together. In [The Observatory](demonstrations/observatory/README.md#the-prediction-we-missed), we predicted 96 completions across 24 skies with twelve ticks after the survey. We recorded 72. Twelve ticks sufficed to execute a known schedule. Discovering it would have left too little time for exposures. The optimal policy took no diagnostic readings.

### Make recovery safe under uncertainty

> **An environment can eliminate the need to answer a question by making its answer irrelevant to the correct action.**

A request to create one draft loses its reply. The draft might exist, the request might arrive late or the write might have failed. An empty read cannot rule out late arrival.

An interface can make a retry safe by atomically binding an identifier to the authorized intent and one result. It must reject conflicting reuse and apply each authorized effect at most once, including secondary effects. These protections must hold from the first attempt through the last possible arrival. For example, if creating a draft also sends a notification, two attempts might return the same draft ID yet notify the recipient twice. Test both arrival orders and independently verify that each produces one draft and one notification.

A stable identifier alone supplies no such protection. Without that guarantee, a replacement requires evidence that the original had no effect and can no longer take effect. The [agent guide](AGENTS.md#make-recovery-safe-under-uncertainty) gives the decision rule. [The cost comparison](research/conclusions/12-choosing-and-acting.md#one-request-two-ways-to-restore-the-choice) includes what the caller must learn and what the executor must remember.

### Bound the effects that matter

A deterministic command that edits the active frame can be unpredictable to an agent if the selection changes after inspection. Name the target and check the expected revision when the edit takes effect. A generator can produce an unknown texture while guaranteeing that only an isolated draft changes. The agent can be uncertain about what it will discover and certain about which experiment it is running.

| Effect in a homepage exploration | What the environment should do |
| --- | --- |
| Intended · Create five distinct drafts | Let the agent invent layouts and combine operations. |
| Permitted support · Keep a private recovery record | Define its contents, visibility and lifetime within the permission granted. |
| Unauthorized · Take the user's pointer or publish a draft | Prevent the exploring operation from producing these effects. |

Decide what must hold even if the agent chooses poorly. Enforce those limits at the operation itself. A warning may inform a choice, but it cannot prevent another writer from changing a target after the check.

### Check fidelity separately

**Fidelity** asks whether the result and the path to it honored the authorized brief. A copier that always discards customized avatars is predictable. It fails a request to preserve those identities.

Before committing, record the expected effects, protected state, possible failures and remaining uncertainty. Afterward, compare independent evidence with both the forecast and the brief. A mismatch with the forecast calls for checking the operation or the agent's understanding of it. A match can still reveal a bad choice or a missing capability.

### Before a change takes effect

**What fact would change the safe next action?** A final readback can show the right revision even when another writer briefly published stale data. If the promise covers every moment, establish which writers can affect the record and whether every route passes through the check. Include imports, retries and background jobs when they can reach the same state.

1. **Find the decision.** Name what the next operation commits. An isolated comparison of three designs can be a safe way to learn which one works. Publishing requires explicit authority for that action and a check of the approved revision. Naming a favorite alone grants no such authority.
2. **Find the missing evidence.** Look for two situations that fit what you know but may require different actions. If a writer can bypass the rule in one situation, inspect that route. The distinction can wait only if one authorized plan works within budget across all situations consistent with the evidence.
3. **Test the protection.** In an isolated fixture, try a prohibited write, an eligible update and an intentional exception. Then break the shared rule. Observe who can still write and which independent check can stop a mistake before it spreads.

In the [five-writer exercise](research/mathematics/decision/index.html), independent local checks can require ten questions. A mandatory shared check needs at most six. Allowing a possible bypass at each writer raises that bound to eleven. [The calculation](research/mathematics/decision-cost.md) charges one question per hidden fact. A trace, a test or an enforced permission can change what one inspection settles.

Keep four quantities separate. What facts justify this verdict? How much searching can finding those facts take? What did the agent actually spend? What did it deliver and protect? A preview that informs the decision and checks a requirement costs one preview. If the executor takes over a check, include its work when comparing total costs.

## Evaluate a change

Write down the decision the change should improve. Identify the first obstacle in the existing route, the work the environment would absorb, the choices it must preserve and the result that would count against the proposal. Pick an independent observation that could expose a failure.

### Worked example · From exploration to approval

A user requests five distinct homepage drafts that preserve eleven customized avatars. The approved page must remain untouched. The work must run in the background.

1. **Inspect.** Record the approved revision and expected identities. Check whether a fresh instance inherits the overrides. If it loses them, try a verified copy. Confirm that the chosen operation leaves the user's session undisturbed. If no route can guarantee background work, pause the affected operations before starting them. Continue work that respects the constraint.
2. **Explore.** Vary composition, typography and layout in isolated drafts. Compare the five against the brief, verify the eleven identities in each and make every alternative available for review. If the user asked only for alternatives, finish here.
3. **Commit when authorized.** A stated favorite alone does not authorize publication. If the user authorizes publishing a specific revision, recheck the source and destination. Resolve material changes to either before publishing exactly once. Preserve other drafts and previous entries unless their removal is authorized.
4. **Verify.** Read back the destination. Compare the published revision, identities, entry count and prior state. Use a render to check appearance and structured data to distinguish two similar-looking avatars. Use separate evidence for the background guarantee.

### Test the advice

Before comparing interfaces, fix the agent, workload, budget, permissions, disturbances and success criteria. Vary the feature of interest. Separate outcomes reachable in both conditions from newly reachable ones. Compare delivery at equal budget or cost at equivalent quality and reliability. Count failures, interruptions, verification and recovery. Keep tokens, tool calls, elapsed time and other costs separate unless you have a defensible conversion.

Keep the design advice, mathematical results, observations and predictions distinct. **Can we predict which interface will improve delivery before the agent uses it?** This remains open. [CAPE 11E](experiments/prediction/11e-design/evidence/RESULTS.md) selected the best design for mean delivery but overestimated its gain by 5.90 percentage points. [CAPE 11D](experiments/prediction/11d-transfer/evidence/RESULTS.md) missed its main transfer test.

Ask how much improvement the comparator leaves possible. A poor forecast can still select the best design. If a fixed reply matches the worker, first check whether the task can distinguish effective use of the interface. Choose a [research protocol](research/methodology/README.md) for environmental sensitivity, architectural decisions or the effect of giving an agent the guide.

Use contrary evidence to challenge a recommendation. The [adversarial studies](docs/series/adversarial/REVIEW.md) used scripted agents. Their results rule out unconditional claims about those interventions.

- **A2 · Accurate forecasts.** A preview helped a one-step planner on 100 of 625 tables, hurt on 100 and tied on 425. Check whether the agent uses the forecast to optimize an intermediate result at the expense of the objective.
- **A2b · Exploration.** A hidden reversal during safe practice improved one learner's average on the varied maps while reducing reliable success. A follow-up reproduced all 13,312 histories with exact steering and a changed policy that deliberately took a detour on a specified turn. Test whether the agent can choose a useful experiment. The replay leaves the choice of turn on new maps open.
- **A3 · Required preparation.** Filing a record taught a useful routing decision. Check later performance before removing seemingly administrative work.
- **A4 · Bookbinding.** Expanding the menu, providing an early forecast and making preparation optional helped one planner and hurt another on the same jobs. Test which route each agent selects. Vary one feature at a time to identify its contribution.

In the separate [F07 simulation](research/field-notes/studies.md#f07), an ordinary retry left 80 duplicates and 8 single results without proof. Binding each authorized request to one result let the agent verify a single draft in all 88 cases. Each approach used two calls and 36 communication tokens in total per case. Test late arrival as well as lost replies, and count the storage and coordination needed to support that guarantee.

### Apply CAPE to its own documentation

**The importance of knowledge within a theory does not determine its relevance to a particular objective.** Select the guidance that can change the current decision. Keep its assumptions, limits and verification steps attached. Preserve access to omitted detail for later decisions. When working offline, include every condition needed to act safely. Shortening “retry only under a valid one-result guarantee” to “retry” changes the instruction.

### The editorial guideline

**The research may expand indefinitely. The core should remain as small as possible.**

When adding advice, name a decision it would change. Keep a necessary qualification beside the instruction. Put a longer proof, a failed prediction or a domain-specific example where a reader can inspect it without charging every agent for reading it. For example, the [agent guide](AGENTS.md) needs the warning about checking all plausible cases. This reference explains why the warning holds.

### The spirit of evolution

**Every new discovery should deepen our understanding of the fundamental hypothesis without automatically redefining the purpose of the project.**

Keep both foundations open to explicit challenge. Record the original claim, what the evidence changed and the decision that would improve. A revised interpretation can belong in the reference while the default guide stays short. If the aim itself seems inadequate, [make that case separately](README.md#the-spirit-of-evolution).
