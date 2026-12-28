# E04 · The Cost of Coordination

**Pre-run protocol.** Freeze this document, [numeric bounds](predictions.json), task and policy code, scorer, entry point and separate Python verifier. Announce the SHA-256 of the manifest before generating any E04 schedules or outcomes. Make a single exhaustive pass. Retain misses, identify post-run calculations and disclose any amendment. No sampling, model calls or production services.

## What has to be coordinated?

Extend [S02 · The Cleanup Order](../../../reliability/s02-cleanup-order/evidence/README.md) and [S04 · Who May Write?](../../../verification/s04-who-may-write/evidence/README.md). Four writers, numbered 1 to 4, claim settings in that order. Initially all four claims are live in account A. The most recently installed live owner wins each setting. A slot with no claims shows 0. Give every policy the same state, retirement requests, duplicate deliveries, account changes and commit order. Change which writers share a slot and when a decision is made.

| Layout | Writers per setting |
| --- | --- |
| private | 1 / 2 / 3 / 4 |
| pairs | 1,2 / 3,4 |
| shared | 1,2,3,4 |

IDs 1–4 encode A’s writers. IDs 5–8 encode the corresponding writers in account B. Event 9 atomically replaces A with B, installing all four live claims with freshly initialized versions. B’s visible values have the offset 4, with blank still 0. An old-account command must never affect B. Each command retires one claim. Only an active, current-account claim can be retired. A second attempt must be refused, including if it would make no visible change. Retiring a hidden claim must update membership without publication. Retiring a leader must publish the highest remaining owner in its slot, or 0. An unrelated setting must remain unchanged. No inference from future events is permitted.

## Matched schedules

Traverse layouts in table order and every permutation of 1234 in lexicographic order. Per permutation use the following rows in order, with each position $j$ ascending and zero-based. The gap $g$ is the index in the final sequence of the one command whose plan is prepared immediately **before** event $g-1$ commits. Its execution still occurs at $g$. Other commands are planned at commit. No gap means $g=-1$. There is at most one intervening event and no interruption during repair.

| Mode | Position | Committed events | Gap |
| --- | --- | --- | --- |
| plain | −1 | Original order | None |
| repeat | 0–3 | Insert an identical retirement immediately after position $j$ | None |
| echo | 0–3 | Same as repeat | $j+1$ |
| peer | 1–3 | Same as plain | $j$ |
| swap | 0–3 | Insert switch 9 before position $j$, then append 8 and 6 after the original sequence | None |
| race | 0–3 | Same as swap | $j+1$ |

This grid has 20 schedules per order. Rows sharing an order or a committed sequence are deliberately paired. Their frequency is a design choice. No production failure rate is inferred.

## Complete architectures

- **Local checks** use four independently replaceable writer policies. Each checks the account, checks live membership if the account passed, then retires the writer and updates the visible owner if needed. The decision and write happen together at commit against authoritative state.
- **Guarded commit** uses one common policy with the same decision at commit. The state representation and access rights match Local. We isolate the placement of permission checks. No network, cache coherence or lock costs are assumed.
- **Pure transition and executor** make a decision from a read-only slot snapshot. The executor checks a stamp, discards an expired plan, takes a fresh snapshot and recomputes once. It then applies the decision atomically. The stamp includes the current account and either a per-slot version (**scoped**) or a single global version (**broad**). Every accepted retirement increments the relevant version, including a hidden retirement. Check the stamp even for a proposed refusal. **Late** uses the scoped protocol but defers every decision until commit, including at a gap.

All architectures observe one authoritative serialized order of commits. The gap exists in every trial. Only an early planner can have a pending decision across it. Gap-free twins and Late control for the cost of preparing a decision ahead of time. Local and Guard differ in policy ownership, not the location of their state. No architecture gets credit for skipping a required effect.

## Single-site interventions

Keep all other rules intact. Disable one account predicate in each of four Local builds in turn, then in Guard and Scoped. Repeat for the live predicate. The Scoped omission still validates stamps. Without an account check, a stale command is evaluated against the current occupant of its writer position. Without a live check, a repeated retirement is accepted even if it changes no claim. Accepting an absent writer generates no write unless it was judged to be the visible leader at decision time.

