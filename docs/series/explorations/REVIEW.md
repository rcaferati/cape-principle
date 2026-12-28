# CAPE explorations · What survives the decision?

[Interactive gallery](index.html) · [Ten original briefs and results](README.md) · [Reproduce all ten](check.mjs)

**The most useful question to add to CAPE is “When does the agent have to choose?”** Two tools can reach exactly the same labeled goals at exactly the same prices, yet leave different choices available when the client finally speaks. A similar problem arises when two writers finish. Looking at each writer separately can lead us to choose the procedure that completes fewer pages.

Three places to start in the gallery

1. [03 · Reveal the brief](../../../experiments/future-freedom/x03-commitment/evidence/index.html). Leave the branches locked and add one slot. The advantage of a shared first move disappears.
2. [08 · Both gain separately](../../../experiments/coordination/x08-interference/evidence/index.html). Select that preset, then try the 0.55 tie. Watch how a team can lose even while each participant gains.
3. [10 · One saved copy](../../../experiments/future-freedom/x10-exploration/evidence/index.html). Select that preset, then lower the remaining allowance from six calls to five. Eight promises become five on that tour. A different tour can still guarantee seven.

## What these results establish

Each comparison changes a specified part of an interface or its protocol within a matched task. We also change prices, information timing, workloads and deadlines to look for reversals. The studies use finite synthetic worlds, exhaustive calculations and explicit policies. Counts refer to those worlds. They do not estimate deployment frequencies. The unit of cost varies across studies. Adding their counts or averaging their effect sizes would be misleading.

We classified the original claims in the [research guide](README.md) separately from the predictions written in the individual study folders. Several of those predictions explicitly anticipated a counterexample. A contradiction below applies to the named claim. CAPE itself is a design principle. The causal size of the effect on a real agent remains **inconclusive**. Neither intelligence nor the creative quality of an output was measured.

| Study and evidence | Claim tested | Classification and deciding observation |
| --- | --- | --- |
| [01 · Choice](../../../experiments/expression/x01-choice/evidence/README.md) | An optional command can only help. | **Confirmation** for the informed optimum. **Refinement** for discovery. The shortcut raises coverage from 6 to 7 of 7. With three reads and two calls, mean scan coverage falls from 6 to 4.75. A fourth read restores all seven. |
| [02 · Reversibility](../../../experiments/future-freedom/x02-reversibility/evidence/README.md) | Cheap undo always adds freedom. | **Contradiction** for prepaid history. A single edit and return costs 3 manually or 4 with enrollment. **Refinement** for scope. After a collaborator’s note, scoped restoration still guarantees every request in 14 calls while whole restoration needs 19. |
| [03 · Commitment](../../../experiments/future-freedom/x03-commitment/evidence/README.md) | Equal shortest costs imply equal practical freedom. | **Contradiction** under late disclosure. Known goals both cost 2. One binding move preserves 1 of 2 outcomes while a shared move preserves 2. **Extension** to decisions made before the goal is known. |
| [04 · Predictability](../../../experiments/reliability/x04-predictability/evidence/README.md) | A less predictable operation is always worse. | **Contradiction** for bounded failures. Eight reliable writes plus audit cost 9. Inspection after at most two missing replies costs at most 8, after three it costs 11. A replay key brings the latter bound to 6. |
| [05 · Observation](../../../experiments/information/x05-observation/evidence/README.md) | The cheapest edit also proves correctness most cheaply. | **Contradiction** for a bare acknowledgment. **Extension** to selective preservation. A truthful count resolves all cases when protecting six or zero neighbors. Protecting just one leaves 62 of 128 states undecided. |
| [06 · Composition](../../../experiments/expression/x06-composition/evidence/README.md) | More commands imply greater expressive power. | **Contradiction** for pair flips. Six commands reach 8 states and four singles reach 16. **Confirmation** of monotonic reach when retaining old commands. Prices per call and per flip produce opposite rankings among fully expressive catalogs. |
| [07 · Coverage](../../../experiments/expression/x07-coverage/evidence/README.md) | Equal coverage curves imply interchangeability. | **Contradiction** under uniform weighting. All 2,520 layouts tie, yet 36 reach none of the original four documents at two reads. **Refinement** to all labeled demands, which do determine individual costs. |
| [08 · Interference](../../../experiments/coordination/x08-interference/evidence/README.md) | More individual control improves the team outcome. | **Contradiction** for fixed turn allocations. Locking can increase A’s successful schedules from 280 to 553 while joint success drops from 280 to 172. **Extension** to simultaneous objectives. Even both individual counts can rise while the joint count falls. |
| [09 · Memory](../../../experiments/information/x09-memory/evidence/README.md) | Reusing more prior state always improves capacity. | **Contradiction** under churn. Reuse costs 41 calls when stable and 121 when always stale, versus 72 fresh. **Refinement** under a deadline. Moving three changes takes cached completions from 3 to 6 at call 40 with unchanged final cost. |
| [10 · Exploration](../../../experiments/future-freedom/x10-exploration/evidence/README.md) | The cheapest first solution also supports the most exploration. | **Contradiction** under a shared budget. At 20 calls, components guarantee four covers. Canvas and drafts guarantee three despite a six-call head start. **Extension** to preserving choices after inspection. |

