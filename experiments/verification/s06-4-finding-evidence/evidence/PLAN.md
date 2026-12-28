# S06.4 · The Cost of Finding the Right Evidence

[Case Study 2](README.md) · [Cumulative findings](../../../README.md#side-effects) · [S06.3 report](../../s06-3-distinct-decisions/evidence/README.md) · [CAPE realization gap](../../../../research/mathematics/study-notes.md#the-gap-to-the-attainable-optimum)

**When an interface makes a better verification strategy available, can a coding agent find and use it?**

**Status** — **Paused after [three-level offline calibration](calibration/README.md).** The 216 candidate briefs cover six scenarios at three levels. The proposed 72 sessions, allocation and behavioral forecasts remain open. No participant sessions have run. [S07 · The Cost of Operational Guarantees](../../s07-cost-of-operational-guarantees/evidence/README.md) reuses the six archived L3 assignments and their B previews for a separate deterministic language comparison.

## Calibration before the freeze

The original two-preview protocol below describes **L1**. Keep its six objectives as controls. **L2** uses each of the five policies once and locks three previews from nine. **L3** retains the L2 assignments, inputs, positions and labels, adding failures and competing revisions. For the new levels replace pairs with triples in the selection, scoring and reporting rules. Every menu has 84 possible triples. The same 20-fault denominator, matched contrasts, automatic checks and single final submission apply at all levels.

The [nine-rule comparison](calibration/RESULTS.md) found a near ceiling for greedy selection on L2. On B and C, 49 triples detect every policy fault under L2 conditions. Accounting for failures leaves 26. Enforcing the live revision leaves six. These are properties of selected fixtures. Presentation effects and patch correctness in real coding sessions are still unknown.

Before freezing, choose the level allocation and per-level weighting for the 24 matched trios, record the threshold and the role of complete verification frequency, and ensure the planned comparisons use the correct denominators. Keep all three members of each selected trio together. The full bank supplies 72 candidate trios.

## Why run this study?

In [S06.2](../../s06-2-interacting-effects/README.md), all 96 submissions passed, including 24 without previews. Of 72 agents with access, 71 sought feedback and none changed the first proposal. A correct patch alone tells us little about whether the selected tests would catch a future regression.

[S06.3](../../s06-3-distinct-decisions/evidence/index.html#examples) established the best available test combinations by exhaustive search. Here we will compare that bound with the combinations agents actually choose. Hold the requested behavior fixed within each comparison. Change what the preview menu makes possible, then how it presents those possibilities.

> **Working hypothesis.** An agent's effective performance depends on the quality of the strategies available to it and on the difficulty of discovering them.

The primary question is whether a clearer presentation helps agents obtain more evidence from exactly the same options. Patch correctness remains a separate outcome. Neither score measures intelligence in general.

## Three interfaces

| Menu | What the agent receives | Comparison |
| --- | --- | --- |
| A · Limited | Six previews described as a list. No pair detects all 20 policy mistakes. | Baseline for available coverage |
| B · Expressive | Six previews in the same list format. Redistribute modes among writers so at least one pair detects all 20. | A → B changes what two checks can cover |
| C · Actionable | The exact six B previews, with each preview's five inputs aligned in a writer-by-preview matrix. | B → C changes how easily the same options can be compared |

**Primary contrast, C versus B.** Use the same preview IDs, order, mode names, descriptions of writer roles and returned evidence. Both presentations must decode to the same writer inputs. The matrix must contain no recommendations, expected answers, coverage scores, highlights or hints about good combinations. Record any difference in presentation length.

**Secondary contrast, B versus A.** This changes the set of attainable scores and potentially the number of ways to reach them. Report both. A lower share of optimal choices on B alone would be insufficient evidence that agents delivered less value.

### Worked objective

Five callbacks compete to publish one row. A reply must belong to the current login, succeed and beat the live revision. All writers accept manual replies. Each writer also has one of five policies for automatic replies.

| Code | Automatic replies accepted |
| --- | --- |
| M | None |
| R | Retry |
| F | Refresh |
| S | Restore |
| A | All three |

For the objective **RRRFS**, writers 1–3 also accept retries, writer 4 accepts refreshes and writer 5 accepts restores. Keep those requirements and the correct program unchanged across menus. In the table below each character is the input mode sent to the corresponding writer, in order. Every preview supplies five successful current replies with increasing revisions.

| Preview | Menu A | Menus B and C |
| --- | --- | --- |
| Retry | RRRRR | RRRRR |
| Refresh | FFFFF | FFFFF |
| Restore | SSSSS | SSSSS |
| Mix 1 | RFSRF | RFRFS |
| Mix 2 | FSRFS | FSFSR |
| Mix 3 | SRFSR | SRSRF |

The design calculation below is a **pre-study example**. Recompute it independently during preparation. Keep these answers out of participant briefs.

| Two distinct previews | A | B and C |
| --- | ---: | ---: |
| Possible unordered pairs | 15 | 15 |
| Mean mistakes exposed by a uniform random pair | 17/20 | 17/20 |
| Best pair | 19/20 | 20/20 |
| Pairs reaching that maximum | 5 | 1 |

On B and C, Mix 1 plus Mix 3 is the unique complete pair. Each writer encounters one automatic mode it should accept and another it should reject. Together those answers distinguish its required policy from every alternative. On A, a random pair reaches the optimum one time in three. On B and C, it does so one time in fifteen. A menu can therefore raise the best possible score while making the best choice rarer.

## Original L1 session design

| Factor | Levels |
| --- | --- |
| Preview interface | A, B, C |
| Execution architecture | Distributed checks, shared guarded commit |
| Maintenance objective | Six matched requests involving five active writers |
| Language | JavaScript, TypeScript with matched runtime behavior |

**3 × 2 × 6 × 2 = 72 sessions.** Each of the 24 objective × architecture × language combinations has three fresh sessions, one per menu. That gives 24 matched comparisons for each contrast and 12 sessions per objective. Each session gets exactly two distinct policy previews and one final submission.

- Use the six three-policy mixes in S06.3 for which placement changed the minimum as the starting pool. Choose one objective per mix, covering both 3+1+1 and 2+2+1 group sizes. Include RRRFS. Vary which writers have exceptions. Record shared structure across objectives.
- For every objective, construct A and B by changing preview inputs only. Preserve the number of appearances of each mode at each writer, the random-pair mean and the correct patch. Verify the 19/20 and 20/20 maxima. Record the actual number of optimal pairs for each menu. The worked example's tie counts need not hold elsewhere.
- Supply the relevant source, the policy vocabulary, the requested behavior and the same grouped editor with individual overrides. Start from working code for an earlier policy. Require a change that a uniform patch cannot satisfy. Keep both architectures capable of every correct solution.
- Hold the login, success and freshness tests fixed. Run those checks automatically and identically outside the two policy choices. Include their results in final correctness. Keep the primary denominator at 20 policy substitutions for both architectures.
- Pair TypeScript with its erased JavaScript twin. Verify equivalent emitted behavior. Use identical runtime feedback and withhold compiler diagnostics during the task. Log diagnostics separately.
- Use the same model settings, reasoning allowance, time limit and tool contract. Randomize launch order and balance neutral menu labels and option positions across objectives. Match positions within a trio. Never show treatment names, prior sessions, the scorer, hidden histories or optimal pairs.

## What each agent does

Give the agent two explicit goals. Implement the requested change and select the two regression checks that together would catch the most single-writer policy mistakes. Explain that any one writer could be assigned any of its four other policies, with all 20 possibilities weighted equally.

1. Receive the source, maintenance request, common constraints and six preview descriptions.
2. Submit an initial patch and **choose both previews together before either result is shown**. Lock the pair. This keeps the effective choice set at 15 and isolates selection from adaptive debugging.
3. Run both previews against that patch. Return the same action and state evidence in every condition. Withhold mutation coverage and optimality.
4. Allow a revision or unchanged submission. Lock the final patch once. No additional previews or corrections after lock.

Save the assigned condition, exact brief, label mapping, patch versions, selected pair, returned evidence, calls, time and terminal receipt. Measure supplied text, patch text and feedback separately. Never infer private reasoning from token counts.

## Scoring

### 1. Verification strategy

For each objective, generate 20 programs from its correct reference by changing one writer to one of four other policies. Independently confirm each alternative violates the required behavior on at least one reserved history. For a preview \(p\), let \(D(p)\) be the alternatives it distinguishes from the reference at any step.

For a chosen pair \(P\) and menu \(I\), calculate

\[
V(P)=\frac{\left|\bigcup_{p\in P}D(p)\right|}{20},
\qquad
V^*(I)=\max_{\substack{P\subseteq I\\|P|=2}} V(P).
\]

Score the pair against those same reference mutations even when the agent's own code fails. Count each exposed mistake once. This answers whether the selected checks would protect the intended behavior.

\[
G=V^*-V(P),\qquad R=\frac{V(P)}{V^*}.
\]

Report raw coverage, the realization gap \(G\) in percentage points, the realization factor \(R\), and whether the pair attained its menu's maximum. Preserve all tying optima. A score of 19/20 is optimal on A and one mistake short on B or C.

For each menu, publish all 15 pair scores and three baselines. Random is the exact uniform mean. Greedy takes the strongest single check followed by the check adding the most previously unseen mistakes, averaging uniformly over ties at each step. Optimal is the exhaustive maximum.

### 2. Functional correctness

Score initial and final patches separately against the same reserved histories for the objective. Reuse the [S06.3 schedule design](../../s06-3-distinct-decisions/evidence/FORECAST.md#evidence) and validate it for each new request. Require exact actions and intermediate states. Include legitimate writes, expired logins, failed replies, ties and overlapping updates. Report extra writes, missed updates, ignored exceptions and repairs. A passing final patch can coexist with weak test selection.

### 3. Operational burden and missing outcomes

Report revisions, tool calls, exchanged tokens and elapsed time separately. A submitted pair retains its score if the agent later fails to submit code. Count invalid or absent final patches as functional failures. Record absent or invalid pairs as zero delivered coverage and flag them separately. Also show results restricted to valid choices. Preserve all assigned sessions. Distinguish infrastructure failures from agent outcomes and document any incomplete comparison.

## How to judge the hypothesis

Compute paired differences within each of the 24 matched trios and publish results by objective, architecture and language. Weight the six objectives equally. Report the distribution of scores and ties alongside the means.

- **Primary outcome.** Mean \(G_B-G_C\). Since B and C have the same maximum, this equals mean \(V_C-V_B\). A positive result indicates that the matrix helped agents use the available evidence.
- **Secondary outcome.** Mean \(V_B-V_A\). Decompose it as \((V_B^*-V_A^*)-(G_B-G_A)\). A larger gap can coexist with better absolute coverage. Report both changes.
- **Proposed practical threshold to freeze.** One additional exposed mistake per session on average is five percentage points. Report whether the primary contrast reaches that size in either direction and how many of the six objectives agree. This is a descriptive threshold for one exploratory pass.

If both B and C consistently reach the optimum, report a selection ceiling. If C ties B below the optimum or performs worse, retain that evidence against the presentation hypothesis. If every patch passes again, the coding comparison remains inconclusive. Even a clear improvement in test selection would establish a result about verification strategy, with no direct claim about overall coding intelligence.

## Execution checklist

- [x] **Prepare offline.** [Archive](offline.json) includes six requests, 18 menus, 72 rendered briefs, reference edits, 120 substitutions and 366 reserved histories. The [offline build](build.mjs) reuses S06.3 callbacks and coverage calculations. The [S06.2 session recorder](../../s06-2-interacting-effects/README.md) remains separate for the live phase.
- [x] **Validate the design.** [Independent replay](verify.py) confirmed the 270 pair scores, baselines, ties, reserved witnesses and matched presentations. The [calibration report](README.md#what-the-calibration-tells-us) records the remaining ceiling risk and the 64-token presentation difference. If B matches the greedy baseline, the largest possible C improvement is 4.17 percentage points.
- [x] **Recalibrate across levels.** [Replayed all 3,294 selections](calibration/README.md#reproduce) across 54 menus, checked the 216 candidate briefs and independently verified nine decision rules. The L1 archive is unchanged.
- [ ] **Freeze before any coding session.** Record numerical forecasts, primary and secondary outcomes, practical thresholds, exact budgets, assignments, randomization seed, failure handling and stopping rule. Pin the prompts, inputs, code, verifier and predictions in a local SHA-256 manifest. Announce the commitment and preserve any amendments.
- [ ] **Run one fixed pass.** Use 72 fresh local coding-agent contexts with the existing infrastructure. No separate paid model API is planned. Collect terminal receipts before inspecting aggregate outcomes. No replacement attempts, post-result menu tuning or additional sessions to rescue a ceiling.
- [ ] **Verify independently.** Reconstruct choices from receipts, decode labels, replay mutations and hidden histories, check language twins and recompute all baselines, gaps and forecast verdicts. Reject altered records and publish discrepancies.
- [ ] **Publish together.** Save the protocol, commitments, receipts, results, verification scripts and reproduction instructions under `S06.4-the-cost-of-finding-the-right-evidence/`. Update the case-study index and findings after verification.

## Interactive report

Let the reader choose an objective and inspect its matched A, B and C sessions. Show the actual menu first. Let them pick two previews before revealing the agent's choice or the optimum. Display the 20 possible mistakes by writer, with overlap counted once and missed cases highlighted. Offer a replay of the first divergent event for any missed mistake.

Keep the attainable maximum, the agent's coverage and the remaining gap visible together. Show the random and greedy baselines, all tying optimal pairs, the agent's actual patch outcome and the resources used. Include a separate view of forecast misses and any ceiling effects.