Two additional single-site interventions affect the early executor only. **Blind** skips the stamp check. **Visible** replaces the version stamp with account and current visible value in that slot. In all builds the plan records acceptance and, if needed, the replacement owner determined by the decision snapshot. On application an accepted command clears only the named writer from the *current* live set. The executor publishes exactly the planned replacement, including its planned account offset, without recomputing it. A stale plan can therefore resurrect a retired owner or affect the wrong account. No background reconciliation occurs. The next decision derives ownership from the live set.

## Evidence, prices and failures

Every step records receipt (accepted, refused or switched), the exact publication or its absence, all four live flags and every visible slot. Require exact agreement after **every** event. The oracle removes precisely those writers retired at least once in their own account since its installation. A correct ending requires both the live set and all visible slots to match. Report the weaker visible-only ending separately. The three controls use the correct trace, a silent handler that consumes only switches and a forbidden zero write followed by a correct trace.

Measure each quantity separately.

- Account and live predicates evaluated, including on retries. One executor stamp comparison per command where applicable. Count only the first stamp check because repair is uninterrupted.
- Command deliveries, including duplicates. For every pure decision including repair, count the explicit input packet of slot width plus two fields (claim flags, account, version or observed value) and four plan fields (writer, stamp, receipt, publication). Blind keeps the same packet shape with a blank stamp. In-place handlers send no such packets. A stamp is one logical field. These are logical interface fields, not bytes or machine loads.
- Resident records are one account, four claims, one visible record per slot and one counter per version scope. No counter for Visible or Blind. Count pending plan records separately. Pure designs peak at two in echo and peer, one otherwise, including Late which never plans early. Switch is an exogenous reset, with no plan or command charge. Count the switch in state checks.
- Replans, accepted retirements, retirement publications, and separately replaceable locations of the changed predicate (four Local, one Guard, one pure policy). Site count concerns modeled policy instances. It is not the size of a patch.
- Count wrong steps, wrong visible slot-steps, wrong membership bit-steps, incorrect receipts, missing writes, extra writes, wrong values on matched write steps, bad state endings and bad visible endings. A persistent bad value counts once per affected step. A receipt error may leave every slot correct.

No single total price combines these units. Exclude setup, scheduling, modeling, verification, instructions, engineering effort and physical energy. Comparing speculative transfers with in-place commands does not establish a latency advantage. The version scope contrast is matched within the pure design.

## Frozen scorecard

Each bound in [predictions.json](predictions.json) is inclusive. Count a history once when any step differs unless the metric explicitly counts steps or operations. P1–P4 are implementation checks. P5, P6, P12 and P13 are structural predictions. P7–P11 are estimates of fault impact.

| ID | Quantity | Expected |
| --- | --- | ---: |
| P1 | Controls with expected (correct endings, complete histories) of (all,all), (0,0), (all,0) | 3 |
| P2 | Bad histories summed over all five complete variants | 0 |
| P3 | Cases where Local and Guard differ in any meter or trace | 0 |
| P4 | Cases where Guard and Scoped differ in trace for either matching predicate omission | 0 |
| P5 | Broad replans minus Scoped replans over peer cases | 120 |
| P6 | Scoped replans over all cases | 672 |
| P7 | Blind failures in peer | 36–64 |
| P8 | Visible failures in peer | 18–32 |
| P9 | P8 failures ending with correct live and visible state | 6–15 |
| P10 | Shared layout only, summed wrong visible slot-steps over four separate Local account omissions minus the one Guard account omission | −220 to −20 |
| P11 | Guard account omission failures with correct final visible values across layouts | 145–235 |
| P12 | Blind echo failures ending with correct live and visible state | 288 |
| P13 | Guard live omission failures with zero wrong visible cells across all modes | 576 |

**Rationale before execution.** A global stamp should reject unrelated plans. A local stamp still has to invalidate decisions across changes to hidden membership. Comparing the visible owner may catch some stale plans while missing a hidden departure. We expect some of those errors to disappear by the end. Several stale commands can interact after one switch. We expect a common account omission to amplify their effect in the shared setting. P10 counts a sum across four different interventions and compares it to one joint intervention. It is an additivity diagnostic, not an expected user risk. Duplicates should expose unauthorized acceptance even in the absence of an incorrect final display.

## Audit

Independently reconstruct every schedule, oracle response, intermediate state, cost tuple, error vector, control and forecast. Match all integers exactly. Check the browser payload against the saved measurements. Report the complete grid and any missed criteria, separating post-run explanations from the pre-run score. The criteria share data and logical implications. Their count is not a confidence level.
