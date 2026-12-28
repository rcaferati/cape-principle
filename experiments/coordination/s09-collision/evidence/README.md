# S09 · The Collision

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/s09-collision` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html#replay) · [Frozen protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**Both panels passed every solo test. Running them together produced 50 collisions in 360 matched comparisons.** Each collision required both a shared setting and overlapping lifetimes. Those conditions alone did not force a failure. Two cleanup rules preserved every ownership history, including the overlaps.

[Start at the first collision](index.html?line=1124#replay). A and B each borrow a setting and save the previous owner. The most recently opened panel still active on that setting should own it. When nobody remains, ownership must return to Base.

## One failure in four slots

| Snapshot on one shared setting | A opens | B opens | A closes | B closes |
| --- | --- | --- | --- | --- |
| Neither enabled | Base | Base | Base | Base |
| A only | A | A | Base | Base |
| B only | Base | B | B | Base |
| Both required | A | B | B | Base |
| Both observed | A | B | **Base** | **A** |

A closes first and restores Base while B is still open. B then restores its saved predecessor A, which has already closed. Neither callback needs to fail in isolation for their combination to be wrong.

[Inspect the interaction](index.html#interaction). Count one error for each setting with the wrong owner after each slot. Even when a panel is disabled, its slots stay in place. For this schedule the signed interaction is

$$
I=H(AB)-H(A)-H(B)+H(\varnothing)=2-0-0+0=+2.
$$

There were two forbidden publications and one missed required change. A's closure required B to *stay* in place. B's closure required a *transition* back to Base. Only the latter transition was missed. The harm measures overlap and should be read separately.

[S02](../../../reliability/s02-cleanup-order/evidence/README.md) established that the order of cleanup can matter. [S08](../../s08-cascade/evidence/README.md) followed one already incorrect action through a tree. S09 checks all four conditions against one rule, including each panel acting alone, to locate a failure introduced by **composition**. All four operations run synchronously in a fixed order. This counterexample needs no uncertain timing.

## What changed the result?

The [order map](index.html#map) covers every ordering that opens each panel before closing it. Each of six non-silent rules was tested in 60 groups, combining six orders, two layouts and five ways the displayed values can coincide. Each group contains four complete histories. All 720 single-panel histories passed, as did every neither-panel history.

| Cleanup rule | Disjoint collisions / 20 | Nested / 20 | Partial overlap / 20 | Wrong owner observations with both enabled | Collisions with correct ending | Collisions with correct display throughout |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Snapshot | 0 | 0 | 10 | 20 | 0 | 2 |
| Owner guard | 0 | 0 | 10 | 10 | 0 | 4 |
| Value guard | 0 | 0 | 10 | 12 | 2 | 4 |
| Reset | 0 | 10 | 10 | 20 | 20 | 8 |
| Live registry | 0 | 0 | 0 | 0 | 0 | 0 |
| Splice | 0 | 0 | 0 | 0 | 0 | 0 |
| **Total** | **0** | **10** | **40** | **62** | **22** | **18** |

- **Sharing matters.** Of 180 groups with private settings, zero collided. With one shared setting, 50 of 180 collided. No disjoint schedule collided. Nested lifetimes only failed under Reset, which clears the outer panel's setting when the inner panel closes.
- **A permission check can leave stale evidence in place.** The [owner guard](index.html?line=1128#replay) prevents A's early restoration. B still holds a reference to A. When B closes it has permission to write, yet the saved owner is invalid.
- **Two repairs worked.** The [live registry](index.html?line=1140#replay) selects the surviving claim. [Splice](index.html?line=1144#replay) redirects the saved reference when a predecessor leaves. Their publications and installed owners agree across all 240 paired histories, while their internal saved references differ in ten. The two-panel fixture does not settle their relative costs in a larger system.

### What can a test miss?

The contract requires ownership because future cleanup can depend on the installed identity. Two panels may display the same number. The visible number alone cannot always identify who may subsequently act.

**The final owner was correct in 22 collisions. The display was correct throughout 18.** A [follow-up audit](followup.py) found eight histories in both groups, all under Reset. This overlap was outside the 19 frozen predictions. The categories below partition the 50 collisions.

| Observation strategy | Correct number throughout | Wrong number at least once |
| --- | ---: | ---: |
| Final owner correct | 8 | 14 |
| Final owner wrong | 10 | 18 |

[Replay a failure hidden from both checks](index.html?line=1220&lens=values#replay). At slot three, B is still open and displays 0. A resets the setting to Base, which also displays 0. At slot four, Base becomes correct again. Select **Owner** to expose the single wrong checkpoint. If only the number were required, these eight cases would not establish a violation of that weaker requirement.

### Why a negative interaction can still mean failure

[Silence](index.html?line=1148#interaction) suppresses all writes. It is a deliberate failure control, separate from the 360 primary comparisons. In the partial overlap example each panel alone leaves two wrong owner observations. Together they leave three because one shared setting can count only once per checkpoint. The contrast is $3-2-2+0=-1$. Twenty of 60 control groups had negative ownership interactions. The control still fails every single-panel history. Always inspect the four absolute counts alongside the interaction.

## Frozen record and verification

All **19 exact predictions matched**. The [forecast manifest](forecast.sha256) was frozen before the scored implementations. The [execution manifest](freeze.sha256) and [lock](freeze.lock) then pinned the inputs, programs, scoring, verifier, corruption checks and toolchain identifiers before running any cases. These are local integrity records without an external timestamp.

| Record | SHA-256 |
| --- | --- |
| Forecast manifest | `469176887582d2fe32955f61b359a653896ffc0847a3066360cba679c451fad2` |
| Execution manifest | `40d7b55e2930dbb910e204b0172e5411cb0242c1a3a720b104a199df9ff04b77` |
| Results | `23ce98b5e8306b7a774981fb4b044ebf7b495799b58f4a75d5ea7c8a63e82096` |

- [JavaScript](traces/erased.mjs) was derived by erasing [strict TypeScript](replay.ts) and its normalized emit was checked against the [compiled program](traces/compiled.mjs). A separate [native Koka port](replay.kk) ran the same [input lines](cases.txt). All three agreed on 1,680 histories and 6,720 checkpoints per language, including the 60 four-condition control groups. Compare the [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt) records by one-based line number. Each snapshot contains publication, left owner, right owner, saved A and saved B. The [protocol](PROTOCOL.md) defines all codes.
- The [Python verifier](verify.py) enumerates valid schedules from permutations and reconstructs claims from active intervals and a publication log. It checks every trace, the expected histories, 420 groups on five measures, forecast scores and browser data. All five [corruption test groups](test_verify.py) passed, including identical damage in every language. A fresh build reproduced the archived files byte for byte.
- The [offline browser checks](check-page.mjs) cover the owner and value cells, 2,100 signed contrasts, timeline controls, trace downloads, a direct replay link and ten viewport widths from 320 to 1,440 pixels.

These are exhaustive results for the stated two-panel grid. The chosen profiles and policies have no assigned production frequencies. The 50 collisions are related examples. They do not estimate a production failure rate, compare language quality or measure an agent's reasoning capacity. No model sessions or paid calls were used.

## Reproduce locally

Use the [portable verification command](../README.md) from the repository root.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S09 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S09 --browser`.

The original `--record` mode refuses to overwrite existing evidence.

Next, [S10 · The Feedback Loop](../../s10-feedback-loop/README.md) asks whether a single input can keep causing work after external input stops.
