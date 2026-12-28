# 10 · The Architecture of Possibility

[All conclusions](README.md) · [The Last Cut](../../demonstrations/last-cut/README.md#experiment-c--the-limits-of-planning) · [F09 · The Canon](../field-notes/studies.md#f09) · [10F · Reasoning Sufficiency](../field-notes/studies.md#cape-10f)

## Where the question started

A designer changes a typeface, then adds an illustration. The client wants the old typeface back. The illustration must remain visible to collaborators throughout. Every undo is public. The only way to reverse the typeface change is to undo the illustration first.

Would more time to plan help? What if the editor let the agent work privately and publish once?

## What we can conclude

> **Improving the environment in which intelligence operates can produce gains that no increase in its computational capacity could ever reproduce.**

> *What appears to be a limitation of intelligence may be a limitation of the world in which it operates.*

The first public undo breaks the promise. No amount of planning can change what that operation does. On a private copy the agent can undo both changes, replay the illustration and publish the finished revision in one step.

[Conclusion 14](14-computational-value-of-environmental-architecture.md#when-does-a-saving-equal-a-larger-budget) asks when a cheaper route is equivalent to a larger budget. Here the editor makes a new route possible.

## Where does a larger budget stop helping?

Fix the interface $I$, objective $g$, authority, starting conditions, rules for observation, possible disturbances and guarantees. Increase one budget while holding all other limits fixed. Previously affordable strategies must remain available with the same effects.

Let $\Pi_I(g)$ contain every authorized, implementable strategy that uses only available evidence and keeps the promise on every admitted execution. Require at least one execution per strategy. Assume each worst-case cost $C(\pi)$ is a finite, nonnegative integer in the chosen unit. The minimum sufficient budget is

$$
B_I^*(g)=
\begin{cases}
\min_{\pi\in\Pi_I(g)} C(\pi) & \text{if a valid strategy exists},\\
+\infty & \text{otherwise}.
\end{cases}
$$

Take a finite set $G$ of objectives, each revealed before the choice of strategy and given a fresh allowance. Count each objective separately. Let $K_I(B)$ count those we can guarantee within a finite budget $B$, and $R_I$ those we can guarantee at some finite cost.

```math
\begin{aligned}
K_I(B)&=\bigl|\{g\in G:B_I^*(g)\le B\}\bigr|,\\ R_I&=\bigl|\{g\in G:B_I^*(g)<\infty\}\bigr|.\\[4pt]
\max_{0\le B<\infty} K_I(B)&=R_I.
\end{aligned}
```

Every affordable guarantee has finite cost. Conversely, the largest finite threshold suffices for every objective with a finite threshold. If none is finite, both counts are zero. **A redesign that raises $R_I$ can therefore exceed the old ceiling at a finite budget.**

These are [individual guarantees](../../FORMALISM.md#5-effective-intelligence). Reaching that ceiling with one agent also requires a rule that selects and executes the right strategy for each objective within budget.

The decisive case is $`B_{\mathrm{old}}^*(g)=\infty`$ and $`B_{\mathrm{new}}^*(g)\lt \infty`$ for the **same promise**. No finite increase under the old rules can recover that objective. To establish this, rule out every permitted strategy, including workarounds. One overlooked route that keeps the promise would overturn the claim.

## What did the failure reveal?

[Formalism §5, Theorem T5](../../FORMALISM.md#5-effective-intelligence) starts with $N$ objectives. Of these, $X$ can succeed at least once, $R$ can be guaranteed at some finite cost, $K$ can be guaranteed within budget and $Y$ are guaranteed by this agent within budget. The $N-Y$ misses fall into four groups.

| Why the guarantee is missing | What could help? |
| --- | --- |
| No permitted execution succeeds ($N-X$). | A new way to act could make success possible. |
| Some execution succeeds, but no strategy guarantees it ($X-R$). | Better evidence or stronger execution guarantees could make success reliable. |
| A strategy guarantees success only beyond the budget ($R-K$). | A larger allowance can cover its cost. |
| A strategy already fits, but this agent fails to guarantee it ($K-Y$). | The agent may need to discover, choose or carry out a different plan. |

For example, an agent must choose once between two identical doors. Exactly one is safe, and either could be the safe one. A lucky choice can succeed. With no way to tell the doors apart, no amount of reasoning guarantees a safe choice. A reliable indicator supplies the missing information.

### Three planners missed the same 76 cases

**Post-run comparison.** Matching the [recorded searches](../../demonstrations/last-cut/results.json) by stock and order in [The Last Cut, Experiment C](../../demonstrations/last-cut/README.md#what-the-planners-found) showed that three of four planners solved **exactly the same 239 of 315 cases** within five search visits, counting the initial and final states.

| Planner | Solved in 5 visits | Solved in 12 visits | Recovered | Feasible cases still missed |
| --- | ---: | ---: | ---: | ---: |
| Greedy | 239 | 239 | 0 | 19 |
| Bounded | 239 | 257 | 18 | 1 |
| Exhaustive | 239 | 258 | 19 | 0 |

With strips of three and five metres, a request for banners of lengths 1, 1, 3 and 3 requires taking both short banners from the longer strip. Greedy always takes the smallest fitting strip. Bounded can depart from that choice only once per path. Exhaustive finds the plan on visit twelve.

With the same stock, two four-metre banners are impossible without joining pieces. The [packing proof](../../demonstrations/last-cut/README.md#why-exactly-258-cases-have-a-solution) rules out 57 cases independently of the planners. The five-visit results alone could not tell us which failures more search would recover.

## A larger budget helped draw the page

In [F03](../field-notes/studies.md#f03), explicit drawing commands covered 10 of 210 featured-card briefs at 512 program tokens. A post-run count showed that all 210 fit at 1,917. A conditional loop covered all 210 at 512. The fixed generator ignored the selection entirely. A larger allowance could never make that generator single out the chosen card.

## What extra steps could never repair

[F05 · The Revision](../field-notes/studies.md#f05) tested the opening question with two undo stacks. At 598 communication tokens, both stacks ended each of 20 revisions in the correct state across every order. Public replay protected unrelated decisions throughout just **one of 512 orders**, averaging 11 consecutive successful revisions. Private replay with atomic publication protected them in all 512 for the same message cost. The calculation excludes the editor’s internal work.

The impossibility depends on having to undo later decisions in public. F05 also tested three ways to reverse a selected decision directly. All three kept the promise in every order at that budget. Allowing a direct reversal changes what the editor can do.

### When 132 tokens beat the old ceiling

In [The Canon, F09](../field-notes/studies.md#f09), eight approved screens had to appear in their original groups and order. On the archived board, placing a single screen first left only 1,000 pixels of width underneath. The seven remaining screens could never fit there. Half the 128 groupings began that way. Starting below the previous entry instead left 9,400 pixels, enough for every grouping.

**Post-run comparison.** With 132 message tokens, the archived placement rule finished 57 sequences and the revised rule finished **99**. The archived rule could finish at most **64** at any message budget.

| Which changes did the 71 original misses require? | Sequences |
| --- | ---: |
| Only a larger allowance | 7 |
| Only a different placement (132 tokens) | 42 |
| Both a different placement and a larger allowance | 22 |

We used 192 tokens as the higher allowance for this comparison. Of the seven sequences recovered by increasing the budget alone, six required 152 tokens and one required 172.

The agent knew the queue and had to follow the placement rule. The ceiling applies to that rule, board and approval contract. Here we priced requests and replies in `o200k_base` tokens. The Last Cut counted search visits.

## Which budget ran out?

In [10E.2](../field-notes/studies.md#cape-10e2), every card puzzle had a four-action solution. Luna tried each of the 200 targets twice, once with confirmation that a solution existed and once without. Each of the 400 planning attempts allowed 2,048 output tokens for reasoning and the answer. With confirmation, cutoffs rose from 16 to 80. Delivery fell from 69 to 52, contrary to the primary forecast.

The [10F replication](../field-notes/studies.md#cape-10f) used fresh attempts on 178 targets. With confirmation, verified solutions rose from 20 at 1,024 tokens to 47 at 2,048 and 51 at 8,192. Comparing 2,048 with 8,192 across all 178 pairs, Luna solved 31 targets only at the higher limit and 27 only at the lower one. The primary forecast missed. The paired 95% bootstrap interval for the gain of 2.25 percentage points ran from −6.18 to +10.67.

None of the confirmed attempts hit the 8,192-token limit. Of the 70 targets that hit the 2,048-token limit, 19 were solved on the fresh attempt at 8,192. A fresh attempt cannot tell us how an interrupted search would have ended.

**Post-run comparison.** Of the 176 targets with verified receipts for all eight attempts, **49 went unsolved every time**. The [anonymous records](../../experiments/agents/10f-replication/evidence/observations.json) let readers check that count. The original records identify `GHBDFCAE` as one of the 49. On that target, Luna hit the output limit twice, declared the task impossible five times and returned one wrong plan. Here is a solution using one-based positions.

```text
ABCDEFGH
GBCDEFAH   Swap positions 1 and 7
GBCDHFAE   Swap positions 5 and 8
GBDHFCAE   Move position 3 to position 6
GHBDFCAE   Move position 4 to position 2
```

Under the [card rules and shortest-path checks](../../experiments/expression/10a-interfaces/evidence/README.md#how-we-know-the-paths-are-shortest), swaps alone need five actions and moves alone need five. No amount of planning could squeeze either into four. The rules allowed Luna to use both operations in every plan. **The four-action plan was available on every attempt.**

## What remains open

> **Intelligence can discover possibilities within an environment. Given the freedom to transform that environment, it can also create possibilities that were previously absent.**

[Creative Agency](../../AGENTS.md#the-cape-principle) includes the freedom to invent a workaround. If the agent could already build the private workspace with permitted tools, count that strategy and its cost under the original rules. If only the editor’s author could introduce private publication, the redesign expands what the agent can guarantee.

When a search stops, what evidence would help the agent decide whether to [keep looking](15-reasoning-sufficiency.md), try a different strategy or request a change to the environment?

**An environment can prevent the discovery of the very evidence that would justify changing it.**

An editor that [enforces a single typeface](09-architecture-of-expression.md#where-the-question-started) could produce a million documents without a single exception. That record alone cannot tell us whether a different typeface for the opening heading would have helped.

Before using the absence of evidence to justify a restriction, ask whether the current rules [allow that evidence to emerge](../../FORMALISM.md#9-comparing-designs).

---

[Evidence and limits](evidence.md#evidence-10) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
