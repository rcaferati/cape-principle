# S01 · The Late Reply · Frozen protocol

**Can static types prevent a valid reply from reaching the wrong screen?**

This is a deterministic test of write permissions. The two base outcomes were deduced in the [research brief](../../README.md). The additional criteria below are prospective deductions from specified policies. There is no random sample, user data, network request, live model, real React rendering or variable time limit.

## Contract and schedule

Use [the typed fixture](fixture.ts) and its [JavaScript twin](fixture.mjs) derived by erasing types only. Pin the runtime and compiler with [compiler.json](compiler.json). Before collecting trials, check identical normalized emitted code, compile with strict checks and separately compile an intentionally invalid string assignment to a numeric field. Load the raw JS and in-memory TS output as separate modules in the same Node process. The annotation-only and diagnostics-visible conditions of the parent proposal have the same runtime. Record TS once. No agent is editing source.

Both requests start while mounted. Request B supersedes A before either settles. The retained screen store starts empty. A successful or rejected promise invokes its respective handler before the next event. The four settings are mutually exclusive.

| Scene | Change between starting A and releasing the first reply |
| --- | --- |
| Route | B loads a different genome for the same account. |
| Account | B loads the same genome for a different account. |
| Refresh | B refreshes the same genome and account. |
| Unmount | As in refresh, then close the screen before either reply. Retain the store to detect forbidden writes after close. |

Cross each with arrival order AB or BA, success or error independently for each reply, and one optional subscriber redelivery of B **after** both promises settle. A repeated notification invokes the callback again and never resolves a promise twice. These are 64 equally weighted schedules per policy. Score the original two successful route orders without redelivery separately. Add errors, closure or a duplicate independently before exploring combinations. No empirical frequency is assumed.

Each open screen must publish B's outcome exactly once, including a current error, and nothing else. A closed screen must retain an empty store with zero writes. A publication of the same value again counts as a write. History covers each publication to this simulated store, regardless of what a UI framework might later batch. A pass requires the exact sequence of writes. Endpoint scoring inspects only the last stored value.

## Policies

| Key | Who can publish? |
| --- | --- |
| always | Every callback. |
| mounted | Every callback while open. |
| route | Open and same genome. |
| identity | Open and same genome and account. |
| success | Guard successful replies fully. Let every error bypass the guard. A stale error cannot consume B's right to publish. |
| current | Open and current request ID. No duplicate check. |
| distributed | Enforce open, current and still unsettled in each success and failure branch. |
| guarded | Enforce the same three conditions at one shared commit. |
| silent | Nobody. This deliberately faulty policy checks whether the scorer demands delivery. |

## Criteria set before execution

[Exact machine-readable predictions](predictions.json) · [Enumeration](protocol.mjs) · [Scoring](score.mjs) · [Independent reconstruction](verify.py)

P1 requires no strict diagnostics for the real fixture, exactly TS2322 for the malformed control and matching normalized programs. P2 requires zero differing traces across 576 language pairs, including ignored deliveries. P3 requires one correct endpoint and zero correct histories for Every reply on the original two orders, versus two and two for Guarded.

P4–P9 use the following totals per language. The first two columns count schedules. Stale counts A writes on open screens only. Closed counts all writes after unmount. Duplicate counts every B write after its first, including on a closed screen. Missed counts open schedules with no B write. These categories can overlap.

| Criterion and policy | Final | History | Stale | Closed | Duplicate | Missed | Writes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| P4 Every reply | 36 | 0 | 48 | 40 | 32 | 0 | 160 |
| P4 Mounted | 52 | 16 | 48 | 0 | 24 | 0 | 120 |
| P5 Route | 56 | 24 | 32 | 0 | 24 | 0 | 104 |
| P5 Identity | 60 | 32 | 16 | 0 | 24 | 0 | 88 |
| P6 Success only | 43 | 22 | 24 | 20 | 16 | 0 | 104 |
| P7 Current | 64 | 40 | 0 | 0 | 24 | 0 | 72 |
| P8 Distributed | 64 | 64 | 0 | 0 | 0 | 0 | 48 |
| P8 Guarded | 64 | 64 | 0 | 0 | 0 | 0 | 48 |
| P9 Silent | 16 | 16 | 0 | 0 | 0 | 48 | 0 |

P10 requires the exact three counts in the prediction file for every policy. Count endpoint passes that hide a history failure, settings that satisfy the full contract in both orders out of 32, and open histories that pass without redelivery out of 24. In particular Current should match Guarded on the last measure but fail 24 duplicate histories in the full comparison.

## Stopping and verification

Commit all execution and scoring inputs plus the Python verifier to a SHA-256 manifest before collecting any traces. Pin its digest separately. Run each cell once in a fresh closure. Repeat only as a reproducibility check. Use no tolerance. Any differing element misses the corresponding criterion. Retain misses and distinguish implementation or audit failures from incorrect predictions. Do not pool language copies as independent observations.

The Python verifier must reconstruct the full schedule and permitted write positions without importing any JavaScript implementation. Compare trace order, labels, values, all metrics, totals, verdicts and the evidence served by the visualization. Recheck compiler behavior through a clean Node replay. No conclusion about agent productivity, language popularity or the cost of maintaining a guard follows from these traces.
