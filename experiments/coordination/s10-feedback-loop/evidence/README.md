# S10 · The Feedback Loop

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/s10-feedback-loop` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html#replay) · [Compare queues](index.html#comparison) · [Frozen protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**One notification was enough to generate endless work while the displayed value stayed correct.** A copied a saved filter to the screen. B treated the refresh as an edit, saved it again and triggered A. Neither listener made a duplicate save alone. Together, with one copy per emission and one delivery per tick, they made four duplicate saves in eight ticks. The full state at tick two matched tick zero with work waiting.

[Start at the second tick](index.html?line=4&t=2#replay). Toggle either listener to break the cycle. Use **Missed save** to see why a quiet queue by itself cannot establish correctness.

## What happened after the input?

There is one synthetic filter. Revision 1, value 7, is already saved. A trial starts with one storage notification for that revision, or one user edit committing revision 2 with the same or a different value. Nothing else arrives. The latter two inputs require exactly one new save. Every extra save of the same revision is forbidden. The listener mask never changes the obligation.

Each row below counts the same 240 histories observed at a different time. The five views are related. The time unit is a logical tick.

| Through tick | Settled | Proven recurrent | Proven unbounded queue | Unresolved by the prefix test |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 152 | 0 | 6 | 82 |
| 8 | 216 | 6 | 6 | 12 |
| 16 | 219 | 6 | 6 | 9 |
| 32 | 225 | 6 | 6 | 3 |
| 64 | 228 | 6 | 6 | 0 |

### How can a finite program prove endless work?

**One copy gives a cycle.** In the [echo run](index.html?line=4&t=8#replay) the state at ticks 0 and 2 is identical. Screen and storage are both revision 1. The queue contains one storage notification. There is no cooldown or credit limit. Listener rules, payload and service interval stay fixed. Every future step is determined by these fields, so the two-tick sequence repeats. With [service every third tick](index.html?line=44&t=6#replay) the period is six. Ignoring the scheduler phase could mistake an idle tick for a complete cycle.

**Two copies give growth.** In the [unconditional double-emission run](index.html?line=24&t=8#replay), both listeners always accept. Every delivery removes one notification and adds two. Idle ticks preserve the queue. Starting with one pending notification, induction gives

$$
Q_0=1, \qquad Q_{n+1}=Q_n-1+2, \qquad Q_n=1+n
$$

after $n$ deliveries. The queue stays nonempty and the clock serves it within at most three ticks. It therefore grows without bound under these rules. The growth is linear in deliveries. Only 64 ticks were executed. The invariant supplies the extrapolation.

**A finite control can look identical.** The [fuse](index.html?line=40&t=8#replay) allows ten emissions. When the credits run out, callbacks still write but can no longer enqueue successors. It serves at most $1+10f$ notifications, with $f$ copies per emission. For two copies and an interval of three, service finishes by tick $1+20\times3=61$. All 12 two-listener fuse histories were still unresolved by the prefix test at tick eight. The separate credit bound already proves eventual termination.

In a [follow-up audit](followup.py), the fuse and unbounded double-emission echo had identical deliveries, writes, revisions, cooldowns and ordered queues through tick ten at the faster interval. The credit balances differed. The queues diverged at tick 11 and the fuse drained at tick 21. At the slower interval they diverged at tick 31 and the fuse drained at tick 61. These matched-prefix lengths were outside the frozen forecasts.

## Why early counts can mislead

| Always notify, both listeners, echo every tick | Duplicate saves by 8 | Waiting at 8 | Duplicate saves by 64 | Waiting at 64 |
| --- | ---: | ---: | ---: | ---: |
| [One copy](index.html?line=4&t=64#replay) | 4 | 1 | 32 | 1 |
| [Two copies](index.html?line=24&t=64#replay) | 3 | 9 | 42 | 65 |

At tick eight the growing queue had fewer duplicate saves. More of its first eight deliveries were screen refreshes. At tick 64 the ordering had reversed. The later comparison is a follow-up on the recorded histories. A count of completed writes can hide both pending work and whether that work will generate further obligations.

The [interaction panel](index.html#interaction) keeps the input, rule, cadence and fan-out fixed. At tick eight for the one-copy echo, the numbers of duplicates for neither, A only, B only and both were 0, 0, 0 and 4. The signed interaction was $4-0-0+0=+4$. At tick 64, 24 of 60 matched groups had a positive interaction for duplicates. Some were finite fuse histories. Positive interaction alone cannot establish nontermination.

## Which rule stopped the unwanted work?

These are paired runs after the user deliberately submitted value 7 as revision 2. Both listeners are enabled, with two copies per emission, service every tick and a horizon of 64 ticks.

| Rule | Saves | Duplicate saves | Required saves missed | Screen writes | First empty tick |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Always notify](index.html?line=104&t=64#replay) | 22 | 21 | 0 | 42 | Never under the rule |
| [Compare values](index.html?line=108&t=8#replay) | 0 | 0 | 1 | 0 | 1 |
| [Compare revisions](index.html?line=112&t=8#replay) | 1 | 0 | 0 | 0 | 3 |
| [Track origin](index.html?line=116&t=8#replay) | 1 | 0 | 0 | 2 | 3 |
| [Ten-credit fuse](index.html?line=120&t=64#replay) | 11 | 10 | 0 | 10 | 21 |

**Equal values can represent different intentions.** Value comparison suppressed every deliberate same-value resave in the four two-listener configurations. It preserved every changed-value edit in the matching controls. Revision comparison and silent application of storage refreshes both preserved all required saves without duplicates in their 12 two-listener histories each. Their screen work differed. The origin rule relies on a single user edit and suppresses echoes specifically on the return path.

The contract explicitly treats a new revision as meaningful. If a product only requires eventual equality of the filter value, skipping that save could be legitimate. The study tests a specified obligation. It does not establish a universal preference for a particular programming language or design.

## Reproduction and verification

**All 21 frozen forecasts matched.** The protocol and predictions were sealed before implementation. The second seal fixed the grid, runtime programs, scoring, compiler identifiers, independent verifier and corruption tests before the first scored execution. These are local integrity records without an external timestamp.

| Record | SHA-256 |
| --- | --- |
| [Forecast manifest](forecast.sha256) | `a77dbc805acc9e39fc7c35f9640289b3b05b5de2bd8921a3c52287dd2f6bb682` |
| [Execution manifest](freeze.sha256) | `5926bab71587834c7d86ab1d2db891d2b7cf712df8f8ef82d1b8ea9d9b5d4b72` |
| [Results](results.json) | `3a879530457a31bda682fd54a981c7dd6b7ee7651bd5bfe88a493ab6f2b09ebb` |

- Three inputs × two service intervals × two fan-outs × five policies × four listener masks give 240 histories per language and 15,360 ticks each. [JavaScript](traces/erased.mjs) was erased from [strict TypeScript](replay.ts) with identical normalized compiler output. [Native Koka](replay.kk) implemented the same rules independently. All three matched tick for tick. Compare [inputs](cases.txt), [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt) by one-based line number.
- [Python](verify.py) expanded notification generations and derived each tick by indexing their ordered births and the service clock. It checked all raw events, saved revisions, queue contents, credit balances, timing, recurrence witnesses, growth invariants, 1,200 scored prefixes, 300 matched groups across five horizons in total, 1,200 signed contrasts, forecast outcomes and browser payload. [Corruption tests](test_verify.py) rejected shared faults in the three language records, including reversing a mixed queue without changing its size. A fresh build reproduced the archive byte for byte.
- [Browser tests](check-page.mjs) checked the replay, archived scores, queue comparisons at both service rates, exports and ten viewport widths from 320 to 1,440 pixels. No external service, model trial or production write was involved.

Use the [portable verification command](../README.md) from the repository root.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S10 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S10 --browser`.

Next, [S11 · The Amplification](../../s11-amplification/README.md) examines whether excess harm grows with the overlap of two routes.
