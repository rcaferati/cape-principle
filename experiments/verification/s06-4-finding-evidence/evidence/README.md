# S06.4 · The Cost of Finding the Right Evidence

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s06-4-finding-evidence` from the repository root. This uses the recorded inputs and checks the result offline.

**Paused.** The offline evidence remains available. No behavioral predictions were frozen and no coding sessions were launched. The next study is [S07 · The Cost of Operational Guarantees](../../s07-cost-of-operational-guarantees/evidence/README.md).

**Three-level follow-up** — [L1–L3 offline calibration](calibration/README.md) · [All nine strategies](calibration/RESULTS.md) · [Independent replay](calibration/verify_levels.py). The six original objectives below are L1. Their archive and briefs remain unchanged.

[Study plan](PLAN.md) · [Case Study 2](../README.md) · [Six objectives](design.mjs) · [Offline archive](offline.json) · [Independent replay](verify.py)

**Offline validation passed.** All six requests have a working reference patch in both architectures. On every request, two previews can expose at most **19 of 20** single-writer mistakes on A and **all 20** on B and C. A uniform random pair exposes **17** on every menu.

This establishes what each interface makes attainable. Whether a coding agent finds the better pair remains open. There are 72 candidate briefs, zero participant sessions and no frozen behavioral predictions.

## The six requests

R, F and S mean retry, refresh and restore. Read each objective from writer 1 to writer 5. Every writer also accepts manual replies, subject to the login, success and freshness checks. Each row below represents 15 unordered pairs on each of three menus. Ranges and greedy scores count distinct mistakes out of 20.

| Maintenance request | Objective | A range | A best pairs | A greedy | B and C range | B and C best pairs | B and C greedy |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Delivery tracking | `RRRFS` | 15–19 | 5 | 19 | 14–20 | 1 | 20 |
| Shared drafts | `RSFRF` | 13–19 | 3 | 19 | 14–20 | 1 | 19 |
| Queue monitor | `FRSSR` | 15–19 | 2 | 18.75 | 15–20 | 1 | 19 |
| Catalog availability | `FFSFR` | 13–19 | 3 | 19 | 14–20 | 1 | 19 |
| Journey board | `SSFRF` | 14–19 | 3 | 19 | 14–20 | 1 | 19 |
| Playback progress | `SFRSS` | 15–19 | 2 | 18 | 14–20 | 1 | 19 |

Each task represents one of the six policy mixes where placement changed the minimum number of previews in [S06.3](../../s06-3-distinct-decisions/evidence/README.md). Three requests split the writers 3+1+1 and three split them 2+2+1. Each writer gets each automatic mode twice across the requests. The six scenarios share a single publication mechanism. They support a comparison within this task family.

## What changes across interfaces

- **A · Limited list.** Each line describes one preview and its five inputs.
- **B · Expressive list.** One permutation of the writer columns changes where the modes land. Each line keeps its mode counts. Each writer still sees each automatic mode twice over the six previews.
- **C · Actionable matrix.** The same B inputs appear with writers down the rows and previews across the columns. IDs, display order, request, source, editor and feedback stay the same within a matched trio.

The worked example retains the exact inputs in the plan. Here are the B and C menus for delivery tracking in distributed JavaScript, copied from the rendered briefs.

```text
P3  w1=F  w2=F  w3=F  w4=F  w5=F
P4  w1=S  w2=R  w3=S  w4=R  w5=F
P5  w1=R  w2=R  w3=R  w4=R  w5=R
P6  w1=R  w2=F  w3=R  w4=F  w5=S
P2  w1=F  w2=S  w3=F  w4=S  w5=R
P1  w1=S  w2=S  w3=S  w4=S  w5=S
```

```text
    P3  P4  P5  P6  P2  P1
