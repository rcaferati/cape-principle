# 14 · The Architecture of Capacity

[All conclusions](README.md) · [The Architecture of Possibility](10-limits-of-computation.md) · [The Purpose of Efficiency](11-efficiency-and-effective-intelligence.md)

## Where the question started

An agent has eight inspections to decide whether a document is ready. Four unrelated settings must survive the update. Should we give the agent four more inspections or make the editor preserve those settings automatically?

In [CAPE 02](../../experiments/budgets/02-budget/evidence/README.md#a-case-we-can-solve-exactly), **both changes double the number of document sizes the agent can handle reliably, from four to eight**. They give the same agent room to do the same work. What makes that equivalence exact?

## What we can conclude

> **The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue its objective.**

> *Every unnecessary demand on intelligence competes with its purpose.*

When the two demands draw on the same limited resource, the environment can give the agent more room to work simply by requiring less of it.

> **Improving the architecture of an environment can be computationally equivalent to increasing the reasoning capacity of the agent operating within it.**

> *An environment can place a solution beyond the reach of intelligence by imposing demands the problem itself never made real.*

Here, equivalence means the same agent can guarantee exactly the same objectives under either change. The agent’s underlying ability stays fixed.

### Four inspections

A document is ready exactly when all $k$ checks pass. Every assignment of Boolean values to the checks and four settings is possible. The editor automatically preserves any settings the agent need not submit. Each inspection reads **one named check or setting**. No aggregate query is available. Local computation and one final write are free.

Consider a document on which every check passes. Skip one check and a document that fails just that check looks identical. Skip one setting the agent must resubmit and two indistinguishable documents require different writes. Both demands arise on the same input. With $H$ settings to supply manually, the agent therefore needs at least $k+H$ inspections in the worst case. Reading each of those values once suffices.

Give each document size from one to eight a fresh allowance. A size counts only if the agent succeeds on every input of that size.

| Editor | Inspections allowed | Required for settings | Left for checks | Sizes guaranteed |
| --- | ---: | ---: | ---: | ---: |
| Original | 8 | 4 | 4 | 1–4 |
| Original with a larger allowance | 12 | 4 | 8 | 1–8 |
| Automatic preservation | 8 | 0 | 8 | 1–8 |

The largest document still needs eight checks. What changed is how much of the agent’s allowance it can devote to them.

## When does a saving equal a larger budget?

Fix the agent, its strategy, authorized goals, evidence needed for the decision and safeguards. Give each attempt the same finite budget $B$. Charge each operation once, in the same unit, against this shared additive allowance. Assume the strategy guarantees goal $g$ exactly when its reference work $d(g)$ and mandatory overhead $H$ fit together. If the two worst cases can occur on different inputs, establish the joint cost directly.

For a uniform saving $0\le\Delta\le H$, the allowance left for reference work satisfies

$$
B-(H-\Delta)=(B+\Delta)-H.
$$

The goals that newly fit are exactly those with

$$
B-H < d(g) \le B-H+\Delta.
$$

[Formalism §6, Theorem T6](../../FORMALISM.md#6-resources-and-operational-burden) counts these guarantees. If no goal lies in that interval, both changes leave coverage unchanged. If savings vary by goal, the identity applies separately to each one. A single budget increase may no longer reproduce the result.

### Budget and reasoning efficiency

The **budget** is the allowance. **Reasoning efficiency** concerns how effectively the agent turns it into verified results. To compare different units, suppose a fixed rate $\eta\gt 0$ converts each budget unit into $\eta$ units of work. Measure $H$ and $\Delta$ in work units. Then

$$
\eta B-(H-\Delta)=\eta\left(B+\frac{\Delta}{\eta}\right)-H.
$$

Saving $\Delta$ units of mandatory work frees the same capacity as adding $\Delta/\eta$ units of budget, provided that allowance is available. At two inspections per budget unit, preserving four settings buys the equivalent of two extra units.

This linear conversion is a modeling assumption. The rate $\eta$ here is distinct from the [realization factor](../../FORMALISM.md#5-effective-intelligence) $\eta_A$, which is a fraction of goals. The inspection example establishes no general conversion between tokens, seconds and reasoning ability.

## Which goals cross the threshold?

In [CAPE 04](../../experiments/budgets/04-scaling/evidence/README.md#what-changes), ten inspections cost one unit. Checking a packet of $d$ records takes $d$ units in the worst case. Two editors charge $10$ and $d^2/10$ extra units respectively. Both require 20 units at ten records. For all sizes through 120, the first sufficient budgets per attempt are $120+10=130$ and $120+1{,}440=1{,}560$. The **twelvefold difference** follows from these chosen costs.

In [CAPE 11C](../../experiments/prediction/11c-interface/evidence/README.md#jobs-using-conversion-at-the-original-price), the scripted agent Sprint has seven calls per job. Some jobs require conversion from an extended draft to plain format. Cutting the conversion price from two extra calls to one rescues **90 book jobs and zero clock jobs**. All 27 clock jobs that originally needed eight calls skip conversion. For 117 others the cost falls from nine calls to eight, still above the limit. Including conversion in an existing call rescues **another 72 book jobs and those 117 clock jobs**.

The changes in individual deliveries match the [frozen forecasts](../../experiments/prediction/11c-interface/evidence/FORECAST.md). A brief counts as guaranteed only if Sprint delivers under all six combinations of address shift and batch condition. The first price cut rescued 90 book jobs [without guaranteeing a single additional brief](../../experiments/prediction/11c-interface/evidence/README.md#results).

## Can any larger budget reproduce a redesign?

> **Increasing the budget can change how far intelligence can reach. Improving the architecture can change which objectives come within reach first.**

With a fixed strategy, a larger allowance moves the cutoff in the original cost ordering. Two objectives tied in cost cross together. A redesign can lower the cost of just one of them.

Take a finite collection $G$ of goals. Let $C_0(g)$ be the original worst-case cost of the fixed strategy, independent of the allowance. Use $+\infty$ if it cannot guarantee $g$. Assume a goal is guaranteed exactly when its cost fits. Let $S$ be the set guaranteed after the redesign at budget $B$.

An allowed finite budget $B'\ge B$ on the original interface reproduces $S$ exactly if and only if

$$
\max_{g\in S} C_0(g)\le B' < \min_{g\in G\setminus S} C_0(g).
$$

The left side admits every goal in $S$. The strict upper bound excludes every other goal. Together they are necessary and sufficient. Omit either bound if its indexing set is empty. For a discrete allowance, the interval must contain an allowed value.

### The same count, different briefs

**Retrospective comparison.** We matched Sprint’s 648 book jobs across [A4](../../experiments/counterexamples/a4-combined/README.md) and [11C](../../experiments/prediction/11c-interface/evidence/FREEZE.md#cases-and-observations). Sprint chose the same route for each matched job. Starting from seven calls and a two-call conversion, compare giving Sprint an eighth call with including conversion in a call it already makes.

| Bookbinding condition | Calls per job | Briefs guaranteed out of 108 | Weighted guarantees out of 270 |
| --- | ---: | ---: | ---: |
| Original | 7 | 18 | 18 |
| Larger budget | 8 | 36 | 36 |
| Conversion included | 7 | 36 | 90 |

**Each change doubled the count. Only 18 of the 36 briefs were common to both.** The extra call added 18 extended briefs. Including conversion added 18 plain briefs. The studies give each plain brief weight four and each extended brief weight one.

Two briefs show why no uniform budget on the original interface can reproduce the redesigned set.

| Book brief | Original worst case | With conversion included |
| --- | ---: | ---: |
| 37 · Plain, jobs 217–222 | 9 calls | 7 calls |
| 74 · Extended, jobs 439–444 | 8 calls | 8 calls |

At seven calls the redesigned interface guarantees brief 37 and misses brief 74. To do the same, the original interface would need $9\le B'\lt 8$. The costs imply that nine calls would cover **both**. In [Conclusion 10](10-limits-of-computation.md), a missing capability rules out a goal at any budget. Here each goal remains possible. What changes is which one becomes affordable first.

**How to check the comparison.** The table numbers briefs and jobs from one.

1. In the [A4 record](../../experiments/counterexamples/a4-combined/evidence/results.json), select the `print` family and `sprint` agent at seven and eight calls. The high bit of each two-digit hexadecimal job mask gives success for interface `111`.
2. In the [11C book record](../../experiments/prediction/11c-interface/evidence/results.json), use the `success` column at price zero for the redesign. For each condition group consecutive jobs in sixes and retain a brief only if all six succeed. Compare the resulting sets by brief number.
3. For each group, take the maximum `required` at prices two and zero. To check the match, compare every A4 success bit with whether the corresponding price-two cost fits that job’s allowance.

## When does the comparison break?

Two parallel jobs lasting three and two seconds already fit a four-second deadline. Adding their durations would predict a failure. Saving memory may leave an independent call limit untouched. A single [common reliability target](../../FORMALISM.md#a-common-reliability-target) can conceal different performance elsewhere. A change in strategy can also change [what the agent delivers](11-efficiency-and-effective-intelligence.md).

## Who decides how to use the saving?

Suppose a design tool preserves eleven custom avatars through a layout change. The agent can use the time saved on reconstruction to explore another composition, review the layout more closely or finish early. Checking that the right people still appear may remain essential. Before removing a step, ask what evidence or protection it supplies.

That is the connection to [CAPE’s philosophical aspiration](../../README.md#the-philosophical-aspiration). The architecture helps determine how much effort intelligence is free to direct. Within the brief, the agent should remain free to decide where that effort will best serve the objective.

---

[Evidence and limits](evidence.md#evidence-14) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
