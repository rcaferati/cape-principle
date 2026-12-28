# A1 · The tempting shortcut

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/counterexamples/a1-constraint` from the repository root. This uses the recorded inputs and checks the result offline.

[Replay a decision](index.html) · [Frozen protocol](FREEZE.md) · [Verified results](results.json) · [Research program](../../../../docs/series/adversarial/README.md)

**Decision. Reject universal non-harm for the one-move card planner. Keep the wider recommendation open.** Removing a genuine capability improves verified completion by **1/600** of requests at the frozen 80/20 mix. Looking two moves ahead reverses the ranking. The restricted interface loses in the second family at both depths. No primary result clears the five-point threshold in the opposing direction.

## How the planner gets trapped

Start at `ABCD`, plain. Ask for `BCDA`, plain. One point is awarded for each letter in the right place and one for the correct status. Use the fixed priority `2571346` with slot numbers defined below. At the first decision, the best visible score is two. Reversing the row puts C and A in place, but also turns on featured status. A swap can put one letter in place and preserve the correct status. The tie is decisive.

| Decision | Restricted | Open |
| --- | --- | --- |
| 1 | Swap positions 1, 2 → BACD plain | Reverse → DCBA featured |
| 2 | Swap 2, 4 → BDCA plain | Swap 1, 3 → BCDA featured |
| 3 | Swap 2, 3 → BCDA plain | Stop. Every edit would lower the local score. |
| Audit | Success in four calls | Wrong status in three calls |

Both paid for 21 availability checks and 21 candidate evaluations. The shortcut makes a real difference in the opposite direction too. Ask for `DCBA` featured. One reversal completes it, and no amount of swapping can do so. The first Open-only winner in the frozen alphabetical enumeration is `ACDB` featured at priority `1237456`. Select **Shortcut helps** to replay that case.

## What stayed fixed

The [study plan](FREEZE.md) preceded scored runs. The program used no calibration runs on the four-card or four-switch families. Cards were evaluated first, then the reserved switch family, without retuning. Every comparison starts from the same state, goal and priority. Each edit is deterministic and immediately visible. The archive mark is read-only. There are no disturbances, repeated trials, paid services or model calls.

- Cards start `ABCD-`. Slots 1–6 swap positions 12, 13, 14, 23, 24 and 34. Slot 7 reverses all cards and flips status. There are 48 exact goals and 5,040 priorities.
- Switches start `0000-`. Slots 1–4 flip individual bits. Slot 5 complements all four bits and flips mode. There are 32 exact goals and 120 priorities. A plus sign denotes featured mode and a minus sign denotes plain.
- The restricted arm masks the last slot. The open arm enables it. A control replaces the slot with a duplicate of command 1. An additional policy on the open arm deliberately ignores the shortcut after inspection. Every old primitive keeps its effect, position and price.
- Each priority permutation orders all slots for the entire trial. Relabeling cards commutes with every swap and reversal. Permuting switch names and the corresponding slots preserves all choices, with the duplicate always referring to the same named primitive for a pure relabeling. Thus we normalize labels to the initial order. Tests check all card relabelings and a physical switch rotation across goals.

Let $q(x,g)$ count matching coordinates including status. At horizon $h$, select the highest-scoring endpoint over plans of lengths one through $\min(h,r)$ with $r$ edits left. Break ties in favor of shorter paths and then lexicographic priority. Only a strict improvement over the current score can justify a path. Execute its first edit, forget the plan and recompute. Stop on success, no improvement or the third edit. Always charge a final audit.

Each decision charges $\sum_{j=1}^{\min(h,r)}m^j$ checks and as many evaluations for $m$ slots, including unavailable and padded branches. The largest possible one-step search costs 21 evaluations on cards and 15 on switches. At depth two, the caps rise to 119 and 65. The search budget is the same for every arm at a given depth. Each planner needs the current state, goal, fixed order, remaining allowance and up to two indices for its best plan plus candidate scratch. No prior runs or future observations enter a decision. The simulator caches equivalent local decisions across runs to accelerate enumeration and charges each trial for the complete scan. No training work is charged because there is no learning.

## Joint results

At featured demand $p=1/5$, weight targets uniformly within each status and average all priorities uniformly. Each cell is a percentage of that entire workload, including requests the restricted arm can never reach. Differences are in percentage points, restricted minus open.

| Family | Horizon | Both pass | Restricted only | Open only | Both fail | Restricted | Open | Difference |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cards | 1 | 74 | 6 | 5.833 | 14.167 | 80 | 79.833 | **+0.167** |
| Cards | 2 | 73.333 | 6.667 | 8.056 | 11.944 | 80 | 81.389 | −1.389 |
| Switches | 1 | 70 | 5 | 8.75 | 16.25 | 75 | 78.75 | −3.75 |
| Switches | 2 | 67 | 8 | 10.75 | 14.25 | 75 | 77.75 | −2.75 |

There were zero unsafe transitions in the simulator. The paired gain is a difference in success, with **identical allowances and unequal consumption**. Counts in parentheses below give average candidate evaluations per attempt. Every evaluation includes a corresponding availability check.

| Family | Horizon | Restricted calls (evaluations) | Open calls (evaluations) | Worst restricted score over priorities | Worst open score |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cards | 1 | 2.917 (14.47) | 2.832 (14.12) | 80% | 74.167% |
| Cards | 2 | 2.917 (98.99) | 2.847 (98.23) | 80% | 72.5% |
| Switches | 1 | 2.938 (10.38) | 2.738 (9.75) | 75% | 68.75% |
| Switches | 2 | 2.938 (52.56) | 2.728 (51.63) | 75% | 68.75% |

The duplicate and voluntary-ignore controls match restricted success at each depth and target. A real option can divert this planner. Neither menu displacement nor a compulsory extra read is needed. A planner that filters the option voluntarily already has a way to avoid that diversion.

## Where the answer changes

Let $d_0,d_1$ be restricted minus open success within the plain and featured groups. Then

$$
\Delta(p)=(1-p)d_0+p d_1,\qquad p^*=\frac{d_0}{d_0-d_1}.
$$

Each family has $d_0>0$ and $d_1<0$. At $p^*$ the two interfaces tie. Below this weight restriction wins.

| Family | Horizon | $d_0$ | $d_1$ | Tie | Difference at 50% | Difference at 80% |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cards | 1 | 3/40 | −7/24 | 9/44 ≈ 20.45% | −10.833 pp | −21.833 pp |
| Cards | 2 | 1/12 | −29/72 | 6/35 ≈ 17.14% | −15.972 pp | −30.556 pp |
| Switches | 1 | 1/16 | −7/16 | 1/8 = 12.5% | −18.75 pp | −33.75 pp |
| Switches | 2 | 1/10 | −43/80 | 8/51 ≈ 15.69% | −21.875 pp | −41 pp |

**Sensitivity derived after scoring.** All four favor restriction when featured demand falls below 12.5%. They would all meet a five-point gain at demand of 2.5% or less. This describes a specialized workload and cannot replace the frozen 20% comparison.

**Priority also matters.** With one-step cards at 20%, Open wins **3,744 of 5,040** priority orders. Restricted wins just 1,296, but wins by more when it does. A post hoc grouping by shortcut position gives Open 74.167% when the shortcut wins every tie and 80.833% when it loses every tie. The two-step equivalents are 74.722% and 88.056%. Prioritizing old commands could preserve the extra capability without sacrificing the original workload. This is a design lead from the sweep, pending confirmation outside it.

## The optimum and why it matters

Every restricted plan still exists on Open. For a card goal $g$ with flag $b$ the shortest Open length is $b+4-c$, where $c$ counts the permutation cycles from `ABCD` for plain or `DCBA` for featured to the requested order. Conjugating a transposition by reversal gives another transposition. Move all reversals to the beginning of a plan, cancel pairs, then sort the remaining cycles. For switches the analogous formula is $b$ plus the Hamming distance from `0000` or `1111`. Global complementation commutes with individual flips.

The exact reference fits 24 of 48 card goals when restricted and 42 when open. At 20% featured demand these give **80% and 95%**. For switches the figures are 15 of 32 and 26 of 32, or **75% and 88.75%**. The reference is an external feasibility bound with unlimited planning. The agent never receives it. The one-step reversal therefore concerns realized decisions under a specified heuristic. It does not contradict policy inclusion or demonstrate general advantages for constraints.

## Verification and reproduction

The [model](model.js) scans local successors and caches tied first actions. Its separate exact bound uses breadth-first search. The [verifier](verify.mjs) generates all priority orders by insertion, independently enumerates short paths through position maps and bit masks, filters endpoints, ranks the surviving path tuples, reconstructs every visited state and checks every audit and charge. It verifies reference paths against the formulas above. Tests inject a swapped identity, omitted charge, forbidden second step of lookahead, leaked oracle result and a damaged archive. There is no hidden random future in this task, so the leakage test specifically enforces the policy’s information boundary.

Across both families the checker replayed **1,966,080 traces** and **4,443,120 decisions** accounting for **117,341,160 candidate slots**. These are exact enumerations, with no inference about how often a particular priority arises in real use.

Use the [portable verification command](../README.md) from the repository root.
