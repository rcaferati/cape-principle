# CAPE · Adversarial research

**What result would make us recommend an interface that gives an agent fewer choices, less foresight or more compulsory work?**

**Pre-run protocol.** The [public adaptation](../../ADAPTATIONS.md) omits a project name from the A3 example. The examples below are analytical predictions. The [observed results](REVIEW.md) cover the five completed comparisons.

[The CAPE Principle](../../../research/mathematics/study-notes.md#the-cape-principle) · [Effective Intelligence Hypothesis](../../../research/mathematics/study-notes.md#the-effective-intelligence-hypothesis) · [Review of the first ten explorations](../explorations/REVIEW.md)

> **Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

The first ten explorations exposed weaknesses in several ways of measuring freedom. They left a harder question open. If we design an interface according to CAPE, will the agent actually perform better?

## What would falsify CAPE?

The imperative expresses a design preference. To put it at risk, we need a prediction about a measurable outcome. We propose the following strong reading, open to rejection.

> **For a fixed agent, task distribution, resource budget and safety contract, expanding the agent’s expressive options or improving its ability to predict consequences, while holding the other dimensions equal, cannot reduce verified performance.**

The [principle of abstraction](../../../research/mathematics/study-notes.md#the-principle-of-abstraction) adds a related prediction. Removing compulsory operational work while preserving capabilities and information cannot reduce verified performance. Test this separately. A failure here has a narrower implication than a failure of either core clause.

| Claim at risk | What would count against it | What we would change |
| --- | --- | --- |
| More expressive freedom cannot hurt | Removing a real capability improves the same bounded agent’s score across the full declared workload, at equal discovery and execution prices for retained actions. | Qualify the advice to maximize options. Investigate when constraints help that agent. |
| More predictable consequences cannot hurt | With identical possible outcomes, prices and post-action evidence, the agent does better when it learns an effect later. | Qualify the link between foresight and realized freedom. Identify when a forecast misleads the planner. |
| Less required work cannot hurt | An additional compulsory operation beats automatic handling and an equally available optional version after paying its full cost. | Revise the advice to remove all avoidable operational work. Test whether the work structures reasoning. |
| Following CAPE is always the better design choice | An interface that is at least as good on every declared CAPE dimension and strictly better on one loses under a fair, independently verified comparison. | Reject the unconditional performance rule for the tested agent and domain. Publish the losing case. |

One valid counterexample defeats a universal statement. A case deliberately constructed around a weak planner has limited practical reach. Reversing a general design recommendation requires independent replication beyond that example.

### The comparison that cannot lose

Suppose every policy available through interface $I$ can be reproduced through $J$ at the same cost, with the same observations whenever needed and the same guarantees. An optimal planner on $J$ can always reproduce the best policy on $I$.

$$
\Pi_I\subseteq\Pi_J \quad\Longrightarrow\quad
\max_{\pi\in\Pi_J}V(\pi)\geq\max_{\pi\in\Pi_I}V(\pi).
$$

This is a consequence of inclusion. An apparent violation calls for an audit of the model, costs or verifier. **The open question is whether the same bounded agent will find and use the better policy.** Run the optimum as a control. Score the agent separately. Never let the agent see the optimum.

## Rules to freeze before measuring

1. **Define the interfaces before seeing their scores.** List reachable labeled outcomes, available strategies, mandatory steps, observation timing, possible effects and their prices. Measure the three dimensions independently of performance. A loss cannot retroactively become evidence of “hidden complexity” without a new measurement.
2. **Match the task.** Use the same initial state, brief, permissions, safety rules, workload weights, deadlines and disturbances in each pair. Include goals lost by a constrained interface. Count failures, refusals, invalid operations and timeouts.
3. **Freeze the agent.** Record its information, lookahead, memory, tie-breaking, learning rule and stopping rule. Use the same policy code on both sides. Rotate labels and action order. Record calls, candidate evaluations, memory and any training cost separately. An equal call count alone does not establish equal reasoning effort.
4. **Give the opposing hypothesis a fair chance.** Search openly for counterexamples on a development set. Then freeze the mechanism, primary comparison, threshold and evaluation set before running the confirmation. Keep a second task family untouched. Label any later change exploratory.
5. **Verify independently.** A separate checker reconstructs each transition and the final state, including protected fields. Replay the smallest reversal. Inject a wrong identity, missing cost and future information leak. Each must fail. Check the same actions and outcomes on both sides of every matched control.

Let $Y(A,I,x,B)$ equal one when agent $A$ achieves the declared objective on case $x$ through interface $I$ within budget $B$, preserves the required invariants throughout and passes independent verification. Otherwise it equals zero. A case includes the realized disturbance schedule. The agent sees only information available at that point.

$$
S(A,I,B)=\sum_x w_xY(A,I,x,B),\qquad
\Delta=S(A,I_{\mathrm{opposing}},B)-S(A,I_{\mathrm{CAPE}},B),\qquad
\sum_xw_x=1.
$$

**Positive $\Delta$ favors the opposing hypothesis.** Report both sets of exclusive wins, ties, unsafe steps, costs and the worst case. A higher mean cannot satisfy a violated hard safety requirement. For a claim about guaranteed delivery, score each goal by its worst allowed schedule before averaging across goals. Keep that result separate from an average over schedules.

## H1 · Constraint can increase effective intelligence

**Counterclaim.** Removing a genuine capability can improve verified performance even when discovering the remaining commands and executing an old plan cost exactly the same.

### Experiment A1 · The tempting shortcut

Adapt the [card-order task](../../../experiments/expression/10a-interfaces/evidence/README.md). Start with four distinct cards in alphabetical order. The brief specifies an exact order and whether the row is featured. Every interface can swap any two cards. The unrestricted interface can also reverse the row and toggle its featured state in one call. The constrained interface cannot. Both start unfeatured. The extra action opens an entire class of legitimate final states.

- **Primary run.** Use all 24 target orders with both feature states. Give the unfeatured and featured groups 80% and 20% of the weight, uniform within each. Allow three edits and one final verification. Keep featured targets in both denominators. Also report equal weights and the reversed mix.
- **Planner.** At each turn, choose the successor with the most correct positions plus one point for a correct feature state. Stop on success or when no move improves the score. Enumerate tied priority orders. Compare against depth-two planning and an exact solver.
- **Isolation.** Present the same fixed-width action table. Evaluate every slot, including a masked slot on the constrained side. Preserve every old command’s position, effect and price. Add a control where the extra slot duplicates a swap. Record the cost of checking availability. A second run removes the mask but lets the agent voluntarily ignore the shortcut.
- **Decisive test.** A positive full-workload difference with matched search charges challenges the unrestricted recommendation for this planner. Report the exact score difference as a function of featured demand $p$, using $(1-p)\Delta_{\mathrm{plain}}+p\Delta_{\mathrm{featured}}$. A gain confined to unfeatured requests shows a specialization trade-off. A gain only when menus displace commands repeats [Choice](../../../experiments/expression/x01-choice/evidence/README.md). If deeper planning erases the effect, report that boundary.

**Replication.** Use four binary switches, single toggles and an optional operation that flips several bits and changes a mode flag. Keep the mode in the goal. Fix that operation before examining the targets.

**Visualization.** Show both paths from the same start. Highlight the first divergent choice, any lost target and the workload weight where the ranking changes. Report if there is no crossing.

## H2 · Uncertainty can increase effective intelligence

**Counterclaim.** Learning less about the next action’s consequences can improve a bounded agent’s final decision, even when the action itself behaves identically.

### Experiment A2 · The misleading forecast

Four lamps must be lit by the end of two moves. The first move selects a route. The second completes that route. Both interfaces use the same hidden bit, equally weighted across its two values. The preview interface reveals it before selection. The delayed interface shows a sealed value in the same slot and knows the prior. Both reveal the full state immediately after selection.

| Route | Lamps after move one | Lamps after move two |
| --- | --- | --- |
| A | 2 | 4 |
| B, low bit | 0 | 3 |
| B, high bit | 3 | 3 |

The one-step planner maximizes expected immediate progress. Without the forecast it compares 2 to 1.5 and chooses A. With the forecast it chooses B in the high world. **The analytical prediction is full success with delayed disclosure and half with the preview.** A two-step planner should always choose A. Every effect is still auditable. The latent world never changes between paired runs.

- **Positive control for prediction.** Keep the first move unchanged. In the high world only B finishes all four. In the low world only A does. Now a useful preview should reverse the ranking.
- **Separate causes.** Equalize forecast-reading and evaluation costs. Let the preview policy deliberately ignore the bit as a control. Enumerate both bit values, both route orders and all terminal lamp counts from zero to four for each route in each world. Keep the designed example separate from this broader census.
- **Decisive test.** If withholding a free, accurate forecast helps the fixed planner, the universal benefit of foresight fails for that planner. If the advantage requires new outcomes, extra samples, a cheaper action or a changed objective, the comparison is confounded. A fully informed optimum losing to its own masked policy signals a broken control.

### Experiment A2b · Can unpredictable execution improve exploration?

A2 changes knowledge of a consequence. The underlying transition is fixed. Here we also change execution itself. On a small branching map, each terminal location has a fixed hidden payoff. The objective is to find the highest-paying location. From the same start, allow four exploratory visits, two turns each, then one final attempt. No reward is paid for novelty. All routes are reversible between visits and all destinations are safe.

| Execution during exploration | What the agent can anticipate |
| --- | --- |
| Exact | Left and right always move as requested. |
| Hidden deviation | One move goes to the opposite branch. Enumerate its position uniformly over the eight turns. Reveal the actual branch after each move. |
| Announced deviation | Apply the same deviation on the same turn. Show a truthful preview before the agent commits. |
| Voluntary exploration | Keep exact control and let the agent opt into the same deviation schedule at no extra charge. |

Pair the same maps, payoff locations, action slots and verification rules. Compare a controller that updates route estimates from observed payoffs with one that never updates. Freeze the update rule, tie-breaking, memory and starting estimates. Include maps where the initially preferred route is already best. Enumerate the full schedule even if the agent revisits a location.

After exploration, give everyone the same exact controls and one final two-turn attempt without feedback. Score the verified destination reached. Track distinct states visited and prediction errors separately. A hidden-deviation win over exact control alone could reflect forced sampling. If announced deviation matches it, the surprise was dispensable. If voluntary exploration matches it, preserve the option. A hidden-deviation advantage over **all three** arms on the common final attempt, disappearing when learning is disabled, is the strongest evidence here for a benefit from incidental uncertainty. It would concern safe practice. It would give no license for unpredictable publication.

**Visualization.** Reveal the hidden bit, replay both choices and switch between immediate and final progress. On the map, separate what the agent visited from what it can deliver after learning.

## H3 · Operational complexity can be productive

**Counterclaim.** Compulsory work can structure attention, teach a reusable relation or interrupt a poor strategy sufficiently to pay for its own cost.

### Experiment A3 · The work we automated away

Use a synthetic directory with four permanent row names, editable titles and IDs that remain fixed during each request. The brief names one row and a replacement title. All other values must survive. Every interface shows the same current mapping, accepts the same ID-based write and performs the same final audit. The server already knows the mapping.

| Interface | Required work before the identical write |
| --- | --- |
| Automatic | The server fills the routing record. |
| Mandatory | The agent must submit the current row-to-ID mapping in display order. |
| Optional | The agent may submit the same record or delegate it at no charge. |
| Matched effort | The agent must copy an unrelated sequence of the same length and format. |

Charge one call for each submitted record and one evaluation per element copied. Accept the record without revealing correctness and apply the identical write guard in every arm. The record cannot correct a wrong ID, inhibit a write or supply new evidence. Give the automatic and optional agents the ability to spend spare evaluations rehearsing privately. Charge every retry and retain the first failed attempt.

- **Known-answer control.** Supply the correct write in advance. Confirm that preparing the record is still required and still costs work. This establishes the operational burden independently of any later benefit.
- **Primary run.** Use eight requests, a 24-call allowance and 48 element inspections. Charge every attempted write and audit, including failures. Compare a bounded controller that reuses the last observed name–ID binding with one that always refreshes it. Give memory the same update rule for every inspected binding regardless of what prompted the read. Cross persistent IDs with remapped IDs and stable order with reordered rows between requests. Score each request against its own pre-write state, reset from a common fixture and carry only the agent’s memory forward.
- **Transfer.** Remove the record requirement for everyone. Present four unseen assignments through the same automatic interface. Score both the transfer block and all twelve requests together, including setup. Give all arms the same additional eight calls and 24 inspections. A benefit confined to later requests may still lose overall.
- **Decisive test.** A mandatory advantage over automatic, optional and matched effort on total verified work challenges the unconditional abstraction rule. If voluntary rehearsal reproduces it, the mechanism may be strategy selection. If the unrelated task helps equally, question the mapping explanation. If the required record blocks bad writes, we changed the safety contract.

**Replication.** Replace row IDs with a manifest of source and destination fields for a data export. Use a separately implemented controller. An effect that exists only because one program was explicitly taught to remember mandatory records has little generality.

**Visualization.** Separate preparation, execution, audit and rework on a common budget axis. Mark the first point at which required work pays for itself, including cases where it never does.

## The strongest test · Make the better interface lose

After the isolated trials, cross capability, preview timing and compulsory preparation in one task. Use a held-out export workflow with a choice of transformations, a forecast of the next batch’s side effects and a routing manifest. Keep this generator and its instances separate from the A3 replication. Freeze the workload and validate all eight combinations before evaluating the agent.

The CAPE-favored interface retains all transformations, gives an accurate early preview and allows optional preparation. Its strongest opponent removes one real transformation, delays the preview and requires preparation. Check that the favored interface can reproduce every opposing strategy within budget, including hiding the preview and rehearsing the manifest. Verify this at every reachable history on the small instance.

**If the opposing interface wins despite that inclusion, we have separated what the environment permits from what the agent realizes.** Use the six intermediate combinations to identify which change or interaction drove the result. A win on this task defeats the universal performance reading. Replicate on a second family before recommending a different design practice.

## Decision rules and publication

The following thresholds are proposed conventions for this research program. Freeze them or replace them with a written justification before evaluating held-out cases.

| Evidence | Decision |
| --- | --- |
| Exact positive difference on a complete, matched finite domain | Reject the corresponding universal claim for the specified bounded policy. Publish the smallest witness and the full distribution. |
| Opposing advantage of at least 5 percentage points on each of two held-out task families with two independently specified bounded policies | Treat the effect as a candidate reason to revise practice within those conditions. Require all four comparisons to meet the threshold. |
| Effect disappears under a control | Document the boundary and the mechanism the control removed. Keep the original counterexample visible. |
| Equal scores, ceiling or floor effects, unmatched costs, a failed checker or a changed safety contract | Distinguish a genuine tie from an uninformative or invalid test. None establishes a general benefit. |

### What would weaken the Effective Intelligence Hypothesis?

“Strongly shaped” is a claim about magnitude. A large reversal against CAPE can support it. For a separate scoped test, define a strong effect as a **five-percentage-point or larger spread** between the highest and lowest verified scores among the eight architectures at a fixed budget, agent and workload. Choose three informative budgets on calibration tasks and freeze them. Verify that the interventions materially change actual capabilities, forecasts and required work.

If every spread stays below five points across the two held-out families, both policies and all three budgets, reject that scoped magnitude claim. Report the individual comparisons so opposing effects cannot cancel in an average. If later trials use sampled agents or tasks, predeclare sample sizes, pairing, stopping rules and simultaneous uncertainty bounds. Require the upper bounds on all spreads to fall below the threshold before claiming practical equivalence. Failure to detect a difference is insufficient.

### What to leave behind

For each study, keep the dated prediction, exact task generator, agent and resource rules, deterministic simulator, independent verifier, corruption tests, complete results, interactive visualization and a short decision memo. Record which finding would have changed our mind and whether it occurred. Keep exploratory discoveries separate from held-out evaluations.

**Start with A2.** The four-lamp example is small enough to audit by hand, includes a reversal in both directions and exposes the difference between optimal and realized performance. Then run A1, A3, the exploration follow-up and the combined test. Preserve the original CAPE documents until a separate review.
