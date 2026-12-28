# 01 · The Relativity of Optimality

[All conclusions](README.md) · [Formal statement](../../FORMALISM.md#9-comparing-designs)

## Where the question started

Would we eventually have only one programming language because one language would prove to be the best? Perhaps there would be one best language for the browser, another for databases and another for systems programming.

The intuition that started this note was that **each objective might have its own optimal language**. The browser example helped us see why even a platform can be too broad a category. Describing which elements belong on a page, specifying how they adapt to available space and deciding whether a late reply may update the page are three different intentions. A single application can need all three.

## What we can conclude

> **The optimality of an interface lies in the relationship between what it makes possible and what intelligence seeks to accomplish.**

> *The value of an instrument is inseparable from the purpose it serves and the intelligence that wields it.*

The [CAPE Principle](../../README.md#the-cape-principle) asks us to preserve expressive freedom and minimize uncertainty about consequences. The objective tells us which differences are meaningful. In [CAPE 01](../../experiments/reliability/01-order/README.md), showing each card immediately can serve a live feed. Publishing a complete ranked row exactly once makes those same intermediate changes unacceptable.

**We can determine what an interface makes possible before we know which of those possibilities will matter.**

In [Pattern Foundry](../../demonstrations/pattern-foundry/README.md#frozen-comparison), the same planner has a budget of four operations per design. The individual brush and the symmetry brush each reach **2,517 distinct canvases**. A [comparison after the run](../../demonstrations/pattern-foundry/README.md#after-the-freeze--which-choices-differ) found that only 1,075 of those canvases were within reach of both brushes.

For emblems that must look the same after a half turn, the symmetry brush reaches 162 of 255 designs and the individual brush reaches 36. For posters whose lower half must be blank at delivery, the individual brush reaches 162 of 255 designs and the symmetry brush reaches 36. Changing the brief reverses the ranking.

The same comparison shows how one brush can **dominate** another in reach. The adaptive brush starts in individual mode. Switching to symmetry mode is optional and costs one operation. Within the same four operations, the adaptive brush can reach all 2,517 canvases available to the individual brush, plus 392 more. None of those additions satisfies the poster brief. Both brushes reach exactly the same 162 posters.

**The value of expressive freedom depends on which possibilities it makes accessible.**

That gives us a practical way to compare languages. Which choices can the agent express directly? What must it reconstruct or coordinate? What will the environment enforce? Can the person directing the work still change their mind after the first implementation?

## What the three explorations add

| Study | What happened | What it changes in the argument |
| --- | --- | --- |
| [Figma · F13](../field-notes/studies.md#f13) | In the uninterrupted simulation, filtering replies alone cut the gap by 62.55%, from 2,718 to 1,018 tokens. The requests stayed the same. With helpers that expanded short requests, the gap fell to 24 tokens. | Both replies and requests contribute to the cost. These figures reprice recorded work. Only the last assumes both clients already have the helpers. The study did not test the official Figma MCP. |
| [Side Effects · S06.1](../field-notes/studies.md#s061) and [S06.2](../field-notes/studies.md#s062) | With five writers and three sessions per design, the submitted patches totaled 373 tokens for distributed checks and 73 for a shared guard. After the run, a shorthand for repeated edits reduced the distributed total to 74 tokens. In the follow-up all 96 sessions used grouped edits and passed. | One decision can require several copies of the same text. The editor can remove that repetition. The follow-up reached a ceiling on correctness, so a language or architecture advantage on harder tasks remains open. |
| [Energy · E02](../field-notes/studies.md#e02) | For the same 64 questions with identical answers, rescanning cost 968 units early and 2,536 late. An index cost 1,594 in either case. | Even the timing of a workload can reverse the cheaper strategy. These are modeled work units. Electricity use and reasoning effort remain unmeasured. |

One more constraint comes from [F09](../field-notes/studies.md#f09). A correct first placement can prevent later approvals from fitting. If tomorrow’s changes matter, include the sequence of requests in the objective. A solution can win on the first request and lose over the life of the project.

## What is the value of choosing by objective?

Suppose we know which objective is in force before selecting an interface. Fix the agent, the budget and every part of the environment except the interface. Let $s(I,g)$ be the verified score of interface $I$ on objective $g$, measured on a common scale. Let $p_g$ be the probability of objective $g$. Assume a finite set of objectives and the same nonempty finite set of eligible interfaces for each. Selection is free and leaves the scores unchanged. Then

```math
\underbrace{\sum_g p_g\max_I s(I,g)}_{\text{Choose after learning the objective}}
\ \ge\ \underbrace{\max_I\sum_g p_g\,s(I,g)}_{\text{Choose once for the whole workload}}.
```

Take a best fixed interface $I_0$. For each objective, $\max_I s(I,g)-s(I_0,g)\ge 0$. The [weighted sum of these differences](../../FORMALISM.md#value-of-a-free-check) vanishes exactly when one interface is among the winners for every objective of positive probability.

To attain the left side, the agent needs [one feasible rule](../../FORMALISM.md#5-effective-intelligence) that selects a winner for each positive-probability objective and still makes an eligible choice in every permitted case of zero weight. Without such a rule, the left side is an upper bound.

### A worked example from CAPE 11E

This **post-run calculation** uses the [tested controller’s scores](../../experiments/prediction/11e-design/evidence/RESULTS.md) and [unrounded counts](../../experiments/prediction/11e-design/evidence/results.json). The [original study](../../experiments/prediction/11e-design/evidence/DESIGN.md#one-decision-four-interfaces) allowed one interface choice for the whole workload. Imagine choosing by scoring rule, with the same 1,728 jobs under each rule. Half the commissions award one point for delivery on a press chosen uniformly at random. The other half award one point only if the same route works on all four. We keep the controller’s recorded route choices, made before the press was revealed.

| Choice | Random press | Every press | Equal mix |
| --- | ---: | ---: | ---: |
| Always use Preview | 4,840 / 6,912 | 840 / 1,728 | 59.32% |
| Always use Recovery | 4,517 / 6,912 | 943 / 1,728 | **59.96%** |
| Use Preview for the first objective and Recovery for the second | 4,840 / 6,912 | 943 / 1,728 | **62.30%** |

Original and Default trail both on each criterion. For this controller and mix, selecting by objective would gain **2.34 percentage points** over the best fixed interface before costs.

Now use the [best attainable route](../../experiments/prediction/11e-design/evidence/metrics.mjs) for each job, still chosen before the press is revealed. Recovery leads on both criteria, with 5,274 of 6,912 press outcomes and 1,104 of 1,728 jobs on all four presses. Original, Default and Preview each reach 4,974 and 906 respectively. **The gain from switching falls to zero.** The value of choosing by objective can depend on who will use the interface.

Even the controller’s 2.34-point advantage can disappear once we account for the cost of choosing, switching, integrating and maintaining several interfaces. Compare those costs in the same units as the benefit, or charge them against the budget and measure success again. A shared language with specialized libraries is itself a candidate.

### When the smaller gap delivers less

> **Intelligence can make less complete use of a greater opportunity and still accomplish more.**

In a second **post-run comparison**, keep the random-press score and consider only reprints. Applying the study’s [ranking criterion](../../experiments/prediction/11e-design/evidence/DESIGN.md#frozen-decision-rule-and-tests) to reprints alone would favor Preview for its smaller predicted gap. Even perfect gap estimates would give the same answer.

Across 2,304 press outcomes, the controller delivered 1,543 with Preview, 65 short of the attainable maximum. With Recovery it delivered 1,623, 87 short. Recovery left 22 more outcomes unrealized and delivered **80 more**.

The [realization gap](../../FORMALISM.md#7-the-realization-gap) measures how much opportunity remains unused. It cannot, on its own, determine which environment offers intelligence the greatest opportunity to succeed.

## What remains open

If agents become fluent across many languages, specialization may become more attractive as learning costs fall. A common runtime could support many ways of expressing intent. Shared tooling, verification and maintenance could also make one language the best choice across an entire project.

The [language selection formula](../../FORMALISM.md#9-comparing-designs) allows ties and common winners. To challenge the case for specialization, give a general interface the same reusable helpers and feedback, preserve the same future choices and charge the full cost of both approaches. If the advantage disappears, we have learned where the useful abstraction belonged.

---

[Evidence and limits](evidence.md#evidence-01) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
