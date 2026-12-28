# The Conductor

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [13](../../research/conclusions/13-intentional-variation-and-creative-freedom.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/conductor`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 03 · Creative Agency and Predictable Execution*

**[01 · The Studio](index.html)** · **[02 · The Execution Theatre](theatre.html)** · **[03 · The Architecture of Agency](agency.html)**

[Protocol](PLAN.md) · [Predictions](predictions.json) · [Recorded results](results.json) · [Independent verification](verify.py)

You have three commands before the next bar. Give the whole ensemble a new groove, keep the opening bass line and change the strings. Can you guarantee all three decisions survive?

**At a budget of three, restoring submission order adds zero reliable scores with individual commands and 459 with ensemble commands.** The planner, target set and budget stay fixed. The value of a predictable execution rule depends on the creative operations it protects.

## Listen to the problem

Download the folder and open any of the three HTML files in a browser. Each page works offline. Keep the three files together to move between them. Playback starts only on request. Stop or Escape ends it.

1. **[The Studio](index.html)** starts with Composer and delivery 4. Play **Target**, then **Result**. Listen for the bass and strings. Green marks show the intended notes. Red flashes follow the parts you hear, including solos. Use **Replay writes** to see the ensemble cue overwrite two deliberate exceptions. Switch to **D · Conductor** and repeat. Edit any part, change the budget or compare the cheapest possible route with the cheapest guarantee. Over-budget programs are marked as rehearsals.
2. **[The Execution Theatre](theatre.html)** always uses the three-command example for `111012` at zero fee. Play the six rows and compare individual bass or string parts. Restore submission order. The six arrivals remain distinct, yet the effective writes now agree. The top navigation returns you to the settings you brought from the Studio or Agency.
3. **[The Architecture of Agency](agency.html)** maps every alternative score. Disable **Restore order** with ensemble commands enabled. The 459 formerly guaranteed targets in orange now depend on favorable arrivals. Select a point or type all six digits to update the preview. The Studio link opens a guaranteed program whenever it fits the budget and the shortest possible program otherwise. Set a one-operation fee and compare mandatory and optional ordering in the sensitivity grid.

Each cluster fixes the kick, snare and hi-hat. In base-four order the clusters run from left to right, top to bottom. Within each cluster the center and three rings contain 1, 9, 27 and 27 melodic configurations, grouped by the number of bass, piano and string parts changed from the opening. The first center lets you inspect `000000` as a reference. It stays outside the coverage counts. The score field and arrow keys provide alternatives to pointing at small dots. If an edit is incomplete, Escape restores the last selected score.

## One intention, six deliveries

A score is a six-digit string in instrument order. Each digit selects one of four original phrases. Zero plays the opening phrase. The intended score is `111012` and the opening is `000000`. Submit these three cues together.

1. Set all parts to variation 1.
2. Set bass to variation 0.
3. Set strings to variation 2.

Every indexed command arrives exactly once before playback. A and B apply writes in arrival order. C and D restore submission order before applying them. Each system stages edits until the next bar. We judge the final symbolic score. Intermediate states are exposed for explanation.

| Arrival | B · Composer | Lost exceptions | D · Conductor |
| --- | --- | --- | --- |
| 1 → 2 → 3 | `111012` | None | `111012` |
| 1 → 3 → 2 | `111012` | None | `111012` |
| 2 → 1 → 3 | `111112` | Bass | `111012` |
| 2 → 3 → 1 | `111111` | Both | `111012` |
| 3 → 1 → 2 | `111011` | Strings | `111012` |
| 3 → 2 → 1 | `111111` | Both | `111012` |

B has four endings and two exact deliveries. D has one ending and six exact deliveries. The experiment assigns no probabilities to the six orders. With five individual writes B can guarantee this target too, since five parts differ from the opening.

## Factorial comparison

The planner knows the goal and submits one program before observing any delivery. Each command costs one operation. A and C offer 24 individual setters. B and D add four ensemble setters. Every alternative receives a fresh budget. The primary comparison prices ordering at zero.

| System | Ensemble setter | Restore order | Possible | Reliable | Possible only |
| --- | --- | --- | ---: | ---: | ---: |
| A · Individualist | No | No | 693 | 693 | 0 |
| B · Composer | Yes | No | 1,155 | 696 | 459 |
| C · Engineer | No | Yes | 693 | 693 | 0 |
| D · Conductor | Yes | Yes | 1,155 | 1,155 | 0 |

Every system can eventually reach every score reliably. The resource limit changes which creative choices remain available. Even a program with an unstable outcome can target a score for which a different, stable program exists. Count **targets**, once each, after considering every permitted program.

## Mathematical derivation

### Possible and reliable choice

Let $G=\{0,1,2,3\}^6\setminus\{000000\}$, so $|G|=4^6-1=4095$. For environment $E$, program $p$, total price $c_E(p)$ and delivery order $\sigma$ drawn from the allowed permutations $\Sigma(p)$, write $T_E(p,\sigma)$ for the final score. The empty word has one empty delivery.

$$
P_E(b)=\{g\in G:\exists p,\ c_E(p)\le b,\ \exists\sigma\in\Sigma(p),\ T_E(p,\sigma)=g\}
$$

$$
R_E(b)=\{g\in G:\exists p,\ c_E(p)\le b,\ \forall\sigma\in\Sigma(p),\ T_E(p,\sigma)=g\}.
$$

The guarantee must use the **same program across orders**. We report $|P_E|$, $|R_E|$ and $|P_E\setminus R_E|$. In the [CAPE formalism](../../FORMALISM.md#5-effective-intelligence), the budgeted reliable count here corresponds to $K$ and the unpriced counts satisfy $X=R=N$. The ideal planner can select a witnessing program for every affordable target, so $Y=K$ by construction. Choosing, reasoning, verification and sound synthesis are unpriced.

### The minimum prices

For a given target let $h$ count parts differing from zero. Let $f$ be the maximum frequency among the three nonzero values, taking 0 when none occurs. Define

$$
q=\min(h,7-f),\qquad
r=\begin{cases}1&\text{if } f=6,\\ h&\text{otherwise.}\end{cases}
$$

| Price before fees | A | B | C | D |
| --- | ---: | ---: | ---: | ---: |
| Minimum for some delivery | $h$ | $q$ | $h$ | $q$ |
| Minimum for every delivery | $h$ | $r$ | $h$ | $q$ |

**Individual route.** Each changed track needs a write. One write to each changed track costs $h$ and all those actions commute. Repeated writes to the same track can produce timing differences in A, but no shortest witness needs them.

**Ensemble route.** In any realized sequence with ensemble commands, the last applied ensemble assignment erases all previous writes. For a nonzero ensemble value occurring $k$ times in the target, the remaining $6-k$ positions require individual corrections. Setting the ensemble to its most frequent nonzero target value followed by those corrections attains $1+6-f$. Setting the ensemble to zero can only repeat the prepared state. Compare this route against the direct price $h$. D guarantees the resulting price $q$ because it preserves the intended order. B can realize it on a favorable delivery.

**Unordered guarantee.** For B, place any ensemble command last. The result is uniform. Therefore a nonuniform target needs an entirely individual program for a guarantee. A nonzero uniform target needs one ensemble command. These lower bounds give $r$.

Together these arguments justify the reduced search through six operations. They also explain why the gap depends on the particular target. In `111012`, $h=5$ and $f=4$, giving $q=3$ and $r=5$.

### Counting the four arms

For individual commands, select $k$ changed tracks and one of three nonzero values per track. At budget three,

$$
|R_A|=|R_C|=\sum_{k=1}^3\binom6k3^k=18+135+540=693.
$$

The ensemble route can afford a nonzero base and at most two exceptions. This yields

$$
3\sum_{j=0}^2\binom6j3^j=3(1+18+135)=462.
$$

At least four positions retain the base. Two distinct bases cannot each appear four times in six slots. No score in this family has three or fewer nonzero parts. Thus the three base families are disjoint from one another and from the individual family at this budget. B guarantees only the three uniform additions. D guarantees all 462. The other $3(18+135)=459$ scores are exactly those requiring at least one preserved exception.

At larger budgets those simple sums can overlap. For all budgets group scores by counts $(n_0,n_1,n_2,n_3)$ summing to six, weight each profile by $6!/\prod_v n_v!$, and include it once when the relevant minimum fits. Exclude the all-zero profile. This independently yields the following reliable counts at zero fee.

| Budget | A | B | C | D | Interaction |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | 18 | 21 | 18 | 21 | 0 |
| 2 | 153 | 156 | 153 | 210 | 54 |
| 3 | 693 | 696 | 693 | 1,155 | 459 |
| 4 | 1,908 | 1,911 | 1,908 | 3,465 | 1,554 |
| 5 | 3,366 | 3,369 | 3,366 | 4,095 | 726 |
| 6 | 4,095 | 4,095 | 4,095 | 4,095 | 0 |

Ordering has its largest absolute gain at four operations on this grid. At six the individual route already covers every target. Ordering can still shorten a program when coverage is saturated.

### What the interaction measures

Write $A,B,C,D$ for the four reliable counts. At three operations and zero fee,

$$
I=(D-B)-(C-A)=1155-696-693+693=459.
$$

The expressive change alone adds $B-A=3$. Ordering alone adds $C-A=0$. The joint change adds $D-A=462$. The additive interaction accounts for $459/462=99.35\%$ of that baseline-to-joint increase. This ratio is specific to the selected counts, baseline and budget. It is neither a success probability nor an estimate of the contribution of predictability in general.

## Sensitivity · What if predictable execution has a price?

Charge $s$ operations once per nonempty ordered batch. The opening requires no commands. For every alternative score, mandatory ordering changes C’s reliable price to $h+s$ and D’s to $q+s$. Optional ordering lets the planner choose between an unordered and ordered route **before** delivery. C then costs $h$ and D costs $\min(r,q+s)$ for a guarantee. For possible scores, optional D can always take the free unordered route for $q$.

Optional coverage counts the union of the two affordable target sets. Taking the larger count alone gives the right answer exactly when one set contains the other. Otherwise each route can guarantee some scores that the other cannot.

| Fee at budget 3 | Mandatory C | Mandatory D | Optional C | Optional D | Mandatory D minus B | Optional D minus B |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 693 | 1,155 | 693 | 1,155 | +459 | +459 |
| 1 | 153 | 210 | 693 | 750 | −486 | +54 |
| 2 | 18 | 21 | 693 | 696 | −675 | 0 |
| 3 | 0 | 0 | 693 | 696 | −696 | 0 |

**One fee changes the design decision.** At budget three with fee one, mandatory D keeps 156 of B’s choices and gains 54 one-exception arrangements. It loses 540 three-track arrangements, leaving 210. Optional D keeps B’s entire 696 and adds those 54, reaching 750. The planner exercises discretion over when to pay for predictability.

**Interaction and net benefit answer different questions.** Mandatory ordering at fee one still has positive interaction $210-696-153+693=54$, even though D trails B by 486. The interaction compares two *changes*. The deployment decision should compare the actual available systems and their prices. At a budget of five, the same one-operation mandatory fee gives D 3,465 versus B 3,369, a gain of 96. The [interactive grid](agency.html) displays D minus B separately from the interaction for all budgets and both fee policies.

For a particular target with $q<r$, ordering uniquely makes a guarantee affordable when $q+s\le b<r$. This condition is the practical design test. Ask which intentions cross the budget boundary and which already have a cheaper reliable route.

## After the freeze · Three observations across budgets

We derived these observations during review from the frozen cost laws and [recorded curves](results.json). The [additional tests](conductor.test.mjs) check them separately from the original predictions.

### 1. Ordering can lower the price of a guarantee

With no fee, D saves $r(g)-q(g)$ operations over B for score $g$. Grouping the 4,095 alternatives by this difference gives the distribution below.

| Operations saved per score | 0 | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Distinct scores | 2,406 | 855 | 600 | 198 | 36 |

Ordering lowers the price for **1,689 distinct scores** (41.25%). Of those, 459 move within reach at a budget of three. If we request each alternative once from the opening, the minimum total cost falls from 18,417 to 15,624 operations. The savings are $855+2(600)+3(198)+4(36)=2{,}793$ operations.

### 2. The area between the coverage curves measures total savings

Each score contributes one additional reliable choice at exactly the integer budgets $q(g)\le b<r(g)$. There are $r(g)-q(g)$ such budgets because $q(g)\le r(g)\le6$. Counting the same pairs of scores and budgets in either order gives

$$
\sum_{b=0}^{6}\bigl(|R_D(b)|-|R_B(b)|\bigr)
=\sum_{g\in G}\bigl(r(g)-q(g)\bigr)
=2{,}793.
$$

The nonzero differences in the coverage table sum to $54+459+1{,}554+726=2{,}793$. This discrete area counts a score once for **each operation saved**. Counting distinct scores instead gives 1,689.

### 3. Choosing when to pay can outperform both fixed policies

Let $U$ be the scores B can guarantee at budget $b$ and $O$ those D can guarantee with mandatory fee $s$. The planner knows the target before choosing a route, so optional D guarantees $U\cup O$. Its advantage over the better fixed count is

$$
|U\cup O|-\max(|U|,|O|)
=\min(|U\setminus O|,|O\setminus U|).
$$

The shared scores cancel in this comparison. Both exclusive sets are nonempty in **six of the 28 settings**. With a fee of one, optional ordering wins at budgets 3, 4 and 5. A fee of two narrows that advantage to budgets 4 and 5. At a fee of three, only budget 5 qualifies.

At budget five and fee one, B guarantees 3,369 scores and mandatory D guarantees 3,465. They share 2,829. Choosing a route per score preserves the 540 exclusive to B and the 636 exclusive to mandatory D, bringing optional D to **4,005 guaranteed scores**. The planner must choose before any delivery arrives.

## Evidence and limits

The [Search Desk](../search-desk/README.md) examines timing with a fixed request. The [Pattern Foundry](../pattern-foundry/README.md) examines which intentions fit a budget under deterministic execution. Here those dimensions interact. **Predictability can unlock creative choices by protecting intentional exceptions to a shared operation.**

The example is deliberately constructed. It tests an optimal planner, symbolic arrangements and one type of delivery uncertainty. It says nothing about perceived musical quality, how often adverse arrivals occur in production, whether an actual agent will find the best strategy, or the magnitude of the broader Effective Intelligence Hypothesis. Hardware latency and playback timing are outside the model.

## Reproduce and audit

The [freeze manifest](freeze.sha256) covers the plan, numeric predictions, execution model, collector and lock code. The [local seal](lock.json) was recorded at 2026-12-23 16:47:07.880 UTC. [Collection began](run-start.json) at 16:47:12.086 UTC. The [receipt](receipt.json) records the result digest and zero discrepancies. These local records do not provide independent timestamp attestation.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

The [collector](run.mjs) exhausts all words of lengths zero through three, with repeated writes, zeros and all indexed permutations. With vocabulary size $v$ it visits $\sum_{j=0}^3 v^j$ programs and $\sum_{j=0}^3 v^j j!$ program–delivery pairs. These counts include the empty program. Target coverage excludes the opening.

| Arm | Programs | Program–delivery pairs | Programs with one ending |
| --- | ---: | ---: | ---: |
| A | 14,425 | 84,121 | 9,673 |
| B | 22,765 | 133,309 | 10,237 |
| C | 14,425 | 84,121 | 14,425 |
| D | 22,765 | 133,309 | 22,765 |
| Total | 74,380 | 434,860 | 57,100 |

The [transition model](conductor.mjs) also checks all delivery orders of the reduced witnesses through six operations. Each digest covers 4,096 unsigned one-byte prices in ascending base-four order, including the zero-cost opening. The [Python audit](verify.py) derives costs independently from last-writer conflicts and profile multiplicities. It checks all eight indexed price vectors, raw counts, 56 base coverage counts, 224 sensitivity counts, examples, predictions and chronology. [Negative controls](test_verify.py) challenge the evidence. [Transition tests](conductor.test.mjs) and [planner tests](plans.test.mjs) check the concrete programs, delivery histories, prices, fee choices and map addresses.

The [local synthesizer](audio.mjs) uses 24 original phrases, seeded percussion and stereo instruments at 96 BPM. [Audio tests](audio.test.mjs) exercise signal differences, headroom, determinism, cancellation and completion. Browser QA samples both channels from 29 Web Audio source buffers in a muted browser and checks the flashes against the preview and solo selections. This verifies routing and signal generation without changing system volume or assessing the music by ear.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/conductor
```

For the commands below, run `cd demonstrations/conductor` from the repository root first.

Use `node pack.mjs --build` to reproduce the three offline pages. [Browser QA](check-pages.mjs) is optional. Run `node check-pages.mjs` with an existing Playwright installation and local Chromium. Set `PLAYWRIGHT_ENTRY` to the Playwright module entry and `CHROME_PATH` to an executable if needed. It checks 20 viewport widths per view, pointer accuracy at 320 pixels, score edits, playback, navigation and 917,280 map classifications across the 224 configurations. The [repository replay](../../scripts/replay.mjs) needs no browser.
