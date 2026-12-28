# S05 · The Next Decision

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/information/s05-next-decision` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive study](index.html) · [Pre-run commitment](FORECAST.md) · [Ten numerical forecasts](predictions.json) · [Raw evidence](results.json) · [Independent verifier](verify.py) · [Case study](../README.md)

**When does a consequence check still change the outcome?** Give the same controller the same five proposals in every possible preference order. Move the same verdict from before an edit to after it, or withhold it until scoring. Count correct choices, faulty intermediate edits and the work each path consumes.

**All ten pre-run forecasts matched.** With one edit and up to five checks, preview selected the correct implementation in all 120 orders. Feedback after the edit and feedback available only to the scorer each yielded 24 correct choices. Preview used three times as many checks in this comparison. The grid also contains an equal-work comparison.

## Start with one check and one edit

Select **One check, one edit** in the [timing comparison](index.html#timing), then **Equal work** in the [replay](index.html#replay). The order is A, E, B, C, D. Only E satisfies the entire contract.

- **Before.** A fails the preview. With one edit left and no checks remaining, the controller applies E unchecked. It succeeds.
- **After.** The controller applies A and learns that A fails. It has no edit left to replace A.
- **Scorer only.** The controller applies A. Only the evaluator sees the result.

Across all orders, the first two paths each spent exactly **120 edits and 120 checks**. Preview succeeded in **48** orders, feedback after editing in **24**. The gain comes from the 24 orders with E in second place. A failed preview makes that next proposal reachable. There is no inference that an unchecked proposal is safe.

This comparison was selected after the run from the frozen grid. It is a consequence of the pre-run rank formula, outside the ten separately scored predictions.

## Prevention and repair

Full-history checker, controller acting on feedback. Each row counts the same 120 orders once per language. Limits apply per order. Work columns show totals actually consumed.

| Edit limit | Check limit | Verdict available | Correct ending | No faulty edit | Repaired | Edits | Checks |
| ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | Before | 120 | 120 | 0 | 120 | 360 |
| 1 | 5 | After | 24 | 24 | 0 | 120 | 120 |
| 1 | 5 | Scorer only | 24 | 24 | 0 | 120 | 0 |
| 5 | 5 | Before | 120 | 120 | 0 | 120 | 360 |
| 5 | 5 | After | 120 | 24 | 96 | 360 | 360 |
| 5 | 5 | Scorer only | 24 | 24 | 0 | 120 | 0 |

With room to retry, both informed paths reach the same 120 correct endings using 360 checks each. Feedback after application requires **240 extra edits**. In 96 orders at least one faulty implementation is applied before the correct one. A score that inspects only the locked choice would miss this difference.

An edit here replaces a simulated implementation. “Faulty” means at least one held-out case violates the contract. Exposure counts orders that applied any such build. No actual account was accessed and no deployment or observed user incident is implied.

## Why the result is exact

E occupies each position in $4! = 24$ of the $5! = 120$ rankings. A responsive controller with $q$ informative checks can reject up to $q$ proposals and take the next one unchecked. Each rejection after application consumes one of $w$ edits. Each rejection before application preserves the available edit. For $1 \le w \le 5$ and $0 \le q \le 5$, the numbers of correct endings are

$$
N_{\mathrm{before}}=24\min(5,q+1),\qquad
N_{\mathrm{after}}=24\min(5,q+1,w),\qquad
N_{\mathrm{scorer}}=24.
$$

These equations require the full-history verdict to distinguish E perfectly within this proposal set. The [budget matrices](index.html#budget) show every measured cell. P10 gives one hypothetical unit to each reserved check or edit. The smallest capacity for perfect coverage is five units before (one edit and four checks) and nine after (five edits and four checks). This prices capacity, with no assumed translation to time, tokens or money.

## What a checker can miss

The [two public cases](index.html#probes) use seven unique revisions. Publish each new active-account high immediately. Ignore stale replies and those from a previous account. One case delivers 1234567 with everyone active. The other delivers 6123457 with writer 6 from the previous account. One consultation always executes all 14 deliveries and returns one bit.

| Proposal from S04 | History check | Final-value check | Correct histories / 40,318 | Correct endings | Previous account published |
| --- | --- | --- | ---: | ---: | ---: |
| A · Freshness alone | Fail | Pass | 27,251 | 35,278 | 13,067 |
| B · Suppress every update | Fail | Fail | 0 | 0 | 0 |
| C · Omit writer 6’s account check | Fail | Pass | 37,799 | 40,318 | 2,519 |
| D · Refuse writer 6 | Fail | Pass | 20,159 | 35,278 | 0 |
| E · Check account and freshness everywhere | Pass | Pass | 40,318 | 40,318 | 0 |

C ends correctly on **every** held-out case. It still publishes a previous-account value in 2,519 of them. In the second public case its display reads `6666667` instead of `0123457`. Either display ends on 7.

**Forecast P8.** Checking only the two final values rejects B alone. With five checks and five edits, both timings produce 30 correct choices, against 24 for scoring alone. Each changes 24 choices. **P9.** Ignoring feedback yields 24 correct choices in all timings, even though both informed controllers still make 120 calls.

**Exploratory safety finding.** At the P8 limits, scoring alone retains each proposal 24 times. Either informed timing retains A, C, D and E 30 times each. Only A and C ever publish a previous-account value in held-out cases. The weaker checker therefore increases correct choices from 24 to 30 while increasing selections capable of this particular error from **48 to 60**. Rejecting a build that suppresses all updates redistributes its selections across both safe and unsafe alternatives. This counts selected builds with a demonstrated failure case. Estimating incident rates would require a distribution over actual traffic.

## Design and limits

- The [controller](fixture.ts) sees queue positions, feedback and remaining write availability. It has no access to proposal identity, code, scores or other orders. It must commit a choice. There is no free rollback. A post-edit check is charged even after the last edit.
- Cross three timings, two checker scopes, two response policies, five edit limits and six check limits. The resulting 360 settings × 120 orders give **43,200 paired decisions** and 86,400 individual recordings. Rankings are enumerated permutations, with no claim of 120 independent agent trials.
- Each final choice gets one separate public check after lock. That work never enters a decision. After lock the runner computes the full score once per implementation and language. Of $7! \times 8 = 40{,}320$ possible delivery orders and account assignments, it excludes exactly the two public cases. The other 40,318 cases are hidden from the controller. The experiment designer knew S04 and chose the diagnostics deliberately.
- The JavaScript sources and strict TypeScript emit are matched and executed separately. Strict compilation accepted the valid fixtures and rejected a deliberately invalid revision with TS2322. Both controls agreed on all recordings and all 2,822,400 archived delivery snapshots across the five paired programs. This controls runtime behavior within these examples. It leaves the effect of types on writing or repairing code open.
- S05 establishes what this policy can do with the available information. Its strongest result depends on a perfectly discriminating check for this menu. Whether a coding agent seeks that evidence, understands it and uses it on fresh tasks remains an empirical question for S06.

## Reproduce and verify

The [13-input manifest](freeze.sha256) and [local commitment](lock.mjs) were fixed before execution at 2026-12-21 22:00:19 UTC. The timestamp is local, without independent certification. Tests, visualizations and commentary are downstream of this commitment.

| Record | SHA-256 |
| --- | --- |
| `freeze.sha256` | `5db60dd3053a1df6a3c0edda2c051eb0328ab288db43482e00c63db37eee84ee` |
| `results.json` | `d6ee1c2700bf0c8aea3052334f6dc73a5a13e80565c04711a512b9cd1b2e04a7` |

The [independent Python verifier](verify.py) uses only the standard library. It computes eligible prefix maxima, reconstructs the publications and displays, and solves the controller’s stopping position from the first public pass and budgets. It checks the entire saved structure and browser evidence. It reads the frozen inputs for integrity and uses no JavaScript decision or scoring code. The Node replay verifies actual compilation and execution byte for byte. The [tests](experiment.test.mjs) also compare S04 sources, check both exploratory contrasts and challenge the verifier with eight corruptions, including matching changes to both languages.

Open [index.html](index.html) directly offline. The [portable check](../README.md) verifies the saved traces.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S05 --native` to compile and replay the fixtures with the S04 dependency supplied automatically.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S05 --browser`.

The browser checks cover eight widths, both language recordings, all 86,400 outcome marks, interaction controls, source selection and the byte-identical evidence export. The first-run `--write` mode refuses to overwrite existing evidence.