## Five comparisons worth carrying forward

### 1. Match the time of choice to the objective · 03 and 10

The smallest separation needs two goals, two slots and a brief revealed after slot one. A single slot is insufficient for either goal. With the brief already known, both interfaces satisfy both requests. Even a cost comparison for each named target misses the late-brief difference. Making the switch free or allowing a wait restores the tie. Raising the shared price instead favors specialization. Shared preparation leads in only **3 of 192** tested settings, early preparation in 48 and the remaining 141 tie. This count reflects how the grid is constructed.

Study 10 asks the client to choose after a whole tour. With edit price 3, save price 1 and component setup 6, delivering just one cover costs 3, 3 and 9 calls. Delivering any of eight inspected covers costs 47, 43 and 33. The component result depends on cheaper edits. The four-call draft advantage survives at **identical** edit prices. The working canvas is allowed to reconstruct any inspected cover. One saved opposite cover makes every design close to either the working copy or that saved version.

**Independent checks.** The first comparison enumerates legal first-action policies and checks the shortest routes by formula. The second traverses individual commands, verifies identities and audits all final delivery routes. An additional proof in [10](../../../experiments/future-freedom/x10-exploration/evidence/README.md) gives the exact eight-cover saving $\max(0,2e-1-s)$ for the tested prices. At $e=s=3$ the first saving occurs only at eight covers. Ignoring color removes it entirely.

**Design implication.** Expose cheap ways to preserve alternatives when the brief is genuinely unsettled. First check whether waiting or obtaining the missing information earlier would solve the problem. The late-brief calculation assumes costless planning. The cover model counts observable differences and gives no preference to aesthetically better work.

### 2. Check what an addition displaces · 01 and 06

With one menu read and one execution call, putting AB before A trades one reachable brief for another. The count stays at one. The loss comes from the disclosure policy. Where the old plan is still visible, permitted and equally priced, the optimal result cannot fall. Full mandatory review creates a separate loss even if the new command is last. The independent checker reconstructs each visible list and solves the brief by enumerating subsets.

In the switch experiment no search is required. Even an unlimited sequence of pair flips cannot turn on B alone. Adding A supplies a path through A then AB. Across all 16 goals, six pairs plus A beat four singles on mean calls, 1.5 against 2, and lose on mean flips, 2.5 against 2. The verifier uses command subsets and a graph connectivity argument separate from the shortest-path solver. Five of 210 six-command catalogs fail to span the space. Every seven-command catalog works in this particular ten-command universe.

**Design implication.** Retain a cheap path to familiar primitives, including how to find them. Compare a catalog expansion against both a direct-lookup control and a bounded scan. The observed scan loss says nothing by itself about cognitive overload in a real model.

### 3. Test the questions a summary must answer · 05 and 07

Two neighbors suffice. If the receipt says the title is correct and one neighbor changed, an Accent change and a Layout change are indistinguishable. A requirement to preserve both fails in either case. A requirement to preserve only Accent splits the pair. One focused read resolves it. For six neighbors, protecting 0 through 6 leaves **0, 62, 56, 41, 21, 6, 0** unresolved worlds with the receipt alone. The extension to all protected subsets was derived after the three-brief experiment and checked independently.

In the coverage study, moving a single document from page one to page two can hide a loss under every two-group preference if the displaced documents have equal weight. In fact 36 layouts match all such preferences at every budget. Only one matches every single-document test. This is a different group of 36 from the layouts with zero overlap at two reads. The checkers independently partition transcripts in 05 and assign page costs to labeled documents in 07.

**Design implication.** Try to construct two cases with the same summary and opposite answers. Keep a way to request the missing distinction. A summary can be sufficient for one decision and misleading for another. Broader evidence can also be cheaper. When all seven fields fit in one page, a complete read plus write costs two calls against three for the configured receipt.

