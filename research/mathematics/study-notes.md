# CAPE research notes

*On the Architecture of Effective Intelligence*

[Project overview](../../README.md) · [Canonical agent guide](../../AGENTS.md) · [Research index](../README.md)

This portable selection preserves the definitions, assumptions and calculations cited by the original CAPE experiments. The section names let readers follow references in the frozen protocols. For current guidance on applying CAPE to a task, start with [AGENTS.md](../../AGENTS.md).

## The CAPE Principle

> **Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

CAPE stands for **Creative Agency, Predictable Execution**. In [One request, six timelines](../../experiments/reliability/01-order/README.md), the caller chooses the order of three cards. The scheduler chooses when the replies arrive. Publishing once in request order preserves every ordering the caller can express and removes the scheduler’s influence over the published result. A live feed that must show each arrival immediately needs a different guarantee.

## The Effective Intelligence Hypothesis

> **The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.**

Effective intelligence describes what an agent demonstrates on a specified objective. To test the influence of the environment, hold the agent and objective fixed, vary the interface and measure verified outcomes. The magnitude and direction of a change are separate questions. The [adversarial studies](../../docs/series/adversarial/REVIEW.md) found cases where an additional option helped one planner and hurt another.

## Three layers of freedom

1. **Expressive freedom** concerns the outcomes and strategies the interface permits.
2. **Effective expressive freedom** concerns what a suitable strategy can achieve within budget.
3. **Realized expressive freedom** concerns what this agent actually discovers, selects and delivers.

For [reliable expressive freedom](../../experiments/reliability/10c-reliability/README.md), each target needs one strategy that works within budget across every allowed disturbance. The strategy may adapt to observations. It must act alike whenever the available evidence is identical.

## The principle of abstraction

> **An effective abstraction minimizes the complexity exposed to an agent for a given objective while preserving the range of objectives the agent can achieve.**

### Expressive and operational complexity

Change the intention and identify what the agent should be able to vary. Those meaningful distinctions define expressive complexity. Hold the intention fixed and identify what the agent still has to manage. That burden is operational complexity. An optional operation can make a shorter strategy available, as in [The cost of a rearrangement](../../experiments/expression/10a-interfaces/README.md).

### How much information should an interface expose?

For a unique required decision $D(h)$ on history $h$, a representation $r$ is sufficient if $r(h_1)=r(h_2)$ implies $D(h_1)=D(h_2)$ for every allowed pair. A list of titles suffices to check spelling. Two pages can have identical titles while only one clips a line, so checking visibility needs more evidence.

### Optimality depends on the objective

> **There is no meaningful definition of an optimal interface independent of the objective it serves.**

In [The Portrait Gallery](../../experiments/prediction/11e-design/evidence/RESULTS.md), Preview maximized mean delivery. Recovery maximized the share of decisions that worked across all four presses. The ranking changed when the criterion changed.

#### Choosing a language

For agent $A$, environment $E$, objective $g$ and budget $B$, define the eligible languages $\mathcal L(E,g)$ by the required capabilities and guarantees. Include libraries, tooling and feedback in each actual interface $I_L$. With one scoring rule for all candidates, the winning set is

$$
\mathcal L^*(A,E,g,B)=
\operatorname*{arg\,max}_{L\in\mathcal L(E,g)}
I_{\mathrm{eff}}(A,E,I_L,g,B).
$$

There may be ties. A common winner across objectives exists precisely when their winning sets intersect.

## The resource principle

> **The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue the objective.**

### The Reasoning Sufficiency Principle

> **Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.**

An agent that automates a repeated lookup can use the saved capacity to explore a second approach, challenge a first answer or verify a risky change. It can also finish earlier if the available evidence already meets the objective. Both choices can be sensible. The required evidence and the consequences of error guide the decision.

