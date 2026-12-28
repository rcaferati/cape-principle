# S02 · The Cleanup Order

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/reliability/s02-cleanup-order` from the repository root. This uses the recorded inputs and checks the result offline.

[Replay the two orders](index.html) · [Compare error patterns](index.html#spread) · [Frozen predictions](FORECAST.md) · [Recordings](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**The same 32 writes produced 16 or 256 incorrect observations.** Sixteen settings each belonged to two panels. Every panel cleared its setting on the way out. When partners closed consecutively, each setting was wrong for one step. When partners closed 16 steps apart, each setting was wrong for 16 steps. Every final value was correct in both runs.

All ten [forecast records](predictions.json) matched exactly. Both controls ran in Node. Each of 240 paired cases produced identical JavaScript and compiled TypeScript traces. The independent Python check reconstructed 6,880 cleanup snapshots across 480 executions.

## The smallest counterexample

One provider hosts panels A and B. A replaces 0 and saves 0. B replaces A and saves A. When the provider shuts down, both must clean up. Every surviving panel still has a claim to the setting. The newest survivor wins. If none survives, the correct value is 0.

| Cleanup rule | A closes, then B | B closes, then A |
| --- | --- | --- |
| Required after each departure | B → 0 | A → 0 |
| Restore the saved value | 0 → A | A → 0 |
| Restore only if still the visible owner | B → A | A → 0 |
| Clear to default | 0 → 0 | 0 → 0 |
| Pop the newest stack entry | A → 0 | A → 0 |
| Remove the departing ID from a registry | B → 0 | A → 0 |

A guard can correctly decide that B may write while still choosing an invalid value for B to restore. B’s saved A is a record of the past. Only the current set of live panels can establish whether A may reappear.

In the [replay](index.html#replay), start with **Restore saved value** and step back once. Then compare **Check current owner** with **Track live panels**. Switch languages at any step. The inspection drawer lists each departing panel, what it saved, its write and the expected value. A dash indicates no write. The page displays numeric IDs as A through Z, then AA through AF. Setting labels begin at 1, while raw array indexes begin at 0.

## Design and boundaries

This local experiment adapts the cleanup motif from [Sileo and Kachler’s CordisBench](https://arxiv.org/abs/2609.01600). We constructed one synchronous provider with a precisely defined lifetime contract. We did not run the benchmark package, use an LLM, access production data or measure a real application's failure rate.

- Install 2, 4, 8, 16, 24 or 32 dependents in numeric order. The provider stores one cleanup callback for each. Dispose every dependent once, either oldest first or newest first. For sizes above two these schedules cover only two of the possible permutations.
- Assign a private setting to each dependent, pair consecutive dependents, pair the first half with the second half, or put everyone on one setting. At size two the three sharing layouts coincide. Retain those rows as specified in the frozen grid. The 240 cases are designed comparisons, with no independence assumption.
- Cross four layouts, five cleanup rules, six sizes and two orders. Save the complete initial values, captured predecessors and visible vector after every callback. Check a separate unrelated setting fixed at −1.
- Run [JavaScript](fixture.mjs) derived by erasing annotations from [strict TypeScript](fixture.ts) and run the compiler output as a separate module. Compare normalized programs before collection. Strict compilation passed. The [malformed control](bad-shape.ts) raised TS2322. The type-correct cleanup rules include both safe and unsafe behavior.

## Results

“History” requires the correct value **after every departure**. “Hidden” counts correct endings with earlier errors. “Both” counts matched cases whose complete histories pass in both orders. Writes count only publications during cleanup, including assignments that leave the visible value unchanged.

| Rule | End / 48 | History / 48 | Hidden | Both / 24 | Writes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Restore saved value | 30 | 30 | 0 | 6 | 688 |
| Check current owner | 30 | 30 | 0 | 6 | 522 |
| Clear to default | 48 | 12 | 36 | 6 | 688 |
| Pop the stack | 48 | 30 | 18 | 6 | 688 |
| Track live panels | 48 | 48 | 0 | 24 | 522 |

All 60 isolated cases passed. Across the grid, 204 endings and 150 histories passed. **54 correct endings hid an earlier violation.** All dependents were removed once and the unrelated setting survived every case.

### What held in both orders?

For each matched pair we recorded the exact sets of conditions true in both orders and in at least one order. For 32 panels on one setting the 35 conditions cover final restoration, correctness throughout, one visible-change flag per panel, and the protected setting.

| Rule | True in both | True in at least one | Oldest first, wrong steps / 32 | Newest first, wrong steps / 32 |
| --- | ---: | ---: | ---: | ---: |
| Restore saved value | 33 | 35 | 32 | 0 |
| Check current owner | 2 | 35 | 1 | 0 |
| Clear to default | 2 | 4 | 31 | 31 |
| Pop the stack | 34 | 35 | 31 | 0 |
| Track live panels | 4 | 35 | 0 | 0 |

These counts describe behavior. A rule earns a visible-change flag even when the change is wrong. Blind pop changes the setting on all 32 departures in both orders. With the registry, closing a hidden panel can correctly leave the setting alone. Inspect the exact condition IDs in `comparisons` in [results.json](results.json).

### Why a linear count becomes quadratic

[Plate I](index.html#spread) plots one row per setting and one column after each cleanup. An incorrect cell is one setting observed with the wrong value at one step. It can reflect a persistent earlier mistake. It measures neither duration nor the number of bad writes.

Let the two departures for setting $j$ occur at positions $a_j < b_j$. Clearing it at $a_j$ hides a surviving value until $b_j$. The number of incorrect observations under unconditional reset is

$$
E_{\mathrm{reset}} = \sum_{j=1}^{m} (b_j-a_j), \qquad m=n/2.
$$

Adjacent departures yield $E=m$. Interleaving the pairs yields $E=m^2$. Both have $n$ writes, $m$ visible changes and $m$ correct final settings. The scaling law is exact for these pairings and this observation rule.

| Panels | 2 | 4 | 8 | 16 | 24 | 32 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Adjacent | 1 | 2 | 4 | 8 | 12 | 16 |
| Interleaved | 1 | 4 | 16 | 64 | 144 | 256 |

**The effect reverses under the owner check.** For oldest-first cleanup at 32, interleaving reduces incorrect observations from 256 to 136. That rule first fails at the second departure, when the owner restores a retired predecessor. Delaying the second departure shortens the remaining observation window. The directional counts were forecast in P8. Their interpretation depends on which lifetime mistake the rule makes.

### Additional findings after the freeze

1. **Same write schedule, different histories.** On all 48 matched cases the owner check and registry write at precisely the same steps. They each publish 522 times. They differ in the value chosen, and the registry repairs all 18 failed owner histories. It maintains extra state and performs internal work. Publication counts alone cannot establish an efficiency gain.
2. **Two distinct failure intervals.** Across every oldest-first case, the erroneous cells under restore are exactly the disjoint union of the reset and owner errors. Reset loses a live value before the last departure. The owner check revives a retired value from that departure onward. The [regression tests](experiment.test.mjs) check the identity cell by cell. This finding is exploratory and limited to this fixture.

The CAPE implication worth testing next is that a component can delegate an obligation to a shared mechanism that knows which effects are still valid. This fixture establishes the change in observable behavior. Whether the mechanism also reduces a coding agent’s reasoning burden is a separate empirical question.

## Freeze and independent verification

The [local lock](lock.mjs) records the commitment at 2026-12-21 21:08:11 UTC before the first run. All twelve inputs, including the verifier and ten numerical predictions, remained unchanged during the original run. The commitment was announced before execution. The timestamp is local. The [edition note](../../../../docs/ADAPTATIONS.md#how-replay-uses-the-records) explains how to verify the adapted tools.

| Artifact | SHA-256 |
| --- | --- |
| [Input manifest](freeze.sha256) | `1928a4ec087325a9129abdec1adde7aa542d3c7d7c95865a057d11fc8252f230` |
| [Results](results.json) | `f82bba9eb729d8d1125f754fa154e70f46f0bbee3c43e5662c3fbdd6aef86afd` |

The Node fixture executes closures over mutable settings. The [Python verifier](verify.py) instead derives each snapshot from installation ranks, the set of retired components and closed-form rules for each policy. It checks the exact recorded object for both languages, all metrics and predicate sets, all forecast verdicts and the browser payload. Node separately checks the actual compiler behavior. Thirteen altered records were rejected, including matching incorrect JS and TS traces and a jointly altered forecast and observation.

### Reproduce locally

The [portable check](../README.md) verifies the saved data without compiling either fixture. The original `--write` mode refuses to overwrite recordings.

[Open index.html](index.html) directly from disk.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S02 --native` to replay both languages and compare the two published byte streams.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S02 --browser`.

Both editions passed the offline checks at six viewport widths. They cover all 480 recordings, 6,880 cleanup snapshots and 60 heatmaps. The export contains both full traces per case.