### 4. Price the scope and timing of reuse · 02 and 09

In 02, restore a letter sequence after a colleague adds a note. One stale snapshot could erase the note. Whole restoration must decline that jump and pay for manual recovery. Limiting the write to letters restores the old 14-call guarantee. Saving more often can also hurt. Without the note, moving from two snapshots to four raises worst-case cost from 14 to 15 at one call per save.

In 09, changing an unrelated entry before every reuse raises whole-document validation from 49 to 97 calls while entry validation stays at 49. These controllers use equal probe prices and the same final guard. The broad stamp is weakly dominated by construction. With read and staging prices of four, a one-call probe, one new key and eight possible reuses, checking an entry beats both fresh reads and guarded reuse only at **three** relevant changes. Move those three changes earlier and only three rows finish by call 40. Move them later and six finish. Fresh reads complete five in either case.

**Independent checks.** Breadth-first recovery paths preserve the note at every step in 02. A separate prefix reconstruction in 09 validates proposals, committed values and budget boundaries. Neither study permits unmodeled cross-field dependencies. Both could change if precise versioning, data storage or a narrower restore had higher prices.

**Design implication.** Record dependencies explicitly and report completions at the deadlines that matter. Measure both the price saved on the next observation and the cost of becoming stale.

### 5. Separate recovery, coordination and success · 04 and 08

At one possible missing reply and a one-unit inspection, batching ties serial at three lines and first wins at four. Under three losses, eight lines and an inspection price of two, only 54 of 210 histories fit a nine-unit budget. The worst case needs eleven. A replay key with a one-unit setup guarantees delivery in six. The exact worst-case break-even between inspection and replay is $h=kp$ for key price $h$, loss limit $k$ and inspection price $p$. The checker independently enumerates prefix multiplicities and replays the charged events. These guarantees use reliable recovery primitives.

With two writers, the corresponding cost is lost turns. A prefix of six alternating turns can produce two publication receipts and only one surviving text edit under whole-document replacement. With disjoint requests, one preparation turn each and a separate rebase, locking wins against conditional publication at turn eight, 284 to 220, then loses by turn ten, 574 to 684. A refresh bundled with rejection raises the turn-eight conditional count to 580. A cheap atomic patch is a strong control for these independent edits. Opposing color requests make joint success impossible for all four procedures.

**A follow-up discovery.** We searched the verified 08 tables for cases where *both* writers gain individually while joint success falls. One occurs at turn seven with disjoint edits, one preparation turn each and a separate rebase. Conditional publication raises both individual counts from 501 to 512, yet **every** schedule in which both succeed conditionally also succeeds under locking. Locking covers another 40. The sets differ even though neither method loses an already published edit. The verifier derives finish turns directly from assigned slots and checks every intervening public state.

| Procedure | Both | A only | B only | Neither | Total retained edits |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lock | 140 | 361 | 361 | 62 | 1,002 |
| Conditional publication | 100 | 412 | 412 | 0 | 1,024 |

Give each retained edit one point and a complete page an additional $\lambda$. Counting the 924 schedules equally, the conditional advantage is $22-40\lambda$. The [interactive bonus](../../../experiments/coordination/x08-interference/evidence/index.html) ties at **0.55**. This valuation is illustrative. A service that requires a complete page might score only the “Both” column. An application that wants any update might prefer the zero in “Neither”. Six assigned turns per writer, with no transfers, are a substantive assumption.

**Design implication.** Check what survives at the shared deadline. Report joint completion, each participant’s result and erasures separately. Protocol failures, missed deadlines and contradictory requests call for different remedies.

## Proposed mathematical refinements

The existing [10B](../../../experiments/expression/10b-freedom/evidence/README.md) asks which goals are affordable. [10C](../../../experiments/reliability/10c-reliability/evidence/README.md) asks which are guaranteed against the allowed disturbances by an observation-consistent strategy for each known goal. These explorations suggest three precise additions.

### Delay the goal disclosure

Fix the interface, budget $b$, observation rules, disturbances and weights $w_g$ summing to one. Let $Y(\pi,g,b)=1$ if policy $\pi$ can safely deliver and establish goal $g$ within budget on **every** allowed disturbance history for that goal. Otherwise let it be zero. A policy sees only its permitted transcript, including the brief once it arrives. Let $\Pi_\tau$ enforce identical choices on identical histories before and after a disclosure at time $\tau$.

$$
F_\tau(b,w)=\max_{\pi\in\Pi_\tau}\sum_g w_g Y(\pi,g,b).
$$

