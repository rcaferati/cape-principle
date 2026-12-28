# 04 · The Power and Burden of Complexity

[All conclusions](README.md) · [Two kinds of complexity](../concepts/README.md#available-versus-required-complexity) · [The Intelligence of Forgetting](03-better-representations.md)

## Where the question started

If a system must support twice as many distinct behaviors, must each decision become twice as difficult? Consider a display that must update immediately whenever a newer revision arrives. Suppressing all intermediate updates would simplify the program at the expense of the reader.

## What we can conclude

> **The number of distinct behaviors a system supports can grow exponentially while the number of comparisons required per decision remains bounded.**

In the display example, arrival order determines which sequence the system must produce. In [The Printing House](#how-much-must-the-editor-specify), the editor chooses an edition. Only the second example measures the editor’s freedom to choose.

## How a single comparison preserves every required sequence

In [S03 · The Growing Repository](../field-notes/studies.md#s03), each revision from 1 to $r$ arrives once. A correct display publishes each new high. For example, arrivals `2, 1, 4, 3` require the visible updates `2, 4`.

Every valid publication sequence ends with $r$. Any subset of the $r-1$ smaller revisions can precede it in increasing order. To realize that sequence, deliver the chosen revisions in order, then $r$, then all remaining revisions. Each subset gives a different sequence.

$$
\text{Arrival orders}=r!,\qquad
\text{Required publication sequences}=2^{r-1}.
$$

The sequence count grows exponentially. The minimum number of bits needed to distinguish the sequences with a fixed-length code grows linearly, as $\log_2(2^{r-1})=r-1$.

At seven revisions, all 5,040 orders together require 64 distinct sequences. Publishing every arrival gets only one order entirely right. Waiting for revision 7 gets all endings right but only 720 complete histories. Comparing each arrival with the current maximum handles all 5,040.

The rule costs one comparison per arrival and $r$ comparisons overall when starting from zero. Storing a value from 0 through $r$ takes $\lceil\log_2(r+1)\rceil$ bits in a fixed-width field. The bound counts comparisons. Comparing arbitrarily large identifiers can itself cost more as their bit length grows.

## How much must the editor specify?

The distinction suggests a design principle for interfaces that support many meaningful choices.

> **Maximize the freedom of intelligence to express complexity while minimizing the burden required to manage it.**

> *The value of a language lies in the relationship between the complexity it allows intelligence to express and the complexity it requires intelligence to manage.*

In [The Printing House](../../demonstrations/printing-house/README.md#four-presses-two-independent-decisions), the editor needs to correct the year and leave six approved borders untouched. The butterfly on Plate IV has a border of its own.

| Press | Borders per plate | Editions at a fixed year | Values to correct the year |
| --- | ---: | ---: | ---: |
| A · Replace | 2 | 64 | 7 |
| B · Patch | 2 | 64 | 1 |
| C · Replace | 8 | 262,144 | 7 |
| D · Patch | 8 | 262,144 | 1 |

Choose one of $q$ borders independently for each of $n$ labelled plates. At a fixed year this gives $q^n$ editions. Including the year gives $n+1$ editable fields. If $k$ fields must change, the minimum number of values per submission depends on the press.

$$
E(q,n)=q^n,\qquad W_{\mathrm{replace}}=n+1,\qquad W_{\mathrm{patch}}=k.
$$

**C and D offer the same choices.** Replacement requires every field. A patch retains omitted fields, so naming exactly the changes suffices. For the year alone, D takes one value. When every field changes, both presses require all seven.

What a language allows intelligence to leave unsaid can be as important as what it allows intelligence to express.

**B and D accept the same correction.** Widening the palette gives D 4,096 times as many editions. The starting borders and their identifiers stay the same, so every target B could produce still needs exactly the same number of assignments on D. D also lets the editor choose border 7 for the butterfly, an option B lacks. With a budget of two assignments, one for the year and one for an optional border change, the [post-run count](../../demonstrations/printing-house/README.md#1-how-many-intentions-fit-the-assignment-budget) rises from 7 editions to 43.

Assignments count supplied values. A patch also carries field indices and a revision number. Under the study’s encoding, [52 of the 78 patches that saved assignments sent more bytes](../../demonstrations/printing-house/README.md#2-fewer-assignments-can-mean-more-bytes). The press may still have to [verify every plate](../../demonstrations/printing-house/README.md#what-work-moves-into-the-press).

### How can the average rise if every old request costs the same?

**Retrospective calculation.** Require the year correction and draw a target uniformly from each press’s own set of editions. Each border differs from the approved one with probability $1-1/q$. The mean number of patch assignments is

$$
\mathbb{E}[W_{\mathrm{patch}}]=1+n\left(1-\frac{1}{q}\right).
$$

At six plates the mean rises from 4 on B to 6.25 on D, an increase of 56.25%. The two averages describe different hypothetical workloads. Restrict D to B’s original 64 equally weighted targets and its mean is also 4. **Compare the same requests before attributing a cost increase to the interface.**

## What the designer can choose

In the offline replay of [F03 · The Composition](../field-notes/studies.md#f03), a designer selects one card in a grid, moves its illustration left and gives its title red italics. Grids of 1 to 20 cards yield 210 possible briefs.

With a budget of 512 drawing-program tokens per brief, a loop with one optional exception delivered all 210. The fixed loop lacked an override and delivered none. Explicit drawing commands delivered 10.

At 20 cards the flexible loop used **485 tokens** and the explicit program used **1,917**. For each featured brief, both produced identical pixels and the same 127 editable layers. For one ordinary card, explicit commands were cheaper at 185 tokens against 251 for the flexible loop.

These counts measure the source text needed to express each brief. Rendering still requires drawing the cards. Which patterns can an interface absorb while keeping every meaningful exception [within reach](09-architecture-of-expression.md)?

---

[Evidence and limits](evidence.md#evidence-04) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
