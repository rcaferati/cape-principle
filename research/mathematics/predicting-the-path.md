# The Price of Certainty

[Mathematics](README.md) · [Formalism §3](../../FORMALISM.md#both-halves-of-the-cape-principle) · [The Conductor](../../demonstrations/conductor/README.md) · [Conclusion 06](../conclusions/06-correctness-and-history.md) · [Conclusion 13](../conclusions/13-intentional-variation-and-creative-freedom.md)

> **A composer can know exactly how every instrument will change and still be unable to predict the order of those changes.**

Suppose restoring submission order costs one of three operations. A free alternative gives ensemble cues priority. When the composer needs one predictable sequence of states, paid ordering preserves **135 more scores**. Allow two sequences and the free rule preserves **405 more**. Every delivery must still end on the requested score.

[Follow the paths](certainty/index.html#paths) · [Inspect the reversal](certainty/index.html#reversal) · [Change the forecast](certainty/index.html#properties)

## One score, two paths

Begin at `000000`. Set all six parts to 1, return bass to 0 and set strings to 2. Apply ensemble cues first, keeping arrival order within each group. All six indexed arrival orders deliver `111012`. They produce two paths.

| First individual cue applied | After the ensemble cue | After one exception | Final score |
| --- | --- | --- | --- |
| Bass | `111111` | `111011` | `111012` |
| Strings | `111111` | `111112` | `111012` |

Bass follows `0 → 1 → 0`. Strings follow `0 → 1 → 2`. Both histories are certain. Which instrument changes first after the ensemble cue remains uncertain.

[The original study](../../demonstrations/conductor/README.md#one-intention-six-deliveries) stages edits until playback. It judges the final symbolic score. Here we ask what the composer can predict about the staged edits, for example when preparing an exact replay. Neither intermediate score is a breach of the original brief.

## What must be predictable?

The planner knows the target and commits to one complete program before any arrival. Six tracks have four settings apiece. Excluding the opening leaves $`4^6-1=4{,}095`$ targets. Each cue sets one track or the whole ensemble to a value from 0 through 3. Every indexed cue arrives exactly once. All permutations are possible, even with repeated cues. There are no intermediate decisions or retries.

All four rules use the same 28 setters. Each cue costs one operation. Planning and verification are free. Submission order restores the order the composer wrote, regardless of arrival. In the paid rule, the **mandatory** fee of one operation applies once per nonempty batch, leaving at most two cues at budget three. The other rules allow three cues. The fee buys ordering and creates no additional state in the path.

Make the forecast at submission, with the program and rule known and all arrivals still possible. For a program $w$ under rule $E$, let $C_E(w)$ be its executions over all indexed arrival orders. Write $s(\tau)$ for the final score and $p(\tau)$ for the effect the composer wants to predict. The [joint test](../../FORMALISM.md#both-halves-of-the-cape-principle) counts each target $g$ once if a **single** affordable program meets both requirements.

```math
\forall \tau\in C_E(w),\quad s(\tau)=g,
\qquad
\left|\{p(\tau):\tau\in C_E(w)\}\right|\le L.
```

If $p$ retains only the final score, every successful guarantee already fixes it. A path instead records the **whole score after each applied cue**, including repeated states when a cue changes nothing. Different arrivals giving the same sequence count as one path. The limits $L=1,2,6$ correspond to $0,1,\log_2 6$ bits of support uncertainty. No probabilities are assigned.

For example, set the first part to 1 and the second to 0 on arrival. The two paths are `100000 → 100000` and `000000 → 100000`. Suppressing unchanged states would merge them. Sending the first cue twice instead gives two indexed deliveries but only one path.

[The Integrity of the Path](../conclusions/06-correctness-and-history.md) asks whether each execution respects its commitments. Here we ask how many distinct paths the same program can take across executions. Two paths can both be correct. Even a perfectly predictable path can violate a requirement.

## The exact counts

| Execution rule at budget three | One path | At most two | At most six |
| --- | ---: | ---: | ---: |
| Apply on arrival | 21 | 156 | 696 |
| Ensemble first, free | 75 | 615 | 1,155 |
| Submission order, free | 1,155 | 1,155 | 1,155 |
| Submission order, mandatory fee of one | 210 | 210 | 210 |

**Which scores are these?** Every reachable alternative belongs to one of two disjoint families. A direct score has $k$ nonzero tracks. A score built on a nonzero ensemble setting has $j$ exceptions, each of which may return a track to zero.

```math
|D_k|=\binom{6}{k}3^k\quad(k=1,2,3),
\qquad
|E_j|=3\binom{6}{j}3^j\quad(j=0,1,2).
```

The counts for $D_k$ are 18, 135 and 540. The counts for $E_j$ are 3, 54 and 405. If there is no ensemble cue or the last applied one sets all tracks to zero, at most three parts can end above zero. Otherwise the last ensemble assignment erases earlier work and at most two corrections can follow it. At least four tracks keep its value, making the base unique.

**Apply on arrival.** Any ensemble cue could arrive last. To guarantee a nonuniform target the planner must therefore use individual cues alone. To change $k$ tracks, pick one write of the target value for each. All $k!$ orders of these writes can occur first, before any redundant cues. At the first step where two orders diverge, they change different tracks, producing different states. One write per changed track attains this lower bound. A uniform nonzero score needs only one ensemble cue.

**Ensemble first.** A direct score still needs at least $k!$ paths. Any ensemble stage in a guaranteed program for that score must end at zero, since a nonzero base would survive on at least four tracks. The same permutation argument applies after that stage. For a target with $j$ exceptions, the ensemble stage must end at its unique base. Pick one correction to the target value per exception and apply those first among the individual cues. Their $j!$ orders give distinct paths, even with redundant writes elsewhere. One ensemble cue followed by those corrections attains $j!$, including $0!=1$.

**Submission order.** Each program has a single applied sequence. Free ordering reaches all six classes. With the fee, two cues suffice exactly for $D_1,D_2,E_0,E_1$.

## Why the preferred rule reverses

The set comparisons are stronger than the totals.

- **One path.** Ensemble first guarantees $D_1,E_0,E_1$. Paid ordering keeps every one of those choices and adds $D_2$, the 135 scores with two changed tracks. For `110000`, the first individual write can produce `100000` or `010000`. Restoring submission order fixes which comes first.
- **Two paths.** Ensemble first now keeps every paid choice and adds $E_2$, the 405 scores with two exceptions. The opening example `111012` needs all three cues. The paid route has only two.
- **Six paths.** Ensemble first also admits all 540 scores in $D_3$. No three-cue program has more than six indexed deliveries.

Let $\mathcal E_L$ and $\mathcal O_L$ denote the ensemble-first and paid submission-order sets at path limit $L$. The fee fixes the latter at the same 210 scores for every $L\ge 1$. Hence

```math
\mathcal E_1\subsetneq\mathcal O_1=\mathcal O_2\subsetneq\mathcal E_2.
```

Allowing one bit of uncertainty about the full path reverses the inclusion. Relaxing a limit removes no earlier choice. The minimum path counts are 1, 2 and 6, so limits three through five give the same sets as two. Free submission order covers all 1,155 at every limit. The reversal compares two specific combinations of price and execution rule.

## What must be certain?

Keep the same budget and final test. Require a single possible value of the named property. For the middle column, start each track at 0, record only changes to its value and discard the timing between tracks. Keeping a synchronized sample after every cue would recover the full path.

| Guaranteed scores with zero uncertainty | Final score | Six separate track histories | Full applied path |
| --- | ---: | ---: | ---: |
| Apply on arrival | 696 | 696 | 21 |
| Ensemble first, free | 1,155 | 1,155 | 75 |
| Submission order, free | 1,155 | 1,155 | 1,155 |
| Submission order, mandatory fee of one | 210 | 210 | 210 |

Each reliable target has a witness using the direct writes, one ensemble setting or one ensemble setting with corrections as allowed above. In these witnesses, each track follows a fixed sequence of changes. Only the interleaving can vary. **The value of ordering depends on which differences the composer needs to rule out.**

Under ensemble-first execution, demanding certainty about the global order in addition to each instrument’s changes removes **1,080 choices** at the same budget. If the brief cares only about the separate histories, requiring certainty about their interleaving restricts creative freedom unnecessarily. If an exact replay matters, that interleaving belongs in the forecast.

## When a larger count hides lost choices

Return to the original final-score test. With three operations, optional ordering lets the planner choose the route for each target before delivery. Arrival and paid ordering share the direct scores with one or two changes and the three uniform nonzero scores. The union contains $696+210-156=750$ scores.

At five operations, [the original post-run comparison](../../demonstrations/conductor/README.md#3-choosing-when-to-pay-can-outperform-both-fixed-policies) finds 3,369 scores on arrival and 3,465 with mandatory paid ordering. To identify the sets, let $h$ count nonzero tracks and $f$ be the largest frequency of a nonzero setting. The [original cost laws](../../demonstrations/conductor/README.md#possible-and-reliable-choice) give the tests

```math
\text{Arrival: }h\le5\ \text{or}\ f=6,
\qquad
\text{Paid: }\min(h,7-f)\le4.
```

They share 2,829 scores. Paid ordering loses 540, including `011223`, and gains 636, including `111112`. The net gain of 96 conceals both changes. Choosing the route per target retains the union of 4,005.

## Evidence and limits

[The frozen protocol](../../demonstrations/conductor/PLAN.md) defines the score, cue vocabulary, delivery orders and fee. [Conclusion 13](../conclusions/13-intentional-variation-and-creative-freedom.md#how-much-order-is-enough) introduced the retrospective ensemble-first comparison for final scores. The [referee report](../../docs/attribution.md#research-provenance) *CAPE and the value of keeping choices open*, p. 6, supplied the path comparison and reversal. The minimum-path proofs, exact inclusions and three-property comparison above are follow-up analysis.

Run `python3 -B scripts/predicting_the_path.py` from the repository root for the [independent verification](../../scripts/predicting_the_path.py). The full three-cue search covers $`28+28^2+28^3=22{,}764`$ nonempty programs and $`28+2!\cdot 28^2+3!\cdot 28^3=133{,}308`$ indexed deliveries. The paid rule admits only the first two lengths, with 812 programs and 1,596 deliveries. The original search included one additional empty program and its one empty delivery. It cannot reach an alternative score.

These results describe an ideal planner’s options in this finite model. They measure neither audible differences nor the quality of a composition.