With immediate free disclosure, arbitrary goal-dependent branching and no shared policy-size constraint, this becomes $\sum_g w_g\max_\pi Y(\pi,g,b)$. With later disclosure the maximization stays outside the sum. If earlier information can be ignored at no cost, $F_\text{late}\le F_\text{early}$. Their difference measures the price of late information in covered workload. In 03 the gap is ½ for the binding choice and zero for the shared step at two slots. A guarantee for every goal also requires testing any zero-weight goals separately.

In 10 the candidate set itself is chosen during exploration. For a common tour $p$ with inspected set $S(p)$, cost $c(p)$ and cheapest safe delivery cost $d(p,g)$ from that final state, maximize

$$
\max_p\left\{\lvert S(p)\rvert\ \middle|\ c(p)+\max_{g\in S(p)}d(p,g)\le b\right\}.
$$

The tour must be a single feasible history before the choice. This formulation counts distinct reviewed outcomes, with zero as the fallback when no tour fits. It prevents combining the best results of mutually exclusive runs.

### Preserve the distinctions the objective needs

For an evidence map $E$ and a family of predicates $\mathcal P$, a deterministic decoder exists for each predicate exactly when

$$
E(x)=E(y)\quad\Longrightarrow\quad P(x)=P(y)\quad\text{for all }P\in\mathcal P.
$$

Necessity follows because one reply cannot produce two different verdicts. For sufficiency, assign the common verdict to each observed class. This is a test for information sufficiency under deterministic observations. It does not bound the computation needed to decode the answer.

For coverage, write $R_I(b)$ for the affordable labeled goals. Equal weighted coverage for **every** workload at budget $b$ is equivalent to equal $R_I(b)$. A workload concentrated on one differing label proves necessity. Summing identical indicators proves sufficiency. With only a fixed family of workloads, equality says less. Even equal labeled sets at every budget leave the timing problem in 03 open.

### Retain simultaneous outcomes

On a common set of schedules let $S_A,S_B$ record where each writer succeeds. The joint count is $\lvert S_A\cap S_B\rvert$. The separate counts only bound it between $\max(0,|S_A|+|S_B|-N)$ and $\min(|S_A|,|S_B|)$ for $N$ schedules. In the turn-seven example conditional publication hits the lower bound. An increase in both counts can coincide with less overlap. If the **sets themselves** each expand by inclusion, joint success cannot shrink. Study 07 exposes the same information loss in a single-agent setting.

## Candidate principles for review

1. **Preserve choices until the information needed to choose arrives.** Price the common work and the most expensive promised continuation.
2. **Preserve the distinctions that can change the decision.** Specify which questions a summary must answer. Test it against conflicting cases with the same visible evidence.
3. **Measure what can succeed together.** Count shared outcomes when several obligations must hold at once. Keep the identity of the failures.
4. **Charge for the route back to certainty.** Include discovery, enrollment, waiting, revalidation and repair when those operations are required. Keep their units separate unless a conversion has been justified.

The first three add tests that a per-target coverage curve can miss. The fourth sharpens the existing accounting principle. All four remain proposals. The primary CAPE documents are unchanged.

## What to investigate next

| Priority | Next test | Result that would weaken the proposed explanation |
| --- | --- | --- |
| 1 | Give 03 and 10 a second task domain, such as preparing two possible data exports with the same fixed-goal costs. Vary disclosure time while holding the saved-state prices fixed. | A cheaper legal common prefix removes the claimed separation. |
| 2 | Repeat 08 with transferable idle slots, complementary and conflicting requirements, and a separately priced field patch. | The joint reversal vanishes as soon as idle turns can be reassigned, confining the finding to the original scheduler. |
| 3 | Make precise checks in 02, 05 and 09 more expensive. Add one hidden dependency between fields and permit adaptive evidence requests. | Broad checks regain the lead or a narrow check becomes unsound. |
| 4 | Extend 01 with novelty-ranked retrieval and 06 with a charge for discovery and temporary changes to unrelated switches. | The scan loss disappears with deduplication, or the benefit of composable commands disappears when intermediate changes matter. |

For a later, separately approved **10D**, choose one task and freeze its objectives, oracle and budget before trying any model. Cross disclosure timing with interface architecture. Keep a known-brief control and match the shortest known-goal prices. Rotate labels and menu order. Record the first irreversible action, charged observations, verified outcome, side effects and the gap to the independently computed bound. Use held-out tasks and paired uncertainty intervals. A real agent might ignore a theoretically valuable option or discover a strategy the simulator omitted. Either outcome matters. This collection includes no model trials.
