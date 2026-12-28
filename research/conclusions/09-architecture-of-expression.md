# 09 · The Architecture of Expression

[All conclusions](README.md) · [F10 · The Design Session](../field-notes/studies.md#f10) · [F13 · The Creative Session](../field-notes/studies.md#f13) · [S06.1 · The Maintenance Task](../field-notes/studies.md#s061)

## Where the question started

How many decisions does it take to change the typography of a hundred headings? A designer might choose one typeface for the whole document. Another might review each heading separately and happen to choose the same face every time. A third might have no choice because the editor enforces a single style.

The pages look identical. Ask each designer to change the opening heading alone. Which editors allow it, and what does it cost?

## What we can conclude

> **An abstraction should reduce operational complexity without reducing expressive freedom.**

> *Make repetition unnecessary without making uniformity compulsory. The extraordinary must remain possible even when the ordinary becomes effortless.*

For repeated edits, we can apply this directly.

> **A shared decision should need to be expressed only once, however many places it applies.**

The designer must still be able to identify the group and make exceptions wherever the brief requires them. The editor may still have to [apply and check every change](04-expressive-and-operational-complexity.md#how-much-must-the-editor-specify).

## One rule and an exception

Suppose the opening heading should keep its original typeface. Writing each of $n$ settings explicitly costs $a$ per setting. Naming the group and its default costs $g$. Identifying and describing each of the $e$ exceptions costs $c$, with $0\le e\le n$. If both descriptions deliver the same result under the same safeguards and choosing between them is free, the cheaper of the two costs

```math
L(n,e)=\min\{na,\ g+ec\}.
```

For fixed costs and $c\gt 0$, grouping saves work exactly when

$$
e<\frac{na-g}{c}.
$$

At equality the costs tie. If the designer has to list every heading to identify the group, $g$ itself grows with $n$. A single command can still be a long description.

### When can three exceptions cost less than two?

For an intention $x$, consider a finite, nonempty set $D(x)$ of permitted defaults. Each can express $x$ with suitable overrides. Write $P_d(x)$ for the cost of the complete description using default $d$. If we know the costs and can choose freely, the shortest available description among these and the explicit one costs

```math
L^*(x)=\min\left\{C_{\mathrm{explicit}}(x),\ \min_{d\in D(x)}P_d(x)\right\}.
```

With additive costs, $P_d(x)=G(d)+\sum_{i\in E_d(x)}c_i(d)$, where $G(d)$ covers the group and default and $E_d(x)$ lists the exceptions. Each exception can have a different cost. For token counts, we price the entire message because adjacent fields can affect tokenization.

**Post-run comparison.** In [S06.3 · The Cost of Distinct Decisions](../field-notes/studies.md#s063), three writers should accept only manual replies. Two should accept all four reply modes. Every description below expands to exactly the same five rules before execution.

| Description of the guarded edit | Overrides | Message tokens |
| --- | ---: | ---: |
| Name all five rules individually | — | 93 |
| Default to manual only | 2 | 72 |
| Default to all four modes | 3 | **61** |

The rule for all four modes is longer. Writing it once saves more tokens than the third short override costs. Across 1,925 assignments, trying every policy present as the default shortened 640 edits relative to the original most-frequent rule. In 630 cases a different tie-break kept the same number of exceptions. In the remaining ten, the shorter edit named more exceptions. All ten were permutations of the same mix shown above, with three writers accepting only manual replies and two accepting all four modes. These counts exclude the work of finding the shorter description.

> **An abstraction should make repetition unnecessary without making uniformity compulsory.**

## Does the shortcut keep the exception?

Keep the intentions, starting conditions, authority, disturbances and success criteria fixed. For a known intention $x$, let $C_I(x)$ be the least budget that guarantees it through interface $I$, or $\infty$ if no permitted strategy can. Use a common cost unit, assume finite minima are attained and allow a plan to run at any higher budget.

[Available freedom](../../FORMALISM.md#3-freedom-and-prediction) asks which intentions have finite cost. At a finite budget $B$, the affordable set is $`\mathcal F_I(B)=\{x:C_I(x)\le B\}`$. To preserve every choice at that budget, the new set must contain the old one. Requiring this at **every** budget gives a stronger test.

$$
\begin{aligned}
\mathcal F_{\mathrm{old}}(B)&\subseteq\mathcal F_{\mathrm{new}}(B)
  &&\text{for every finite } B\ge 0\\
&\iff\\
C_{\mathrm{new}}(x)&\le C_{\mathrm{old}}(x)
  &&\text{for every intention } x.
\end{aligned}
$$

Take each formerly possible intention at its old minimum budget. If it still fits, its cost cannot have increased. Conversely, a choice that costs no more still fits every budget that covered it before. A strict saving for one intention brings it within reach at some smaller budget. Whether an agent finds the cheaper plan is a separate question.

In [CAPE 10A](../../experiments/expression/10a-interfaces/README.md), swap C and E in `ABCDE` to get `ABEDC`, then move A to the third slot to get `BEADC`. Either tool alone needs three calls. Offering both keeps every earlier plan at its original cost and reaches this target in two. At eight cards, mixing tools beats the cheaper single tool on 18,422 of 40,320 targets. The study counts calls and leaves planning effort unpriced.

### Can more choices put a design out of reach?

[Pattern Foundry](../../demonstrations/pattern-foundry/README.md#frozen-comparison) starts with a blank canvas. The individual brush changes one cell. The symmetry brush can change an opposite pair or a single lower cell. The adaptive brush starts in individual mode and can spend one operation to switch to symmetry. All three can eventually draw all 65,536 patterns.

With **at most four operations**, the first two brushes each reach 2,517 patterns and the adaptive brush reaches 2,909, including the blank. The [retrospective comparison](../../demonstrations/pattern-foundry/README.md#after-the-freeze--which-choices-differ) counts which designs survive each replacement.

| Replacement | Retained | Lost | Gained |
| --- | ---: | ---: | ---: |
| Individual → Symmetry | 1,075 | 1,442 | 1,442 |
| Individual → Adaptive | 2,517 | 0 | 392 |
| Symmetry → Adaptive | 1,467 | **1,050** | 1,442 |

Consider an emblem with four opposite pairs. The symmetry brush draws it in four strokes. The adaptive brush needs five operations because it must also switch. **The new brush offers 392 more choices in total. The emblem the designer wanted is no longer among them.**

## Where the repetition went

**Post-run comparison.** In all 288 regular sessions of [F10 · The Design Session](../field-notes/studies.md#f10), restoring the spacing changed 27 fields across 25 layers. Both requests produced the same verified draft. For this edit, both workflows attached the same seven-token verification receipt.

| How the agent specified the change | Request tokens | Receipt tokens | Total |
| --- | ---: | ---: | ---: |
| List the field changes | 167 | 7 | 174 |
| Set spacing to 156 | 13 | 7 | **20** |

A preinstalled helper expanded the spacing choice into edits. Across full sessions, changing both requests and receipts saved **856.78 message tokens per session** on average. Comparing choices with fields across both verification settings accounts for 801.78 of that saving. Attaching receipts in place of separate checks saved the other 55. These figures exclude the helper’s internal work. The menu covered the tested briefs.

In [S06.1](../field-notes/studies.md#s061), the five-writer patches across three sessions per design totaled 373 tokens with distributed checks and 73 with a shared guard. Rewriting the submissions after collection with one grouped edit per patch brought the totals to 74 and 73. Each shorter description reproduced its original program. **An abstraction can centralize the expression of a decision without [centralizing its execution](08-concentration-of-responsibility.md).** In [S06.2](../field-notes/studies.md#s062), all 96 sessions used grouped edits. None required an exception.

## What remains open

In [F13’s uninterrupted simulation](../field-notes/studies.md#f13), we predicted that the CLI would verify at least two more alternatives than the MCP workflow. Both verified seven within a budget of 3,072 message tokens. Only the CLI also completed refinement and promotion within that budget.

The full session cost 1,368 tokens for the CLI and 4,086 for the simulated MCP workflow. Repricing the same work with filtered replies narrowed the gap from 2,718 to 1,018 tokens. With prepared helpers, only a 24-token setup difference remained. After setup the messages cost the same by construction. A live comparison with the official Figma MCP remains open.

Ask for an exception the helper’s author never anticipated. Can the agent still express it and [preserve it through execution](13-intentional-variation-and-creative-freedom.md)? Include the work of discovering, building, maintaining and verifying the helper. When does direct control become cheaper?

---

[Evidence and limits](evidence.md#evidence-09) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