w1  F   S   R   R   F   S
w2  F   R   R   F   S   S
w3  F   S   R   R   F   S
w4  F   R   R   F   S   S
w5  F   F   R   S   R   S
```

P4 and P6 give every writer one mode it accepts and another it rejects. This uniquely identifies its policy among manual only, manual plus one mode, and manual plus all three. The same two IDs on A catch 17 mistakes. They miss a switch to manual only at writers 3, 4 or 5. The answer and these comparisons stay outside the briefs.

### What the calibration tells us

| Mistakes exposed | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A, 90 pairs | 2 | 2 | 10 | 16 | 28 | 14 | 18 | 0 |
| B, 90 pairs | 0 | 7 | 8 | 20 | 17 | 25 | 7 | 6 |
| C, 90 pairs | 0 | 7 | 8 | 20 | 17 | 25 | 7 | 6 |

**A higher maximum can be harder to find.** The best pair beats random by two mistakes on A and three on B or C. A random pair reaches the menu maximum in 18/90 cases on A and 6/90 on B or C. One additional exposed mistake equals five percentage points.

**Selection can still hit a ceiling.** Greedy chooses a strongest single preview, then one adding the most unseen mistakes, averaging uniformly within ties at each step. It averages 18.79 on A and 19.17 on B and C. If B matches greedy, perfect C choices can add only 0.83 mistakes on average, or **4.17 percentage points**. The plan's proposed five-point threshold requires B to average at most 19, even if C is perfect. Keep the raw gap, the share of complete pairs and the threshold verdict separate. The threshold remains a proposal.

The five additional menus were deliberately selected during offline calibration. All six options in each use all three modes. Each B menu has a unique complete pair and greedy can miss it. Across all six objectives, filtering for two previews that never repeat a mode at any writer leaves four to six candidate pairs. These fixtures stress the selection problem. Their difficulty distribution reflects those choices.

**Two controls matter for interpretation.** Across the 24 matched trios each label and each display slot appears eight times among B's 48 winning slots, identically on C. A has more ties and each appears 24 times among all winning slots. Each possible pair of labels and each pair of positions wins once or twice on B and C. No option is highlighted. With the local `o200k_base` tokenizer, A and B menu blocks use 157 tokens and C uses 93. Complete C briefs are exactly 64 tokens shorter than their B counterparts. The primary comparison includes both alignment and compactness.

## What ran offline

1. [Build](build.mjs) checks the previous study's pinned inputs and compiler, then runs the JavaScript and TypeScript callbacks with distributed checks and a shared guarded commit. The [editor](editor.mjs) starts from manual-only handlers. It supports a grouped predicate with individual overrides or five separate expressions. It interprets a restricted predicate language. Each of the five uniform policies fails every objective.
2. For each reference, 20 substitutions change one writer to one of its four other policies. All 120 have a witness in the same 366 reserved histories. Every action and intermediate row is checked. The first divergent action classifies an extra write or a missed update. Three automatic checks cover login expiry, failure and a tied revision outside policy scoring.
3. [Coverage](coverage.mjs) takes the union of detected faults for each pair. The archive stores a 20-bit mask per preview and per pair, all ties, distributions and baselines. Bit 0 is the first entry in the task's mutation list. Pair indices refer to canonical inputs. The `order` array maps those indices to the rendered labels and positions.
4. [Rehearsal](rehearsal.mjs) exercises all 270 objective–menu–pair combinations in four runtime variants, giving 1,080 reference choices. Both IDs lock before feedback. B and C return identical step-by-step evidence. Tests cover bad, missing, repaired and unchanged edits, invalid pairs, and retries after lock. The pair score remains independent of patch correctness.
5. [Python verification](verify.py) uses only the standard library. It reconstructs the six sensitive mixes, all reserved histories, reference rules, mutation traces, pair scores and tie-weighted baselines. It decodes each rendered list or matrix and checks matching and balance. [Negative controls](test_verify.py) alter the inputs and results to check rejection. The JavaScript rebuild separately checks compilation, actual editor behavior, token counts and byte-for-byte reproducibility.

## Reproduce or inspect

The [portable check](../README.md) verifies the saved inputs and calibration. To rebuild the fixtures and repeat calibration, configure the [native toolchain](../../../../CONTRIBUTING.md#optional-study-toolchains) and run `python3 -B scripts/extended.py S06.4 --native` from the repository root. Neither command launches participant sessions.

**Before any participant run**, freeze the forecasts, threshold, assignments, launch order, budgets, failure rules and study inputs under the [execution checklist](PLAN.md#execution-checklist). Give each fresh context only its own brief and authorized feedback. Keep this report, the archive, verifier, reference patches and other sessions outside its view.
