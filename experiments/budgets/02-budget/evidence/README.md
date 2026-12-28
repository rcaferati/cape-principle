# CAPE 02 · The cost of managing the interface

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/02-budget` from the repository root. This uses the recorded inputs and checks the result offline.

> **The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue the objective.**

Can we predict the fraction of feasible objectives an agent can reliably achieve? We can when we know what those objectives demand and when both kinds of work compete for one limited resource.

[Open the interactive example](index.html) · [Read the simulator](demo.js) · [CAPE principles](../../../../research/mathematics/study-notes.md)

## From a budget to a prediction

Fix an agent, its strategy and a set $\mathcal R$ of $R>0$ equally weighted objectives. Each objective can be guaranteed under the external rules given enough reasoning capacity. Hold that set fixed across the interfaces being compared. For example, every interface might permit exactly one final write. Charge the agent's own limited budget only when predicting how much of that set it can realize.

For each objective $g$ define three quantities in the same units.

| Symbol | Meaning |
| --- | --- |
| $B$ | Capacity available for one attempt |
| $d_A(g)$ | Work the agent needs to guarantee the objective through the reference interface |
| $h_{A,I}(g)$ | Extra work the agent must perform through interface $I$ |

Assume the work adds, the strategy succeeds whenever the required work fits, and additional capacity can be left unused. When using worst-case costs, either show that both worst cases can occur together or compute the joint cost directly. Separate worst-case bounds can overstate the total.

An objective counts exactly when $d_A(g)+h_{A,I}(g)\le B$. Counting those objectives gives the predicted realization factor

$$
\widehat{\eta}_A(B,I)=\frac{1}{R}\sum_{g\in\mathcal R}
\mathbf{1}\!\left[d_A(g)+h_{A,I}(g)\le B\right].
$$

If the costs are only necessary lower bounds, this expression gives an upper bound on realization. To predict actual performance, we also need evidence that the agent can succeed at that cost.

Let $F_A(b)$ denote the fraction of these objectives the agent can guarantee with budget $b$ on the reference interface. For constant overhead $h$, each condition reduces to $d_A(g)\le B-h$. Substitution gives

$$
\boxed{\widehat{\eta}_A(B,h)=F_A(B-h)}
$$

Take $F_A(b)=0$ for negative budgets. For $0\le\Delta\le h$, the model predicts

$$
\widehat{\eta}_A(B,h-\Delta)=\widehat{\eta}_A(B+\Delta,h).
$$

Saving a unit of overhead has the same effect on coverage as adding a unit of capacity. Only objectives with $B-h<d_A(g)\le B-h+\Delta$ become newly achievable. Savings may leave coverage unchanged.

If $N$ is the total number of target objectives, the predicted fraction of all targets achieved is $(R/N)\widehat{\eta}_A$. An interface that makes some objectives impossible changes $R$ or its membership. An interface that forces extra bookkeeping can leave $R$ unchanged and still lower realization. Keep these effects separate.

## A case we can solve exactly

An agent must mark a document ready if and only if all $k$ checks pass. Four unrelated settings must survive unchanged. Each inspection reveals one independent Boolean value. There is no bulk read. Local Boolean operations and a single final write are free. The interface requires the agent to supply $h$ current settings explicitly and preserves the other $4-h$ itself.

**Necessity.** Consider an input where every check passes. If the agent skips one check, flipping that check produces an indistinguishable input requiring the opposite answer. If it skips one required setting, flipping that setting produces an indistinguishable input requiring a different write. The same input therefore requires at least $k+h$ inspections.

**Sufficiency.** Read checks until one fails or all pass. Read each required setting once. Submit the answer and those settings. This takes at most $k+h$ inspections. Together the two arguments establish the exact worst-case cost.

Take one objective for each $k$ from 1 to 8. Each counts once, and only if **every** input of that size is handled correctly. For integer budgets the result is

$$
\eta_A(B,h)=\frac{\min(8,\max(0,B-h))}{8}.
$$

| Budget | Four manual settings | Two manual settings | Automatic preservation |
| --- | ---: | ---: | ---: |
| 4 | 0/8 | 2/8 | 4/8 |
| 8 | 4/8 | 6/8 | 8/8 |
| 12 | 8/8 | 8/8 | 8/8 |

The [first example](../../../reliability/01-order/evidence/README.md) examined different outcomes caused by timing. Here every interface is deterministic, and all eight objectives are possible with sufficient resources. The difference comes entirely from the inspections the agent must spend on unrelated state.

## Why average overhead can mislead

Take four objectives requiring 1, 2, 3 and 4 inspections. The budget is 4. Two interfaces impose exactly the same distribution of overhead.

| Extra inspections by objective | Total inspections by objective | Guaranteed |
| --- | --- | ---: |
| 0, 0, 2, 2 | 1, 2, 5, 6 | 2/4 |
| 2, 2, 0, 0 | 3, 4, 3, 4 | 4/4 |

The first interface charges the tasks with the least spare capacity. When overhead varies, its relationship to task difficulty matters. The per-objective formula keeps that information.

## Verify and challenge the prediction

The exhaustive check covers 13 budgets, 5 interfaces and $16\sum_{k=1}^8 2^k=8{,}160$ inputs per pair. All 530,400 executions together verify the implementation against the prediction. The proof establishes why the threshold holds.

For a real agent, establish the reference curve on a fixed task family, measure the added work independently, then predict results at previously unused combinations of interfaces and budgets. Fix the success criterion in advance. If a real agent sometimes fails, a curve of success probabilities can be tested separately from the strict guarantees used here.

If the curves fail to align after shifting by the predicted overhead, investigate whether the interface also supplies useful information, changes the strategy, or consumes a different resource. Time spent waiting need not consume reasoning capacity. The example measures inspections. It establishes no universal conversion from seconds, tokens or uncertainty in bits to intelligence.
