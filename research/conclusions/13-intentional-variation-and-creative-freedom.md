# 13 · The Direction of Predictability

[All conclusions](README.md) · [The Integrity of the Path](06-correctness-and-history.md) · [The Architecture of Expression](09-architecture-of-expression.md)

## Where the question started

A reader ranks three cards `B C A`. The cards arrive `C A B`. A developer can make the final ranking perfectly predictable by always presenting `A B C`. What happened to the reader’s freedom to rank the cards?

## What we can conclude

> **The creative value of predictability lies in what it enables intelligence to change without disturbing what it chooses to preserve.**

> *The predictability of what will remain unchanged can give intelligence the freedom to discover that which was never imagined to be possible.*

The reader should know the ranking will survive. The developer need never predict which ranking the reader will choose. This gives us a design rule.

> **Preserve intentional variation. Eliminate incidental variation.**

> *Amplify the power of intention. Neutralize the effects of interference.*

Try two tests. **Change the request** while keeping the arrivals fixed. Can the reader choose every ranking? **Change the arrivals** while keeping the request fixed. Does the chosen ranking survive? The brief decides which differences matter. In a live feed, arrival order itself might be the information the reader wants.

In [CAPE 01 · One request, six timelines](../../experiments/reliability/01-order/README.md), each card arrives exactly once. Test each of six requests against all six arrival orders. A request is guaranteed only if it succeeds under every arrival order.

| Publication rule | Possible final orders for one request | Rankings guaranteed at the end | Rankings guaranteed in a single publication |
| --- | ---: | ---: | ---: |
| Append each arrival | 6 | 0 | 0 |
| Place each card by rank and republish | 1 | 6 | 0 |
| Sort alphabetically and publish once | 1 | 1 | 1 |
| Collect in request order and publish once | 1 | 6 | 6 |

The last two rules make the published order independent of timing. **Only the collector guarantees every ranking in a single publication.** It can let the reads finish in any order because it retains the position the reader gave each card.

