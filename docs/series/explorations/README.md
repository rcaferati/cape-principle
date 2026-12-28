# CAPE explorations · Ten ways to stress-test the theory

**Status** — All ten studies implemented and independently checked. The findings and proposed refinements are ready for review.

[Open the interactive gallery](index.html) · [Compare the evidence](REVIEW.md) · [Read the verification runner](check.mjs)

**What could we discover about creative freedom and predictable execution if we actively tried to break our assumptions?**

The [CAPE Principle](../../../research/mathematics/study-notes.md#the-cape-principle) asks us to maximize expressive freedom and minimize uncertainty about the consequences of actions. The [Effective Intelligence Hypothesis](../../../research/mathematics/study-notes.md#the-effective-intelligence-hypothesis) predicts that the architecture of an agent’s environment strongly shapes what it can achieve.

This is a place to test where those ideas hold, where they need qualifications and what our current measurements overlook. A small counterexample that changes how we design an interface is worth keeping even if it produces a very simple chart.

## Scope and starting point

- Run ten independent, deterministic experiments locally. Use synthetic tasks, exact enumeration and existing offline fixtures where useful. No paid calls, credentials, live Figma changes or model trials.
- Keep the work in this directory. The numbers below identify explorations within this collection. The main CAPE sequence still has [10D, the agent performance study](../../../research/mathematics/study-notes.md#how-we-could-test-the-hypothesis), ahead of it.
- Give each exploration its own interactive visualization and independent check. The gallery and each individual study run from local HTML files.
- Review the ten together before proposing changes to the [principles](../../../research/mathematics/study-notes.md) or publication roadmap. Keep both documents unchanged during this work.

**Start with [03 · Deferred commitment](#03-the-value-of-deferred-commitment).** It tests whether two environments can have identical shortest costs and coverage for known goals and still offer different choices when the brief arrives late. Then try 01 and 07. These three challenge different assumptions about when the objective becomes known, how the agent finds a strategy and what a coverage score preserves.

## Research board

Each title opens a working experiment. The evidence links lead to the assumptions, independent checks and full numerical results. The original briefs below remain as a record of the questions posed before measurement.

| Interactive study | Evidence | Finding within the model |
| --- | --- | --- |
| [01 · Choice](../../../experiments/expression/x01-choice/evidence/index.html) | [Methods](../../../experiments/expression/x01-choice/evidence/README.md) · [Data](../../../experiments/expression/x01-choice/evidence/results.json) | A shortcut improves known coverage from 6 to 7 but lowers the three-read scan mean to 4.75. |
| [02 · Reversibility](../../../experiments/future-freedom/x02-reversibility/evidence/index.html) | [Methods](../../../experiments/future-freedom/x02-reversibility/evidence/README.md) · [Data](../../../experiments/future-freedom/x02-reversibility/evidence/results.json) | A later note raises guaranteed checkpoint cost from 14 to 19. Scoped restore keeps it at 14. |
| [03 · Commitment](../../../experiments/future-freedom/x03-commitment/evidence/index.html) | [Methods](../../../experiments/future-freedom/x03-commitment/evidence/README.md) · [Data](../../../experiments/future-freedom/x03-commitment/evidence/results.json) | Equal known costs conceal a late choice between one and two briefs. One extra slot removes the gap. |
| [04 · Predictability](../../../experiments/reliability/x04-predictability/evidence/index.html) | [Methods](../../../experiments/reliability/x04-predictability/evidence/README.md) · [Data](../../../experiments/reliability/x04-predictability/evidence/results.json) | A third missing reply puts inspection behind serial edits. A replay key keeps batching ahead. |
| [05 · Observation](../../../experiments/information/x05-observation/evidence/index.html) | [Methods](../../../experiments/information/x05-observation/evidence/README.md) · [Data](../../../experiments/information/x05-observation/evidence/results.json) | A trusted count settles the strict and minimal briefs but leaves 62 of 128 states unresolved for a selective one. |
| [06 · Composition](../../../experiments/expression/x06-composition/evidence/index.html) | [Methods](../../../experiments/expression/x06-composition/evidence/README.md) · [Data](../../../experiments/expression/x06-composition/evidence/results.json) | Six pair commands reach 8 states, four singles reach 16. Changing the cost unit reverses two fully expressive catalogs. |
| [07 · Coverage](../../../experiments/expression/x07-coverage/evidence/index.html) | [Methods](../../../experiments/expression/x07-coverage/evidence/README.md) · [Data](../../../experiments/expression/x07-coverage/evidence/results.json) | All 2,520 layouts tie under equal demand. At two reads, 36 share no affordable document with the original. |
| [08 · Interference](../../../experiments/coordination/x08-interference/evidence/index.html) | [Methods](../../../experiments/coordination/x08-interference/evidence/README.md) · [Data](../../../experiments/coordination/x08-interference/evidence/results.json) | Both writers’ individual counts rise from 501 to 512 while joint success falls from 140 to 100. |
| [09 · Memory](../../../experiments/information/x09-memory/evidence/index.html) | [Methods](../../../experiments/information/x09-memory/evidence/README.md) · [Data](../../../experiments/information/x09-memory/evidence/results.json) | Moving the same three edits changes verified cache completions from 3 to 6 at 40 calls, with identical final cost. |
| [10 · Exploration](../../../experiments/future-freedom/x10-exploration/evidence/index.html) | [Methods](../../../experiments/future-freedom/x10-exploration/evidence/README.md) · [Data](../../../experiments/future-freedom/x10-exploration/evidence/results.json) | One strategically saved copy cuts the cost of preserving eight choices from 47 to 43 calls. |

## Reproduce all ten

Open [index.html](index.html) directly in a browser. No server, accounts, packages or network connection are required. To repeat verification from the project root with Node.js 24.2 or later, run

~~~sh
node scripts/contribution.mjs test experiments/expression/x01-choice
~~~

The runner checks the local links and scripts, runs all regression tests, regenerates each sweep in memory with its independent verifier, compares every snapshot byte for byte and checks selected comparisons from the review. It writes no files. The runner restores the original relative paths in a temporary directory. Some snapshots factor repeated rows or store histograms. The local README in each study explains the representation. The [comparative review](REVIEW.md) distinguishes primary findings from follow-up deductions.

## How to run a fair test

1. **Write down the prediction first.** Name the precise claim at risk, the result that would weaken it and an alternative explanation. Preserve the first prediction if the study changes direction.
2. **Change the interface on a matched task.** Keep the start, objective, available information, safety requirements and budget identical across a comparison unless one of them is the variable under test. Vary difficulty separately. Give each alternative a fair implementation.
3. **Separate what exists from what the agent finds.** Compare an optimal planner with a declared, bounded decision rule where discovery matters. A policy may use only what it has observed. Histories that look identical require the same decision.
4. **Account for the work.** Declare the unit per attempt. Record discovery, execution, observation, verification, coordination and recovery separately. State which costs are excluded. Show when changing a price changes the ranking. Avoid assuming a conversion between calls, tokens, time and reasoning.
5. **Try to reverse the result.** Include the smallest case, a tie or negative control, and a case favorable to the competing explanation. Keep the full sweep and the first counterexample. If there is no crossover, report that.
6. **Verify independently.** Reconstruct small cases with a second method that does not reuse the solver’s transition or scoring logic. Check identities and intermediate states as well as totals. Deliberately corrupt a result and verify that the checker rejects it.
7. **Make the evidence inspectable.** Let the reader change one assumption, see the comparison update and inspect a concrete witness. Distinguish a simulated outcome from a bound and a possible explanation from an established result.

Use [10A](../../../experiments/expression/10a-interfaces/evidence/README.md) for shortest strategies, [10B](../../../experiments/expression/10b-freedom/evidence/README.md) for affordable objectives and [10C](../../../experiments/reliability/10c-reliability/evidence/README.md) for guarantees under disturbances. These are useful baselines. Choose a different toy world when it isolates the question better.

## The ten explorations

The following designs are starting points. Refine them freely when a simpler experiment would expose the mechanism more clearly.

### 01 The paradox of choice

**Prediction to challenge.** Adding an optional operation can only help.

Give a planner a catalog of commands for reaching a fixed set of targets. Add shortcuts and redundant commands separately. Compare direct lookup, a searchable index and a catalog the agent must scan. Vary the inspection budget and enumerate catalog orderings on small cases. Keep the old commands callable at their original prices.

**Decisive check.** If the old strategy remains available and free to find, the optimum cannot get worse. A decline under bounded search could come from ordering, compulsory reading or the search rule itself. Remove each cause in turn.

**Visual.** Reveal the menu entries the planner examined beside the best achievable path. Show where the search budget ran out.

### 02 The cost of irreversibility

**Prediction to challenge.** Cheap undo always creates more room to experiment.

Give the agent a known target and interrupt a sequence with a request to restore a specified earlier state. Compare manual inverse operations, a charged checkpoint and a history with limited undo depth. Price saving, restoration and verification. Sweep the rollback distance and include runs where no rollback is requested.

**Decisive check.** Replay the saved state independently. Include an unrelated edit by a second writer that must survive restoration. A correct-looking rollback that erases that edit fails.

**Visual.** Scrub through a branching history. Highlight the states that can still be restored safely within the remaining budget.

### 03 The value of deferred commitment

**Prediction to challenge.** Equal shortest costs and equal fixed-goal coverage imply equal practical freedom.

Begin with two goals and two action slots. In the first slot, the early-commitment interface requires a choice of branch. The other interface offers a shared preparation step.

~~~text
Early commitment                  Deferred commitment

        ┌→ Prepare A → A                                ┌→ A
Start ──┤                         Start → Prepare both ──┤
        └→ Prepare B → B                                └→ B
~~~

Both goals require two actions in either interface. First reveal the goal before slot one. Then reveal it only after slot one. Waiting consumes a slot, and a switch of branch has a declared cost. A strategy must choose its first action using only the information available at that moment.

For a fixed start $s$, remaining budget $b$ and possible final briefs $\mathcal G$, let $R_I(s,b)$ contain the briefs still achievable. For the two-slot example compare

$$
\max_{a\in A_I(s)}
\frac{|R_I(T_I(s,a),1)\cap\mathcal G|}{|\mathcal G|}.
$$

Here $A_I(s)$ is the set of legal first actions and $T_I(s,a)$ is the state after action $a$. The score measures the fraction of possible briefs one first move can keep open. Also report whether **every** brief can still be guaranteed.

**First prediction.** With the brief known from the start, both interfaces should satisfy either request. With the brief revealed after slot one and no time to switch branches, early commitment should keep one of two briefs open. Shared preparation should keep both open. Only the second strategy could guarantee success regardless of which brief arrives.

**Decisive check.** Enumerate first moves and legal continuations for both briefs. Test earlier disclosure, an extra slot, a costlier shared step and reversible branching. Look for the first setting where early specialization helps.

**Visual.** Let the reader choose a first move before revealing the brief. Animate which branches remain affordable, then replay the other choice under the same deadline.

> Candidate principle to test — **The value of an action depends partly on the possibilities it preserves for subsequent actions.**

### 04 The predictability threshold

**Prediction to challenge.** A less predictable operation is always a worse choice.

Compare a fast batch edit with a sequence of smaller, reliable edits. Enumerate which writes may be interrupted, which receipts may disappear and what recovery costs. Give both interfaces the same final-state and preservation requirements. Sweep the maximum number of disturbances and the cost of checking progress.

**Decisive check.** Find a boundary where the preferred strategy changes, if one exists. Report worst-case guarantees separately from the fraction of enumerated schedules that succeed. A schedule count alone supplies no real-world failure probability.

**Visual.** A map of budget against disturbance allowance. Select a cell to see the two execution traces that determine its outcome.

### 05 The cost of observation

**Prediction to challenge.** The cheapest way to change a document is also the cheapest way to establish that the change is correct.

Change one title while preserving unrelated fields. Compare a write acknowledgement, targeted reads, a complete snapshot and a trustworthy change record. Construct pairs of worlds that produce the same visible reply while differing in a protected field. Charge for the evidence needed to distinguish them. Repeat with a narrower objective that only checks the title.

**Decisive check.** An independent observer sees the full state. Can the agent certify success in both worlds from its evidence alone? Separate expensive verification from verification that is impossible through the available observations.

**Visual.** Show what actually changed beside what the agent can see. Let readers purchase observations until they can justify a conclusion.

### 06 The composability advantage

**Prediction to challenge.** More commands imply greater expressive power.

Start with four switches. Compare four single-switch commands with six commands that flip pairs, then add one single-switch command to the second set. Enumerate all sixteen target states at each action budget. Give specialized operations favorable workloads as well as uniformly weighted goals.

**Decisive check.** Use parity to check which states pair flips can reach. Compare the two fully expressive interfaces separately to isolate differences in cost. Add a combined catalog as a control for optionality. Run the comparison with a price per command and again with a price per switch flipped.

**Visual.** Draw the state graph. Toggle commands to reveal disconnected regions, newly reachable states and shorter routes.

### 07 The illusion of equal freedom

**Prediction to challenge.** Identical coverage curves make two interfaces interchangeable.

Construct two small interfaces whose shortest-path lengths have the same distribution across the same labeled objectives. Permute which targets receive cheap paths. Compare the reachable sets at every budget, then apply a declared workload in which some objectives matter more than others.

**Decisive check.** Verify the tie under equal weights. Report intersection, targets exclusive to each interface and weighted coverage. Reverse the priorities and test whether the ranking changes. Keep the target identities fixed throughout.

**Visual.** Overlay the matching curves above a matrix of individual goals. Selecting a budget reveals the differences hidden by the aggregate.

### 08 The cost of interference

**Prediction to challenge.** Giving one participant more control increases the team’s ability to achieve its objectives.

Give two agents separate edits to a shared document. Compare an exclusive reservation, independent drafts and conditional publication. Enumerate legal interleavings with disjoint and overlapping edits. Keep each participant’s objective, deadline and authority explicit.

**Decisive check.** Record each agent’s completion, both completing together, waiting time and lost changes. Test a schedule favorable to each participant. Keep genuinely incompatible requests separate from coordination failures.

**Visual.** Two synchronized timelines with a shared document. Move an interruption or lock boundary and inspect whose work survives.

### 09 The value of memory

**Prediction to challenge.** Reusing more prior state always increases the agent’s effective capacity.

Repeat a lookup and edit across a sequence of document versions. Compare a fresh read, a cached snapshot and a version-checked cache. Vary reuse, intervening edits and validation cost. Include the first read, storage, invalidation and recovery. Start with a workload that never reuses a result.

**Decisive check.** Compare each answer with a fresh independent read. Determine when accumulated savings cover the setup cost and when stale state destroys them. Include an unchanged document and a document that changes on every attempt.

**Visual.** Plot cumulative verified completions and total calls. Replay the first stale answer or the point at which reuse pays for itself.

### 10 The architecture of exploration

**Prediction to challenge.** The environment that reaches a first solution fastest also supports the most meaningful exploration.

Define a small design space with explicit distinctions such as order, grouping and hierarchy. Compare editing one working copy, branching private drafts and saving reusable components. Count the distinct valid candidates the agent actually inspects in one run while retaining enough resources to deliver whichever candidate is selected. All trials within that run share one budget.

**Decisive check.** Deduplicate equivalent outcomes independently. Require a verified path from the final exploration state to every candidate counted. Vary whether cosmetic differences matter and include the cost of saving, comparing and publishing. Diversity is a measurable property here. Creative quality remains open.

**Visual.** A gallery of reachable candidates with a remaining-budget slider. Mark which candidates are inspected, which are still deliverable and which became too expensive to recover.

## What to leave behind

Within each study directory, keep a short `README.md`, an offline `index.html`, the model, an independent verifier, regression tests and a reproducible results snapshot. Follow [10C’s reproduction workflow](../../../experiments/reliability/10c-reliability/evidence/README.md#independent-verification) where it fits. Link the study from the research board and local gallery. The gallery should make it easy to compare assumptions, inspect a surprising case and reproduce it.

Use this record for each study.

~~~md
## Prediction and competing explanation
## What stays fixed and what changes
## Model, costs and excluded work
## Smallest example and independent check
## Results, ties and reversals
## What surprised us
## Limits and possible implications for CAPE
## How to reproduce
~~~

## Review after all ten

Classify each finding against the specific claim tested. One study can produce more than one finding.

| Classification | Evidence required |
| --- | --- |
| Confirmation | A prediction survives the stated challenge within the tested conditions. |
| Refinement | An assumption or boundary changes where the claim holds. |
| Extension | A new dimension explains a difference the existing measures miss. |
| Contradiction | A reproducible counterexample violates the stated prediction under its own assumptions. |
| Inconclusive | The comparison cannot distinguish the competing explanations. |

For each candidate worth carrying forward, bring the smallest reproducible example, the strongest competing explanation, the independent check and a sentence stating where the conclusion stops. Look for a second task that exhibits the same mechanism before generalizing.

**What would we design differently because of this finding?** Use that question to select the most useful visualizations, propose any revisions to CAPE and decide what a future paid agent study should test. Leave the decision to promote findings for a separate review.
