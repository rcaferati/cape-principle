# S07 · The Cost of Operational Guarantees

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s07-cost-of-operational-guarantees` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive comparison](index.html) · [Frozen protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Execution record](AMENDMENT.md) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**A pure decision can still be wrong.** Koka rejected a decision that printed a publication marker, whether it printed directly or called a helper. The same compiler accepted a pure decision that gave an obsolete reply permission to publish. A shared runtime check caught that stale permission in JavaScript, TypeScript and Koka.

[Try the comparison](index.html#probes). Switch between Open and Pure on the same Koka source pattern, then select **Allow a stale reply**. In the [replay](index.html#replay), step from the first delivery to the last. Both final screens can agree after one showed the wrong result.

## What the compiler checked

Each candidate received `current = false`. The pure signature in Koka used `total bool`. Its open counterpart used `console bool`. The JavaScript and TypeScript fixtures state that intent in a comment. TypeScript also declares a Boolean return type. A console marker is a controlled, observable stand-in for publishing outside the executor. No real UI or data store was touched.

| Candidate under the pure contract | JavaScript syntax | Strict TypeScript | Native Koka |
| --- | --- | --- | --- |
| Return the current flag | Accepted | Accepted | Accepted |
| Publish directly | Accepted | Accepted | Rejected |
| Publish through a helper | Accepted | Accepted | Rejected |
| Always allow a stale reply | Accepted | Accepted | Accepted |
| Refuse every reply | Accepted | Accepted | Accepted |
| Return a string | Accepted | Rejected | Rejected |

Opening the Koka signature admitted both publication paths. They then printed the marker, as did their JavaScript and TypeScript counterparts. Across both boundaries, the three tools admitted 12, 10 and 8 of 12 fixtures respectively. Those counts cover different kinds of errors. A rejection is useful only when it excludes an unwanted behavior while preserving the required one.

The relevant contrast is [Koka with output](probes/kk-open-helper.kk) versus [Koka without output](probes/kk-pure-helper.kk). The study compares these declarations and stock tools. It does not establish that every Koka program is pure, that TypeScript cannot use additional enforcement, or that console output represents every effect.

## What remained for the runtime

All three implementations replayed **89,094 program–history combinations and 442,110 deliveries per language**. All actions and intermediate rows agreed, including the deliberately broken cases. Both correct architectures passed every schedule. The programs replay a prescribed event order. They do not benchmark scheduler speed, model performance or the frequency of production errors.

Each callback either owns three checks or delegates them to a shared commit. All decisions in this part of the study are side-effect-free by implementation. The executor is the sole writer. The static probes above test whether a future edit could violate that assumption.

| Task | Harmful local omissions | Same omissions behind intact guard | Harmful omissions in guard itself | Minimum histories for local checks | Minimum histories auditing guard |
| --- | ---: | ---: | ---: | ---: | ---: |
| Late reply | 6/6 | 0/6 | 3/3 | 4 | 2 |
| Five writers | 15/15 | 0/15 | 3/3 | 3 | 1 |

A history costs one unit. The minimum is the smallest set exposing every harmful single-check omission in the specified bank. The protected callbacks have no copy of the checks to omit. Their zero is a structural control. Auditing the executor still costs evidence. The 4→2 and 3→1 comparisons involve **different fault locations and bank sizes**. They do not measure the total cost of validating the application.

**Smallest test sets.** History numbers start at zero within each task.

| Task and fault location | One exact minimum | What the histories exercise |
| --- | --- | --- |
| Late reply, local | 3, 5, 48, 50 | Two open-screen histories switch the outcome of A and the repeated B. Two closed-screen histories test each outcome of B. |
| Late reply, shared | 1, 48 | An obsolete A followed by two B successes exercises request identity and duplicate suppression. The second history tests closure. |
| Five writers, local | 3, 4, 5 | All five writers receive expired logins, failed replies and tied revisions in three separate histories. |
| Five writers, shared | 246 | One mixed history exercises the three obligations in different writers. |

**Why one history can be enough.** In writer history 246, the live row starts at revision 1. Writer 1 returns revision 5 from an expired login. Writer 2 returns revision 4 after a failure. Writers 3 and 4 use prohibited modes. Writer 5 offers revision 1, a tie. The correct program rejects all five. Remove just the epoch, success or freshness check at the shared commit and writer 1, 2 or 5 publishes respectively. One input exposes three different faulty programs.

**What a guard cannot supply.** Blanket permission behind the guard produced the correct late-reply behavior on all 64 histories. In the writer task, 1,032 of 2,250 histories still broke because the guard does not choose each writer's permitted modes. A decision that refuses all work fails 48 late-reply and 1,988 writer histories in either architecture. Preserving legitimate updates is part of the contract.

## The forecast we missed

**14 of 15 forecasts matched.** We predicted that checking only the last visible row would hide at least a quarter of mismatches in the fifteen local writer omissions. It hid **840 of 4,962**, or **16.93%**. The denominator counts a faulty implementation paired with a history. A history can contribute multiple times under different omissions.

| Local writer omission | Broken pairs | Incorrect final rows | Hidden by final-only checks |
| --- | ---: | ---: | ---: |
| Login epoch | 750 | 750 | 0 |
| Success | 758 | 754 | 4 |
| Strict freshness | 3,454 | 2,618 | 836 |

The breakdown is descriptive. Nearly all hidden errors came from the freshness condition. The [forecast ledger](index.html#forecast) includes all claims, including controls and replications of already known behavior. These are related predictions on a finite grid.

## What this means for CAPE

**Name the guarantee and the boundary that owns it.** The compiler can limit what a decision may do. The executor can check whether an action is valid against the current state. The decision still has to choose the right policy. Each boundary leaves a different obligation for the person or agent making the change.

This is evidence of a change in which mistakes are possible and what evidence exposes them. Whether any agent spends less reasoning effort or produces better work remains open. S06.4 is paused and supplied archived fixtures only.

## Data and independent checks

- [Grid](grid.mjs) preserves the 64 [S01](../../../reliability/s01-late-reply/evidence/protocol.mjs) cases. Three open scenes map to the same operational input. Six [S06.4 L3](../../s06-4-finding-evidence/evidence/calibration/README.md) assignments each use 366 reserved histories followed by nine B probes. Repeated inputs remain in the denominator.
- [TypeScript](replay.ts), [erased JavaScript](traces/erased.mjs) and [native Koka](replay.kk) emit one action, revision and writer triple per delivery. The paired TypeScript and JavaScript normalized emits must match. For late replies, writer 1 is A, 2 is B and revision encodes success (1) or error (2).
- [Scoring](score.mjs) solves exact minimum coverage by dynamic programming over fault masks. A [Python verifier](verify.py) reconstructs the input stream, models violated requirements, checks all three recordings and solves the same minimum by branching on uncovered faults. The [additional audit](audit.py) recompiles the 36 archived probes with separate CLI calls, checks all 31 displayed examples and compares the records across the spelling amendment.
- [Prediction commitment](forecast.sha256) and [implementation manifest](freeze.sha256) are local SHA-256 records. The [execution log](AMENDMENT.md) preserves both original snapshots, a preflight comment discrepancy and the correction to the verifier's expected capitalization of Koka Boolean values. Predictions were unchanged.

### Reproduce locally

The [portable check](../README.md) verifies the saved traces and the amendments without recompiling the probes.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S07 --native` to recompile the fixtures and run the additional probe audit.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S07 --browser`.