Why count publications? A correct ending can conceal a [broken promise along the way](06-correctness-and-history.md). In [The Search Desk](../../demonstrations/search-desk/README.md#measured-outcomes), two searches fully overlap. With unguarded writes, 840 of 10,080 reply orders end with all four fields current. In every one of those 840 histories, an obsolete reply had already changed the component’s state.

## What can the composer guarantee?

In [The Conductor](../../demonstrations/conductor/README.md#one-intention-six-deliveries), a composer gives the ensemble a new groove, keeps the opening bass line and changes the strings. Each digit in the score names a phrase for one part. Starting from `000000`, the composer sets every part to 1, restores the bass to 0 and sets the strings to 2. The intended score is `111012`.

**Choosing what should remain unchanged is itself a creative decision.** A late ensemble cue can erase that decision.

Each cue arrives exactly once before playback. Here is how the six possible arrival orders divide among the endings.

| Final score | What survives | Apply on arrival | Restore submission order |
| --- | --- | ---: | ---: |
| `111012` | Both exceptions | 2 | 6 |
| `111112` | Strings only | 1 | 0 |
| `111011` | Bass only | 1 | 0 |
| `111111` | Neither | 2 | 0 |

For this fixed program, [Formalism §3, D7](../../FORMALISM.md#3-freedom-and-prediction) measures uncertainty about the final score at submission. Four possible endings give $\log_2 4=2$ bits. One ending gives $\log_2 1=0$ bits. This count assigns no probabilities to the orders.

Could another three-cue program guarantee `111012` on arrival? Any ensemble cue could arrive last and leave every part identical. Without an ensemble cue, changing five parts from the opening takes five individual cues.

### From a possible outcome to a reliable choice

Each of the six parts has four phrases. Excluding the opening leaves a set $G$ of $4^6-1=4{,}095$ alternatives. An ideal planner knows the target and gets a fresh budget $b$ for each. It commits to one program before seeing any arrivals. Each cue costs one operation. Planning and verification are free. Only the final symbolic score counts. We measure creative freedom here by the scores the composer can deliberately and reliably select.

In environment $E$, let $c_E(p)$ be the price of program $p$ and let $S_E(p)$ contain its final scores across **all** delivery orders, including the opening if it occurs. Even the empty program has one ending. The [two sets of targets](../../demonstrations/conductor/README.md#possible-and-reliable-choice) are

```math
\begin{aligned}
P_E(b)&=\{g\in G\mid \exists p,\ c_E(p)\le b,\ g\in S_E(p)\},\\ R_E(b)&=\{g\in G\mid \exists p,\ c_E(p)\le b,\ S_E(p)=\{g\}\}.
\end{aligned}
```

A possible score needs one favorable delivery of an affordable program. A reliable choice needs **one affordable program that succeeds in every delivery order**. Count each target once, however many programs can produce it.

The [frozen comparison](../../demonstrations/conductor/README.md#factorial-comparison) gives these counts at three operations with free ordering.

| Available commands | Possible under either rule | Guaranteed in arrival order | Guaranteed in submission order |
| --- | ---: | ---: | ---: |
| Individual parts | 693 | 693 | 693 |
| Individual parts and ensemble | 1,155 | 696 | 1,155 |

**The composer gained 459 reliable choices without gaining a single new possible score.** Every submission order is a possible arrival order. Conversely, the planner can submit any favorable arrival sequence in that order at the same price.

### Which choices did the composer gain?

Choose one, two or three distinct parts and one of three new phrases per part. Individual cues guarantee $\sum_{j=1}^{3}\binom{6}{j}3^j=693$ scores. One ensemble cue adds three uniform nonzero scores even on arrival. The [remaining scores](../../demonstrations/conductor/README.md#counting-the-four-arms) each combine one nonzero ensemble setting with one or two exceptions.

| Exceptions | How to count the newly reliable scores | Scores |
| --- | --- | ---: |
| One | 3 settings × 6 parts × 3 alternatives | 54 |
| Two | 3 settings × 15 pairs of parts × 9 pairs of alternatives | 405 |

Each exception may restore the opening phrase. At least four of six parts retain the same nonzero setting, so the setting is unique and three individual cues cannot reach the score. For one ensemble cue followed by $k$ exceptions on distinct parts, any subset of the exceptions can arrive before the ensemble cue and be erased. All $2^k$ endings are distinct. Restoring submission order removes exactly $k$ bits of uncertainty for these programs.

[An abstraction](09-architecture-of-expression.md) lets the composer express a shared decision once. Predictable execution protects the exceptions. **The value of predictability depends on the expressive capabilities it protects.**

## How much order is enough?

**Retrospective analysis.** We tested one additional rule after the study. Apply all ensemble cues first, then all individual cues. Keep arrival order within each group. Use the same three-operation budget and charge nothing for reordering.

| Execution rule | Guaranteed scores | Programs with multiple endings |
| --- | ---: | ---: |
| Arrival order | 696 | 12,528 |
| Ensemble first | 1,155 | 6,552 |
| Submission order | 1,155 | 0 |

Each reachable score needs at most one cue per part, with an optional ensemble cue first. The new rule protects all these plans. Timing can still decide between conflicting cues for the same part.

To reproduce the count, enumerate all programs of zero through three cues from the 28 setters, including repetitions. For each program collect the distinct final scores over every permutation of its indexed cues. This gives [22,765 programs and 133,309 deliveries](../../demonstrations/conductor/README.md#reproduce-and-audit) per rule. Count programs with multiple endings separately from the alternative scores guaranteed by at least one program.

We can check **6,552** independently. Under the ensemble-first rule, timing matters exactly when two cues assign different values to the same target. There are seven targets, one per part plus the ensemble. With at most three cues, conflicting ensemble settings always affect at least five parts because only one individual cue can follow them.

- Two conflicting cues give $7\cdot4\cdot3=84$ programs.
- Three cues for one target give $7(4^3-4)=420$ after excluding uniform triples.
- A conflicting pair plus one cue for a different target gives $84\cdot3\cdot24=6{,}048$. The other cue has three possible positions and 24 settings across the six remaining targets.

**Here, every reachable score has a reliable program even though thousands of programs remain unpredictable.** A promise to honor a particular program changes the test. If the composer sets bass to 0 and then deliberately resets the whole ensemble to 1, the ensemble-first rule leaves the bass at 0.

## What would narrow the claim?

[Formalism §3, Theorem T2](../../FORMALISM.md#3-freedom-and-prediction) gives a sufficient test. Hold the goals, starting cases, disturbances, budget and required protections fixed. For each eligible old strategy, find a counterpart for the same goal that the agent can implement using evidence available in time. It must stay authorized and affordable in every case. Its possible consequences must form a nonempty subset of the old ones. Describe consequences the same way on both sides, including any protected history. Every old guarantee then survives. To prove strict growth, also exhibit one goal the new system can guarantee at that budget and the old one cannot.

Both free reordering rules keep the composer’s program affordable. Each possible ending under the new rule was already possible in arrival order. The alphabetical sorter fails this test against the collector. Both give one ending, but for the request `B C A` the sorter replaces the right ending with the wrong one.

Now [charge one operation per ordered batch](../../demonstrations/conductor/README.md#sensitivity--what-if-predictable-execution-has-a-price). At a budget of three, compulsory ordering keeps 156 of the original 696 choices and adds 54, leaving **210**. Optional ordering lets the planner choose per target before delivery, preserving all 696 and adding the same 54 for **750**.

The study’s [post-run comparison at five operations](../../demonstrations/conductor/README.md#3-choosing-when-to-pay-can-outperform-both-fixed-policies) reveals a subtler loss. With the same fee, compulsory ordering raises the count from 3,369 to 3,465. The two rules share 2,829 scores. The net gain of 96 hides **540 lost choices and 636 new ones**.

- `011223` takes five individual cues. Even the best ensemble setting covers only two parts, leaving four corrections. Either way the fee pushes the cost to six.
- `111112` needs six individual cues to guarantee it on arrival. Ordering brings it within reach for three operations, one for the ensemble, one for the exception and one for the fee.

Offering the choice of route before delivery preserves the union of **4,005** scores.

When a guarantee has a price, ask two questions. At the same budget, does every earlier guarantee survive? Which new choices come within reach?

## Who decides what stays uncertain?

*Certainty about what will remain unchanged gives us the freedom to explore what could change.*

A composer might invite a percussionist to improvise while asking the bass player to repeat a phrase exactly. The drummer’s next note can remain a surprise. The composer needs to know that the invitation to improvise leaves the bass line intact.

The study measures the scores an ideal planner can guarantee. It leaves open which plans an agent will discover and how listeners will judge the music. Apply the same test to [three onboarding drafts](../../docs/readme/three-drafts.png). Can the agent invent a layout the tool’s designers never anticipated while preserving every validation rule and leaving the live form untouched?

---

[Evidence and limits](evidence.md#evidence-13) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
