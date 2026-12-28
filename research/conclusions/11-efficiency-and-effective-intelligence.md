# 11 · The Purpose of Efficiency

[All conclusions](README.md) · [The Seventh Call](../../experiments/prediction/11c-interface/README.md) · [Two correct patches](#two-correct-patches) · [The Same Agent](../../demonstrations/same-agent/README.md)

## Where the question started

If an agent can make the same correct change in 19 tokens instead of 53, have we increased its effective intelligence? In our coding study, both patches passed every check. In a second study, making an operation cheaper let the agent finish a job by **spending more**.

What did the saving give the agent the freedom to do?

## What we can conclude

> **The deeper value of efficiency lies in the freedom it can give intelligence to allocate itself.**

> *To needlessly occupy intelligence is to diminish its freedom to choose how best to serve its set purpose.*

Consider the [three onboarding drafts](../../docs/readme/three-drafts.png). If the editor preserves every validation rule, the agent can spend the time it saves on a different layout, a difficult error case or a closer review. It can also finish early. Bring the deadline forward by the full time saved and the client gets the drafts sooner. The agent loses that extra choice.

**Efficiency can be an enabling condition for [Creative Agency](../../AGENTS.md#the-cape-principle).** For a saving to give the agent a new choice, the resource must still be available, the alternative must fit and the agent must have authority to pursue it. When conservation itself is part of the objective, using less can be a direct achievement.

## The seventh call

In [CAPE 11C](../../experiments/prediction/11c-interface/evidence/README.md#results), a scripted agent named Sprint had seven calls to set a group of linked clocks, publish the result and verify it. Only the number of extra calls to convert a draft to the requested format changed. Sprint chose the same route for each job at every price. All publication checks stayed in force.

| Extra calls for conversion | Mean calls spent per job | Verified delivery |
| ---: | ---: | ---: |
| 2 | 6.69 | 32.22% |
| 1 | 6.16 | 32.22% |
| 0 | 6.47 | 61.11% |

The means and delivery rates cover the same 648 clock cases. Each plain request carried four times the weight of an extended request. The first saving reduced work without improving delivery. The second raised delivery by **28.89 percentage points** while mean spending rose.

[Clock job 3](../../experiments/prediction/11c-interface/evidence/README.md#try-the-replay) shows why. A stale address forced a retry. A retry needed two calls, one to publish and one to verify. At the middle price it had one left. When conversion became part of an earlier operation, it had two.

| Extra calls for conversion | Calls required to finish | Calls spent | Result |
| ---: | ---: | ---: | --- |
| 2 | 9 | 7 | Stopped before retry |
| 1 | 8 | 6 | Stopped before retry |
| 0 | 7 | 7 | Published and verified |

The [frozen forecast](../../experiments/prediction/11c-interface/evidence/FORECAST.md) identified all 117 clock cases Sprint would recover on the second reduction. A subsequent comparison of the [individual records](../../experiments/prediction/11c-interface/evidence/results.json) found this same sequence of required and spent calls in all 117. Of those, 90 had stopped before a retry and 27 before the initial submission. Both required a pair of calls.

**The saving let Sprint spend its last call productively.** The script prescribed that use. What an agent would choose if it had several ways to spend the saving remains an open question.

## When does a saving change the outcome?

Take $N\gt 0$ equally weighted tasks. Each gets a fresh allowance $B$. Fix the method for each task, including the checks required for credit. Let $C_0(g)$ and $C_1(g)$ be the work required to finish task $g$ before and after a change. Assume these costs are independent of the allowance, $C_1(g)\le C_0(g)$ for every task, and the method succeeds exactly when its cost fits.

Let $Y_i(B)$ count tasks the fixed method completes and $S_i(B)=Y_i(B)/N$ be its verified success rate. Subtracting the two success indicators gives the [threshold test](../../FORMALISM.md#6-resources-and-operational-burden).

```math
S_1(B)-S_0(B)=\frac{1}{N}\sum_g
\mathbf{1}\{C_1(g)\le B<C_0(g)\}.
```

A saving changes the outcome at $B$ only for tasks that cross that boundary. For weighted tasks, sum their normalized weights instead.

For finite nonnegative integer costs, a second identity follows. A task that goes from 53 units to 19 fits at exactly 34 additional integer allowances, 19 through 52. Counting these allowances first by budget and then by task gives

$$
\sum_{B=0}^{\infty}\bigl(Y_1(B)-Y_0(B)\bigr)
=\sum_g\bigl(C_0(g)-C_1(g)\bigr).
$$

Plot the counts as steps one budget unit wide. **The total saving is the area between the two curves. The gain in completed tasks at a given budget is the vertical distance between them.** Beyond the largest original cost the curves coincide.

## Two correct patches

In [S06.2](../field-notes/studies.md#s062), all 96 coding sessions passed all 490 reserved histories. The predicted correctness advantage for a shared guard as the number of display writers grew from two to five failed to appear. In a follow-up, the guarded patch was shorter in all 48 matched pairs, with a median saving of 34 tokens.

**Post-run comparison.** Keep the submitted patches exactly as written and ask which fit a hypothetical limit on submission length.

| Tokens allowed per patch | Distributed checks, out of 48 | Shared guard, out of 48 |
| ---: | ---: | ---: |
| 18 | 0 | 0 |
| 40 | 0 | 46 |
| 46 through 52 | 0 | 48 |
| 53 | 15 | 48 |
| 105 | 48 | 48 |

The total fell from 3,195 to 1,283 submitted tokens. Summing the differences across **every** integer allowance gives the same 1,912 tokens. Here the curves measure which recorded texts fit. The study varied how many previews agents could request. It imposed no token allowance on the submitted patch. Fresh agents facing a token limit could write different patches. Patch length alone tells us little about reasoning effort or total cost.

## Can the saving travel?

**Post-run comparison.** In [The Same Agent](../../demonstrations/same-agent/README.md#what-the-agent-can-do), we compared two orders of the same twelve operations for the Scan planner. In one, each object’s operations appeared together. In the other, they were interleaved. Each of 72 jobs had twelve matched presentations. Each presentation received its own planning allowance and four execution units. For each order, Scan followed the same sequence at every allowance until it stopped or ran out of budget. We counted the planning steps it used in the [recorded traces](../../demonstrations/same-agent/results.json), including unsuccessful attempts.

| Planning units allowed per presentation | Total planning units saved by interleaving | Deliveries grouped | Deliveries interleaved | Change |
| ---: | ---: | ---: | ---: | ---: |
| 4 | 0 | 13 | 26 | +13 |
| 8 | 237 | 65 | 189 | +124 |
| 24 | 1,198 | 487 | 483 | −4 |
| 30 | 1,179 | 517 | 514 | −3 |
| 40 | 1,167 | 552 | 552 | 0 |

At 30 units, interleaving lost three deliveries and gained none. Some plans took longer in that order, so the assumption of a saving on every task no longer holds. **The 1,179 units saved overall could not be transferred to the three attempts that needed more time.** [Where the budget resets](../concepts/README.md#where-the-budget-resets) determines which choices a saving can fund.

## Where a gain can appear

Hold the agent, workload, weights, budget and scoring rules fixed. For each interface compare the agent’s verified score $S$ with the best attainable score $V$ under the same evidence, authority and safeguards. The benchmark must include the agent’s strategy. The realization gap is $G=V-S$. Taking each [change as new minus old](../../FORMALISM.md#7-the-realization-gap) gives

$$
\Delta S=\Delta V-\Delta G.
$$

A smaller gap can mean the ceiling fell. Report both $V$ and $S$. This identity accounts for a change in delivery. Predicting it also requires knowing how the agent will use the opportunity.

In [CAPE 11E](../../experiments/prediction/11e-design/evidence/RESULTS.md), Preview made existing information easier to read. The attainable mean stayed at 71.96% while the controller’s delivery rose from 51.29% to 70.02%. The forecast selected Preview correctly and overestimated the gain by 5.90 percentage points.

**The value of an expanding opportunity depends on how much of it intelligence can realize.** In both comparisons below, the attainable count rose and the agent left more of it unused. Delivery rose in only one.

| Retrospective comparison | Change in attainable outcomes | Change in unrealized outcomes | Change in delivery |
| --- | ---: | ---: | ---: |
| [11E · Reprints](01-optimal-interfaces.md#when-the-smaller-gap-delivers-less) · Recovery over Preview, 2,304 press outcomes | +102 | +22 | **+80** |
| [13E.2 · Qwen](../../experiments/agents/13e-2-direct-worker/README.md#what-three-commands-can-reach) · Joined over Single, 480 assignments | +144 | +148 | **−4** |

For 13E.2, unrealized outcomes count attainable assignments without a verified delivery. Budget overruns count as failures. These observed shortfalls do not establish policy eligibility under [A3](../../FORMALISM.md#2-the-two-scores).

Read each row in its own units. The [paired 95% interval](../../demonstrations/same-agent/ARCHIVE.md#13e2--could-the-worker-use-two-reliable-shortcuts) for Qwen’s change in delivery rate spans −2.29 to +0.63 percentage points. The four fewer deliveries do not establish a general decline.

In [10E.2](../field-notes/studies.md#cape-10e2), telling Luna that a solution existed reduced false impossibility claims. Across 200 targets Luna solved 21 only with the cue and 38 only without it. Delivery fell from 69 to 52, contrary to the primary forecast. [Raising the output ceiling](10-limits-of-computation.md#which-budget-ran-out) tested a different intervention.

## Reasoning sufficiency

> **One of the most consequential freedoms an environment can afford intelligence is the freedom to determine how intelligence itself should be exercised.**

Before removing a step, ask what the agent might lose. A check that catches a consequential error serves the objective. Once the [necessary evidence](15-reasoning-sufficiency.md) is in hand, the agent can choose whether another check, a new approach or an early finish best serves the brief.

Like [predictability](13-intentional-variation-and-creative-freedom.md), efficiency can support creative freedom. Predictable execution lets the agent explore while protecting earlier decisions. Reducing mandatory work can give it more discretion over [where to direct its effort](14-computational-value-of-environmental-architecture.md). Together they serve [CAPE’s philosophical aspiration](../../README.md#the-philosophical-aspiration).

> **The purpose of an intelligent environment is to improve intelligence's ability to allocate itself.**

## What remains open

Did cheaper work improve verified delivery? The original coding study reached a ceiling. A follow-up could give fresh agents the same maintenance tasks under several submission limits. Compare delivery at each limit, the first tested allowance meeting a [common reliability target](../../FORMALISM.md#a-common-reliability-target) and the work actually consumed. When agents can redirect the saving, which alternatives do they pursue and which improve the result?

---

[Evidence and limits](evidence.md#evidence-11) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
