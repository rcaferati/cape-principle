# E04 · The Cost of Coordination

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/e04-cost-of-coordination` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html) · [Resource comparison](index.html#work) · [Faults](index.html#faults) · [Frozen protocol](FORECAST.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 3](../README.md)

**A screen can stay unchanged while the right next action changes.** Four panels share one setting. Panel 4 is visible. Its pending cleanup would restore panel 3. Then 3 closes before that cleanup runs. The display still shows 4. Should the executor trust the old decision?

We replayed 1,440 matched schedules under five complete policies and fourteen variants with one altered check each. Every complete policy passed every step. Across the 216 schedules interrupted by a different writer, checking a version for just the target setting reduced replans from **216 to 96**, while checking only the visible owner and account allowed **30 incorrect histories**. The first optimization required additional version records where slots were separate.

> Check the state a decision depends on, including facts the screen cannot show.

This is a design implication of the model. We counted operations and state. We did not measure joules, elapsed time or an agent’s reasoning effort.

## Replay the hidden departure

The [opening example](index.html#replay) begins at step 3. A denotes the original account. All four panels opened in ascending order. The highest live writer wins the setting. The letters and numbers below identify owners.

| Event | Live claims after commit | Required display | Slot version | Visible value only |
| --- | --- | --- | --- | --- |
| Start | A1, A2, A3, A4 | A4 | A4 | A4 |
| Close A1 | A2, A3, A4 | A4 | A4 | A4 |
| Close A3 | A2, A4 | A4 | A4 | A4 |
| Close A4 | A2 | A2 | A2 | **A3** |
| Close A2 | None | Empty | Empty | Empty |

The executor prepared A4’s cleanup **before** A3 closed. The version changed when A3 left. The version check therefore discarded the old plan and recomputed the next owner as A2. Checking the screen alone revived A3 for one step. Select **Inspect the ending** and both panels are empty. Select **Remove interruption** and the same four committed commands succeed without a stale plan.

The other examples isolate different failures.

1. **The duplicate.** Two retirements of A1 are prepared while A1 is live. The first closes it without changing the display. The second must be refused. A screen check accepts it again.
2. **The old account.** A stale command for A1 arrives after account B takes over. Omitting the account check removes B1. Every display still matches, including the ending. The true remaining owners are B1 and B3. The faulty registry has only B3.
3. **The extra check.** In the paired layout, A3’s plan spans A1’s departure. They use different settings. A global version orders another calculation. The per-setting version safely keeps the first plan.

## Matched design

The [protocol](FORECAST.md) combines [S02’s overlapping lifetimes](../../../reliability/s02-cleanup-order/evidence/README.md) and [S04’s account check](../../../verification/s04-who-may-write/evidence/README.md). Use four private settings, two adjacent pairs or one shared setting. Within each layout enumerate all 24 retirement orders. Each order has 20 schedules. All policies see the same commands in the same commit order.

| Pattern | Schedules | Timing comparison |
| --- | ---: | --- |
| Ordinary | 72 | No duplicate, switch or interruption |
| Duplicate | 288 | A second copy arrives after its first commit |
| Early duplicate | 288 | The same copy is planned before the first commit |
| Another departure | 216 | One other writer closes between planning and execution |
| Account switch | 288 | B takes over before an old command is planned |
| Early switch | 288 | The same switch happens after the old command was planned |

B gets four new claims. The remaining old deliveries must be refused. Legitimate B4 and B2 retirements follow. Every event must have the correct receipt, publication or absence of publication, live set and values in all settings. A hidden membership change is required even if the visible value stays fixed.

A **complete history** passes every check after every event. A **correct state ending** requires the final live claims and visible slots. A **correct-looking ending** checks only the visible slots. One wrong slot-step is an incorrect setting inspected after one event. A single error can persist for multiple steps. A wrong receipt can leave all settings correct.

## What correct coordination costs

**Local** has four independently replaceable writer policies. **Guard** checks the same rules in one commit function. Both read the authoritative state at commit. The remaining policies split a pure decision from the executor. **Slot** validates account and the version of the target setting. **Global** validates account and a version shared by all settings. **Late** delays the pure decision until commit. A failed version check causes one uninterrupted replan.

Totals below count the same 1,440 schedules per policy. Every policy received 7,488 commands, accepted 5,472 retirements and made 4,132 retirement publications. Account installation is a common external reset and is checked but excluded from the command meter.

| Resource | Local | Guard | Slot | Global | Late |
| --- | ---: | ---: | ---: | ---: | ---: |
| Replaceable policy sites | 4 | 1 | 1 | 1 | 1 |
| Account predicates | 7,488 | 7,488 | 8,160 | 8,280 | 7,488 |
| Live predicates | 6,048 | 6,048 | 6,720 | 6,840 | 6,048 |
| Executor stamp checks | 0 | 0 | 7,488 | 7,488 | 7,488 |
| Explicit snapshot fields | 0 | 0 | 35,472 | 35,880 | 32,448 |
| Explicit plan fields | 0 | 0 | 32,640 | 33,120 | 29,952 |
| Replans | 0 | 0 | 672 | 792 | 0 |
| Peak resident records | 9 | 9 | 13 | 10 | 13 |
| Peak pending plans | 0 | 0 | 2 | 2 | 1 |

The shared guard reduces four rule sites to one while performing exactly the same number of account and membership checks. The comparison measures independently changeable policy instances. It says nothing about human editing time. The direct handlers pass no explicit snapshot or effect packets. They still access memory.

### Narrowing the version check

| Layout, 72 peer schedules each | Global replans | Slot replans | Unchecked failures | Visible check failures | Additional slot counters over Global |
| --- | ---: | ---: | ---: | ---: | ---: |
| Private | 72 | 0 | 0 | 0 | 3 |
| Pairs | 72 | 24 | 24 | 12 | 1 |
| Shared | 72 | 72 | 36 | 18 | 0 |
| **All** | **216** | **96** | **60** | **30** | — |

The per-setting version avoids **55.56%** of global replans for peer interruptions and **15.15%** across the complete grid. The other 576 replans come from 288 early duplicates and 288 interrupted account changes that invalidate both scopes. The 120 avoided retries save 120 account checks, 120 membership checks, 408 snapshot fields and 480 plan fields. All stamp checks remain.

A narrower rule is still conservative. In 36 peer cases the slot version recomputed a plan whose unchecked execution would have produced the right trace. That retrospective comparison gives no safe way to skip just those checks in advance.

For a peer interruption the unguarded plan fails precisely when the two retirements involve the highest two remaining owners of the same setting. If the leader leaves first, a visible-value check detects the change. When the hidden runner-up leaves first, the display stays fixed. That second order accounts for 30 failures. Six recover by the end.

## What one missing check can damage

[Select a fault row](index.html#faults) to replay a counterexample. Each local omission disables one predicate at one writer. A shared omission removes that predicate from the single common site. In the account and live comparisons, Guard and Slot match even with those omissions. A correct executor cannot make an incomplete permission decision correct.

| Test set | One local fault | One shared fault |
| --- | ---: | ---: |
| Account check removed, 576 switch histories | 360 failures at each individual site | 576 failures |
| Live check removed, 576 duplicate histories | 144 failures at each individual site | 576 failures |

All 576 shared live-check failures accepted a duplicate and **none** produced a wrong visible value. Of 792 interrupted schedules, an unchecked executor failed 636. A visible-value-and-account check reduced failures to 100, including 70 false duplicate acceptances and 30 peer failures. It caught every interrupted account switch. Never accepting an update also fails the contract.

### P10 · The damage added exactly

We expected one shared account omission to cause more incorrect setting observations than four separate local omissions summed together in the shared layout. Both gave **480**. This equality holds at every setting after every event. It did not arise from errors cancelling across schedules.

After a switch, the faulty registry is a subset of the legitimate one. At any given step, a setting is incorrect exactly when its rightful visible owner has already been removed by a stale command. Only the local omission at that owner's position can cause that particular discrepancy in isolation. This proves additivity of the **indicator of a wrong slot** in this model. It relies on the fixed priority rule, removals and absence of additional grants after the switch.

| Layout | Wrong slot-steps summed over Local 1–4 | One shared omission |
| --- | ---: | ---: |
| Private | 1,560 | 1,560 |
| Pairs | 960 | 960 |
| Shared | 480 | 480 |

The wrong *values* can differ. In 280 of the 480 damaged shared-setting observations, the common omission produced a different wrong value from the responsible local omission. For example, install B and erroneously process all four old commands in ascending order. The reference still shows B4. A missing check only at writer 4 shows B3. Removing the guard’s account check leaves no owner.

Nor are failed *histories* additive. The same history can be damaged by multiple independent omissions. The four sets of 360 affected histories overlap. Their union has 576 histories. These interventions do not specify the probability of a production defect.

### P11 · Forty endings still had the wrong claims

We predicted 145–235 correct-looking final displays among the shared account-check failures. The observed count was **136 of 576**. Only 96 ended with the complete state restored. Of the other 40, **20 never showed a single wrong value**. This is why the live registry and receipts are verified separately.

After the legitimate B4 and B2 departures, the right survivors are B1 and B3. In private and paired layouts a correct screen requires both to survive. That yields 32 correct-looking endings per layout. In a shared slot only B3 must survive to remain visible. That yields 72, including the 40 hidden membership failures.

The explanations above are post-run deductions. Both original misses remain in the score.

## Frozen scorecard

| ID | Measure | Frozen | Actual | Result |
| --- | --- | ---: | ---: | --- |
| P1 | Controls matched | 3 | 3 | Held |
| P2 | Failures of five complete policies | 0 | 0 | Held |
| P3 | Local and Guard disagreements | 0 | 0 | Held |
| P4 | Matching omission disagreements | 0 | 0 | Held |
| P5 | Peer replans avoided | 120 | 120 | Held |
| P6 | All Slot replans | 672 | 672 | Held |
| P7 | Unchecked peer failures | 36–64 | 60 | Held |
| P8 | Visible check peer failures | 18–32 | 30 | Held |
| P9 | P8 failures recovering full final state | 6–15 | 6 | Held |
| P10 | Shared layout, Local damage sum less Guard damage | −220 to −20 | 0 | **Miss** |
| P11 | Shared account fault, correct-looking endings | 145–235 | 136 | **Miss** |
| P12 | Unchecked early duplicate failures recovering final state | 288 | 288 | Held |
| P13 | Shared live fault failures with no visible damage | 576 | 576 | Held |

The four controls and four structural predictions held, as did three of five numerical estimates. The tests share mathematical dependencies. The score is descriptive.

## What the result can establish

All policies use one authoritative state, fixed serial commit orders, at most one intervening event and an uninterrupted repair. Distributed policy placement here does not model separate replicas, a network or contention between machines. More overlapping commands and a second interruption during repair are outside this contract. A late decision avoids speculative work here because waiting carries no measured cost. An explicit field can represent different numbers of bytes. One counter is a logical record regardless of size. We have no hardware energy measurements or evidence about human or model effort.

The link to [E03](../../../future-freedom/e03-cost-of-forgetting/evidence/README.md) is concrete. In E03 the availability of a future answer depended on how the earlier facts were retained. Here it depends on whether an intervening event makes an earlier answer stale and whether the executor can tell. [E05](../../../energy/e05-physical-machine/README.md) asks how a change in counted work translates to measured energy.

## Verification and reproduction

The six inputs in the [manifest](freeze.sha256) were frozen locally at 2026-12-21 23:11:48 UTC. The digest was announced before the first trial and pinned in [lock.mjs](lock.mjs). This is a local record without an external timestamp authority.

- Manifest SHA-256 — `fbee2d1ceff4e14620eca03a3522c7a00086a1e2f1c7ca0c016bc6cdca1a418c`
- Results SHA-256 — `373465fb8aa132fbdd14a5cada43e9cf20db248c0aacc78641f625a575bb8370`

The [JavaScript runner](protocol.mjs) mutates membership flags and version counters and explicitly holds a pending plan. The [independent Python verifier](verify.py) derives authority from eligible prefixes, reconstructs versions from immutable acceptance histories and selects the exact earlier decision snapshot. It imports no runner or scoring code. It reproduces every schedule, state, receipt, cost, error and verdict for 19 variants across 1,440 schedules, totaling 27,360 runs and 153,216 steps. The silent control passed no history. An unauthorized zero write before a correct trace passed all 1,440 ending checks and failed every complete trace.

The [corruption tests](audit.test.mjs) check 15 altered copies including a protected setting, an intermediate receipt, recomputation counts, storage, transfers and a false forecast verdict. The [post-run tests](experiment.test.mjs) and [replay tests](readings.test.mjs) verify the deductions and the browser’s interpretation of every step.

Each saved case is `[layout,order,mode,j,sequence,g,expected,runs]`. Positions are zero-based in the file. A gap of −1 means no pending command crosses another event. Each run is `[trace,meters,errors]` in the order of `variants`. The trace separates steps with `|`. Each snapshot starts with receipt `y`, `n` or `s`, then publication (digit, `-` for none or `*` for a switch), one hexadecimal live-mask digit and visible slot digits. A zero is blank. The [protocol](FORECAST.md) specifies the charges and [reader](readings.js) names the meter and error columns.

Open [index.html](index.html) directly. For the optional [browser test](check-page.mjs), [set both `PLAYWRIGHT_ENTRY` and `CHROME_PATH`](../../../../CONTRIBUTING.md#optional-study-toolchains) and run `python3 -B scripts/extended.py E04 --browser` from the repository root. It covers all 1,440 schedule selections, 336 resource views, 55 counterexample links, 11 screen widths and an exact JSON download with networking disabled.