**What would be lost if we removed this step?** In [02](../../experiments/budgets/02-budget/evidence/README.md#a-case-we-can-solve-exactly), a document is ready only if all eight checks pass. If the first seven pass, skipping the eighth risks approving a faulty document. If the first check fails, the decision is already settled. The other seven checks could still matter if the task also requires a list of defects.

Underthinking leaves a consequential possibility unchecked. Overthinking spends resources after the expected benefit of further inquiry has fallen below its cost. A second check that confirms an answer can be valuable if it could have caught a serious mistake. Assess that risk before seeing the result.

Suppose overhead, search and verification all draw on one allowance $B$. Counting each unit once, a strategy must satisfy

$$
C_{\text{overhead}}+C_{\text{search}}+C_{\text{verification}}\le B.
$$

At a fixed budget, compare verified quality among strategies meeting the required reliability and safeguards. At equivalent quality and reliability, compare cost. Where separate investigations run in parallel, record total work and elapsed time separately. A token count alone cannot tell us how much work was necessary.

In [10E.2](../field-notes/studies.md#cape-10e2), more attempts exhausted the allowance after a truthful hint. The same observation could arise from interrupted useful search or wasted effort. Our [efficiency conclusion](../../AGENTS.md#reasoning-sufficiency) explains how to examine that distinction.

### Connecting realization to effective intelligence

Consider $N$ equally weighted targets. Before imposing the agent’s budget, $X$ are possible on at least one allowed execution and $R$ admit a guarantee, with $0<R\le X\le N$. Let $\eta_A$ be the fraction of those $R$ that the agent guarantees within budget. For this measure of coverage,

$$
I_{\mathrm{eff}}=\frac{X}{N}\cdot\frac{R}{X}\cdot\eta_A
=\frac{R}{N}\eta_A.
$$

In [the budget model](../../experiments/budgets/02-budget/README.md), a fixed strategy succeeds whenever its work fits. If mandatory overhead $H$ adds to every objective’s work in the same units, the agent has $B-H$ units left. For a saving $0\le\delta\le H$, reducing overhead by $\delta$ leaves the same capacity as raising the budget by $\delta$. This equivalence depends on preserving the strategy, useful observations and guarantees. Coverage changes only for objectives crossing the budget threshold.

### How an abstraction should scale

Let $D$ be the reference demand and $H(D)$ the additional work. The objective fits when $D+H(D)\le B$. Measure both the overhead at the current demand and how fast it grows as demand increases. A lower growth rate alone cannot establish a lower total cost.

### Three interfaces that tie on the smallest task

These illustrative overheads agree at $D=10$. Each cell counts extra work only.

| Reference demand | Constant $10$ | Proportional $D$ | Quadratic $D^2/10$ |
| ---: | ---: | ---: | ---: |
| 10 | 10 | 10 | 10 |
| 100 | 10 | 100 | 1,000 |
| 1,000 | 10 | 1,000 | 100,000 |
| 10,000 | 10 | 10,000 | 10,000,000 |

[One agent, four interfaces](../../experiments/budgets/04-scaling/README.md) adds affine overhead $5+D/2$. At $D=120$, total costs are 130 for constant overhead and 1,560 for quadratic overhead. The twelvefold difference follows from these specified functions.

## The gap to the attainable optimum

Score a fixed workload under the same budget, acceptance criteria and guarantees. For each interface let $V$ be the best score attainable with its available observations and $S$ the score the agent earns. The realization gap satisfies

$$
G=V-S,\qquad \Delta S=\Delta V-\Delta G.
$$

Compare like scores. A mean over disturbances needs an optimum for that mean. A promise to deliver under every disturbance needs an optimum for guaranteed delivery. A single lucky outcome can exceed a policy’s expected score. An agent can lose ground when its gap grows faster than the optimum improves. Predicting that change requires an account of the agent’s decisions.

### Two forecasts before testing

The [A4 bookbinding result](../../experiments/counterexamples/a4-combined/evidence/README.md#scores-at-seven-calls) was known. The two lower prices were forecasts for [The Seventh Call](../../experiments/prediction/11c-interface/README.md). Sprint always chooses the extended draft and trusts a cached address. Its complete path costs $4+r+cP+2Z$ calls. The four base calls stage, settle, publish and audit. Here $r$ counts repairs, $P$ indicates a plain job requiring conversion at price $c$, and $Z$ indicates a stale address.

The six equally likely repair counts are $0,0,1,2,3,3$. Write $F(k)=\Pr(r\le k)$. With seven calls, a current address leaves three calls for repairs and conversion. A stale one leaves one. A third of addresses are current, and four fifths of the workload requires conversion. The factors are independent. The predicted delivery rate is

$$
s(t)=\tfrac13 F(3-t)+\tfrac23 F(1-t),\qquad
\widehat S(c)=\tfrac45s(c)+\tfrac15s(0).
$$

| Extra conversion calls | Weighted delivery | Gap to the attainable 100% |
| ---: | ---: | ---: |
| 2, known baseline | 4/15 | 11/15 |
| 1, forecast | 22/45 | 23/45 |
| 0, forecast | 2/3 | 1/3 |

An early estimate of 40% at one call counted only one zero-repair outcome. Including both corrected the forecast to 48.89% before testing. Both [recorded forecasts](../../experiments/prediction/11c-interface/evidence/FORECAST.md) held for books. The first saving rescued no clock jobs because no eligible clock path cost eight calls.

## CAPE 11 · Proposed experiments

The five questions in this series now have recorded results. The study files preserve their original predictions.

| Study | Question tested |
| --- | --- |
| [11A · The Island Post](../../experiments/prediction/11a-prediction/README.md) | Can we predict the gap for a known decision rule? |
| [11B · The Print Room](../../experiments/prediction/11b-value/README.md) | Can more accurate estimates lead to a worse choice? |
| [11C · The Seventh Call](../../experiments/prediction/11c-interface/README.md) | Which jobs cross a fixed budget when one operation gets cheaper? |
| [11D · The Alpine Survey](../../experiments/prediction/11d-transfer/README.md) | Does a fitted rule transfer to unfamiliar tasks and interfaces? |
| [11E · The Portrait Gallery](../../experiments/prediction/11e-design/README.md) | Can a forecast select a useful design despite an error in the gain estimate? |

## How we could test the hypothesis

For a live-agent follow-up, fix the workload, authority, resources and evaluation criteria. Record the predictions, baseline and rejection thresholds before scoring reserved cases. Vary the interface and track the strategy selected, the work required and the verified outcome. Keep failed and impossible cases in the denominator. Report average success and guaranteed coverage separately. Transfer to new agents and tasks remains an empirical question.

The [10D and 10E findings](../conclusions/evidence.md#what-10d-and-10e-changed) motivated [10F](../field-notes/studies.md#cape-10f). Across 178 targets, raising the confirmed output ceiling from 2,048 to 8,192 eliminated cutoffs. The change in delivery remained uncertain. [The replication](../conclusions/evidence.md#what-10f-could-distinguish) distinguishes how much work a model could do from how much it did.

The [inspection calculation](decision-cost.md) isolates a different quantity. How many observations can an interface require before an agent can decide safely? To connect that bound to actual agent performance, vary the interface on matched tasks and measure the agent’s effort, chosen actions and verified outcomes separately.
