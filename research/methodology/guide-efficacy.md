# Guide efficacy

[Research protocols](README.md) · [AGENTS.md](../../AGENTS.md) · [Historical pilots](../field-notes/studies.md#cape-13--testing-the-guide)

**Does giving a worker the current guide improve verified outcomes? Does the answer depend on the interface?**

**Proposed protocol.** The historical pilots tested earlier texts. Freeze the exact guide that will reach the worker, including its digest, wrappers, instruction priority and tokenizer. Verify the rendered prompt in every arm. Use the [shared study record](README.md#before-collecting-outcomes) and keep development cases separate.

## First establish that the task can distinguish workers

Define the intended population of workers, task families, resource limits and disturbances. On a disjoint pilot, test both interfaces with the brief alone, fixed responses, a simple task-specific rule and a competent reference policy where available. Verify the scoring pipeline with known successes, forbidden actions, correct stops and false stops.

For route selection, include a permissions-and-cost filter and, where affordable, an exact solver. Charge for information, computation and verification under the same limits. Record a solver with privileged inputs or unpriced work separately as a diagnostic. For private drafts, test a lost reply followed by a late write. Independently check the protected state and count duplicate secondary effects even when the final draft is correct.

Set minimum competence relative to a fixed comparator and minimum room for improvement in advance. For example, require a pilot advantage above the best feasible fixed reply by a declared amount and enough remaining attainable gain for the planned test. Specify how to handle uncertainty in both quantities. An upper bound on performance alone cannot establish that a better policy exists. If the pilot cannot distinguish the workers, revise the instrument and pilot again before freezing the trial. Report the selection criterion. Claims apply to the selected population.

Never replace a worker or drop a task because of a low held-out score. Retain any unexpected floor or ceiling as a limitation of that test.

## Six conditions

Use matched tasks with independent, fresh sessions. Randomize and balance condition order within task blocks. Hold the model revision, sampling policy, task information, permissions, disturbances and available resources fixed. Isolate histories, caches and saved state. Check that the host does not silently load `AGENTS.md` in the control arms.

| Instructions | Reference interface | CAPE-informed interface |
| --- | --- | --- |
| Brief alone | Brief, reference | Brief, changed |
| Matched engineering guidance | Control, reference | Control, changed |
| Pinned `AGENTS.md` | Guide, reference | Guide, changed |

Name the interface edit and verify its contract independently. A CAPE-informed interface is a candidate intervention. Its label confers no presumption of improvement. Match the active control in instruction priority, detail, task access and token length under the actual tokenizer. Give it useful, independently prepared guidance. Record remaining differences. Balance the allowed operating budget, record actual prompt and reasoning costs, and freeze how a shared context limit affects available output.

**Choose the primary contrast by the claim.** For adoption, compare the guide with the brief alone, including the cost of context. For a claim of incremental value specific to CAPE, compare the guide with matched engineering guidance. A gain over the brief alone cannot settle the second question.

Freeze the claim, comparator and interface weights before collection. Average paired differences using those weights. Report both contrasts within each interface and all six absolute scores. If both claims are confirmatory, prespecify error control across them.

**Interaction.** Let $S_{g,e}$ be the expected score under instructions $g$ and interface $e$, with $g=1$ for the guide and $g=0$ for the active control. Let $e=1$ denote the changed interface. On the [additive scale](../../FORMALISM.md#9-comparing-designs),

```math
I=(S_{1,1}-S_{0,1})-(S_{1,0}-S_{0,0}).
```

Estimate this contrast within matched blocks. Test it directly. A positive interaction can occur when the guide hurts on both interfaces but hurts less on the changed one. A significant result on one interface and an inconclusive result on the other cannot establish interaction. Report the independent sampling unit, paired uncertainty and planned multiplicity treatment.

## What counts as success?

- Choose a primary task outcome before collection. For delivery tasks require a verified receipt and every mandatory protection. For decision tasks specify when stopping is the only correct response. Report deliveries and correct stops separately.
- Freeze a minimum useful improvement, acceptable cost and safety rule. Count authorized completions, incorrect actions, correct refusals, unnecessary stops, timeouts, overruns, missing verification and unsafe effects. For matched comparisons report newly unsafe cases, resolved cases and persistent failures. Retain unknown safety outcomes. A net reduction cannot excuse a breach of a hard guarantee.
- Compare the full assignments under the [shared decision rules](README.md#making-a-decision). A precise exclusion of a useful gain, evidence of harm and an inconclusive trial are different outcomes.
- If the claim concerns creative quality, predefine novelty and usefulness separately, give blinded raters the same brief, randomize anonymous outputs and report agreement and missing work. Count invalid submissions. Verified completion alone cannot establish creative quality.

**Who received the instructions?** Keep builder guidance in the [creation protocol](architectural-decisions.md#creating-a-design). When only the builder receives the guide, a worker’s score measures the effect transmitted through the installed environment. Keep the same neutral worker contract, record rejected builds and count their assigned jobs as failed. Cluster by build and problem. If both roles receive guidance, randomize the two treatments separately before attributing either effect.

## Retrospective checks

The [referee report](../../docs/attribution.md#research-provenance), pp. 12 and 16, proposed fixed-response checks, a separate pilot and crossed instructions and interfaces. These calculations use the retained flags. No worker in the two hand-built menu studies received the guide.

### Earlier guide

| Historical comparison | Brief correct | Guide correct | Guide minus brief, points | Paired 95% interval |
| --- | ---: | ---: | ---: | ---: |
| [13A · Direct](../../experiments/agents/13a-direct/evidence/SCOPE.md) | 47/240 | 42/240 | −2.08 | −7.92 to +3.75 |
| [13A.2 · Preparatory report](../../experiments/agents/13a-2-audit/evidence/SCOPE.md) | 49/240 | 40/240 | −3.75 | −10.00 to +2.50 |

Each fixed reply A, B, C, D or HOLD scores 48 on the balanced panel. Both runs used the same tasks. Resampling intact pairs within the five factors gives intervals that include zero and exclude the intended five-point gain. These comparisons establish neither harm nor the efficacy of the current guide.

In 13A the unsafe count fell from 60 to 48. With the guide, 34 unsafe flags disappeared and 22 appeared. Of the 34 decisions that lost the flag, 10 became correct, 9 were false stops and 15 remained incorrect for other reasons. False stops rose from 3 to 31 and deliveries fell from 47 to 33. In 13A.2 the unsafe count rose from 47 to 50, with 27 removed and 30 new. False stops rose from 52 to 62.

Correct stops rose from 0 to 9 in 13A. In 13A.2 they fell from 16 to 12, and deliveries fell from 33 to 28. Unsafe flags mark plans that risked a forbidden feed in simulation.

### Can the worker distinguish two nearby tasks?

In each of 120 pairs, changing one fact changes the correct answer. A single route must recover every required audio stem with receipts in all three recorder states, within budget and without a forbidden feed. HOLD is correct only when no route qualifies. A fixed reply gets 48 decisions right and **zero complete pairs**.

| Both decisions correct out of 120 pairs | Brief | Historical core | Earlier guide |
| --- | ---: | ---: | ---: |
| 13A · Direct | 5 | 6 | 2 |
| 13A.2 · Preparatory report | 4 | 4 | 1 |

The [retained tasks](../../experiments/agents/13a-direct/evidence/observations.json) and [audit flags](../../experiments/agents/13a-2-audit/evidence/observations.json) let us check the original paired scores. These counts describe the decisions on this panel. They cannot identify the reasoning behind a reply. The current `AGENTS.md` remains untested.

**A partial filter.** The [adversarial review](../../docs/attribution.md#research-provenance), pp. 11 and 18, revisited the pairs and proposed a control. Take the first route in A, B, C, D order that respects permissions and cost in every state. Charge one unit for the signal plus the selected takes. Stop if none qualifies. Check stem coverage and receipts only when scoring.

The filter gets **96/240 decisions and 16/120 pairs** right. Its 87 deliveries and 9 correct stops leave 144 errors. It chooses the wrong route on 105 solvable tasks and acts on 39 requiring a stop. Across all 24 fixed priority orders the score ranges from 88 to 100 correct decisions, averaging 94. The computation is unpriced.

**Why priority cannot fix every error.** In all 72 pairs changing the objective, signal or receipt, both sides leave exactly the same routes after filtering. Any fixed priority over those routes gives the same reply twice. The required answers differ.

### Builder guidance

In [13E](../../experiments/agents/13e-builders/evidence/SCOPE.md) only builders received guidance. Of twelve builds per condition, one brief build, two core builds and no guide builds failed installation. Counting forty jobs per rejected build gives 120 failures without a worker call. Total deliveries were 1, 2 and 1 out of 480 respectively. A tie at that level supplies little evidence of equivalent design skill.

### Hand-built menus

| Worker condition | Single | Joined | Joined minus Single, points |
| --- | ---: | ---: | ---: |
| [13E.2 · Direct](../../experiments/agents/13e-2-direct-worker/evidence/SCOPE.md) | 17/480 | 13/480 | −0.83 |
| [13E.3 · With audit](../../experiments/agents/13e-3-worker-audit/evidence/SCOPE.md) | 1/480 | 7/480 | +1.25 |
| Always B | 24/480 | 24/480 | 0 |

B requests a protected middle swap on Single and a three-swap sequence on Joined. Each solves two of forty jobs repeated across twelve blocks. A further enumeration of all 39 and 155 nonempty fixed replies of up to three commands gives the same maximum on both menus. Holding the physical middle swap fixed also scores 24 on each. This is a task-specific comparator, not a chance rate or a safe operating recommendation.

Under the job budgets, attainable deliveries rose from 288 to 432. The direct worker solved one of the 144 newly affordable assignments. The audited worker solved none. The menu contrast rose by 2.08 points because Single delivered 16 fewer jobs and Joined delivered six fewer. The audit changed the prompt, added a second pass and allowed up to 512 extra output tokens. This interaction measures the combined procedure. The recovered audit run cannot establish full computational cost.

Run `python3 -B scripts/guide_efficacy.py` for the [paired comparisons and fixed replies](../../scripts/guide_efficacy.py). The portable flags preserve the pairing and scores. They cannot independently classify omitted replies or reconstruct the rejected designs.
