# S01 · The Late Reply

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/reliability/s01-late-reply` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive replay](index.html) · [Frozen predictions](FORECAST.md) · [Preflight correction](AMENDMENT.md) · [Recorded histories](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**A correct final screen can hide an invalid change.** Checking the current request ID produced the right final state in all 64 schedules. It also let the current reply write twice in 24 of them. Adding a check for prior publication closed that gap in both JavaScript and TypeScript.

## Try the replay

1. Start with **B → A**. The first panel lets A replace B. The other keeps B. Switch languages. The recording changes and the behavior stays the same.
2. Choose **A hidden stale write** and play the sequence. Stop after A arrives. Both policies will eventually show B, but only one keeps A out of the store throughout.
3. Select **An old error**. Guarding the success branch still leaves an obsolete failure free to replace newer data.
4. Select **A duplicate result**. Compare the two identical final screens and expand **Inspect the recorded writes**. Toggle **Repeat B** off. The policies now tie.
5. Change either policy using its heading. [Filter the results](index.html#results) to schedules without repeats or compare both implementations in the source viewer.

## What was measured

A synthetic screen begins request A. Before it finishes, B takes over. The four scenarios are a new genome, a different account, a refresh of the same genome and account, and closure before either request finishes. The open screen must publish B's success or error exactly once. The closed screen must leave its retained store empty. No other writes are permitted.

Each scenario crosses two arrival orders, two outcomes for A, two outcomes for B and an optional subscriber redelivery of B. This gives $4\times2\times2\times2\times2=64$ schedules. Deferred promises control the first two deliveries. The additional callback models a repeated notification. A single promise cannot settle twice.

The [JavaScript fixture](fixture.mjs) comes from stripping the annotations in the [TypeScript fixture](fixture.ts). We checked their normalized program text, then executed the JS source and the strict compiler output separately in Node. TypeScript rejected the [deliberate shape error](bad-shape.ts) with TS2322. A stale, correctly shaped response passes that check.

**Nine policies × 64 schedules × two language controls = 1,152 executions.** The 576 paired traces agreed at all 2,880 recorded snapshots, including deliveries that did nothing. Each row below counts a schedule once. These are exhaustive counts for this fixture. They give no estimate of how frequently users encounter any particular sequence.

## Results

| Policy | Final passes / 64 | History passes / 64 | Hidden failures | Both orders pass / 32 | Writes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Every reply | 36 | 0 | 36 | 0 | 160 |
| While open | 52 | 16 | 36 | 8 | 120 |
| Same genome | 56 | 24 | 32 | 12 | 104 |
| Same identity | 60 | 32 | 28 | 16 | 88 |
| Guard data | 43 | 22 | 21 | 11 | 104 |
| Current ID | 64 | 40 | 24 | 20 | 72 |
| Two guards | 64 | 64 | 0 | 32 | 48 |
| One guard | 64 | 64 | 0 | 32 | 48 |
| Never write | 16 | 16 | 0 | 8 | 0 |

**Hidden failures** count histories with a correct endpoint and at least one violation. **Both orders** holds the scenario, outcomes and repeat flag fixed and requires a valid history in AB and BA. The 32 settings include eight that require silence after closure.

### Three distinctions

* **Identity and freshness.** The same genome can belong to a different account. Even the correct genome and account can have two outstanding refreshes. Same identity fails every refresh history because it accepts A in all 16.
* **Freshness and prior delivery.** Current ID and One guard agree on all 32 schedules without repeats. In the 24 open schedules with redelivery, B remains current after its first write. Only the added settlement check distinguishes its second notification.
* **Safety and delivery.** Never write has zero stale, duplicate or post-close writes. It misses all 48 required open-screen deliveries. Rejecting every operation would defeat the objective.

The original navigation example with two successful responses and no repeat has an especially small proof. For permitted history $[B]$, Every reply produces $[A,B]$ or $[B,A]$. One endpoint and neither history pass. Both complete guards produce $[B]$ in either order. Reversing arrival order alone cannot rescue the unguarded history.

### What this establishes for CAPE

> **A reply can have the right type, belong to the current request and still have no remaining right to write.**

Two guards checked the conditions separately in the success and error branches. One guard checked them at a shared commit. Their observable histories agreed on every case. This leaves a substantive question for [the maintenance experiment](../../../README.md#side-effects). When the requirement changes, which design helps an agent preserve the guarantee?

The synthetic fixture was inspired by a private application’s request guard and its tests for late replies. The repeated delivery and retained store are experimental choices. We recorded writes to that store, without simulating React render batching, real subscribers, mobile scheduling, or a live backend. The study tests deterministic behavior. No model wrote patches, and the results cannot establish which language improves coding-agent performance.

## Predictions and provenance

All ten [frozen criteria](predictions.json) held on the corrected fixtures. P1–P3 cover compiler checks, language parity and the base example. P4–P9 specify exact policy totals, including failures. P10 checks hidden violations, success in both orders and open screens without repeats. These are dependent deductions from nine explicit policies.

| Stage | SHA-256 |
| --- | --- |
| [Initial freeze, 12 inputs](preflight/freeze.sha256) | `2478fef4b4ea92b418d5d7744f8cfb5551edb8b87d20210f424c710569b64454` |
| [Corrected freeze, 13 inputs](freeze.sha256) | `57530b0026ced9c5f6e87f6388399017e3b09c35f80f0ed33a846f1ba7216296` |
| [Results](results.json) | `893bc921f6d01efb6b4059345de5fc987a74212687ab18790e42c0f8dbee39d8` |

The first preflight stopped before running a schedule. The TypeScript printer dropped the first comment, and the JavaScript printer kept it. We archived the initial inputs, removed the comment from both files and committed the [amendment](AMENDMENT.md) before executing any trials. The numerical predictions, code behavior, scoring and verifier remained unchanged. Both are local commitments without an external timestamp.

## Reproduce offline

Once the runner has staged the inputs, the [independent audit](verify.py) needs only Python's standard library. It derives allowed positions from the complete event sequence, reconstructs every snapshot, and recomputes the metrics, totals and prediction verdicts. It checks the reported compiler fields. The separate Node run actually compiles the fixtures and compares both saved output files byte for byte. The [regression tests](experiment.test.mjs) verify the amendment and require the audit to detect corrupted evidence, including a changed first write with the last screen preserved.

The [page](index.html) works directly from disk without a server. The [preflight instructions](AMENDMENT.md) describe the original sealed layout. The [study guide](../README.md) explains how the native check restores it in a temporary directory.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S01 --native` to check both seals and compile the corrected fixtures.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S01 --browser`.

The browser checks cover six viewport widths, playback, presets, language and policy switching, source excerpts, the results chart, and the final state, write decisions and grades for each of the 1,152 recordings. The downloadable JSON on the page contains the complete paired traces.
