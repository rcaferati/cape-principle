# The mathematical formalism of CAPE

*The CAPE Principle for Agentic Systems · On the Architecture of Effective Intelligence*

[The CAPE Principle](README.md) · [The CAPE Reference](REFERENCE.md) · [Evidence](research/conclusions/evidence.md) · [Experiments](experiments/README.md) · [Mathematical connections](docs/attribution.md#mathematical-connections)

**Question.** Given the same authorized objective and resources, what can an agent deliberately achieve, what can it know before acting, and what does it actually deliver when its environment changes?

## Read by question

| Question | Definitions and proofs |
| --- | --- |
| What must stay fixed? | [§1 The comparison](#1-the-comparison) · [§2 The two scores](#2-the-two-scores) |
| Which choices can the interface preserve? | [§3 Freedom and prediction](#3-freedom-and-prediction) · [§4 Information and choice](#4-information-and-choice) |
| What can the agent deliver within budget? | [§5 Effective intelligence](#5-effective-intelligence) · [§6 Resources and operational burden](#6-resources-and-operational-burden) |
| Where did the agent lose an opportunity? | [§7 The realization gap](#7-the-realization-gap) · [§8 Allocating effort](#8-allocating-effort) |
| How do we choose an interface and test the prediction? | [§9 Comparing designs](#9-comparing-designs) · [§10 Testing claims](#10-testing-claims) |

**Reading convention.** Each bold label classifies the block that follows it, including its displays and tables, up to the next label or heading. Definitions choose meanings. Models specify a world to analyze. Assumptions restrict a result. Identities follow by substitution. Theorems and corollaries require the stated premises. Proofs supply the arguments. Examples and counterexamples establish possibilities. Findings report observations within a study. Hypotheses and conjectures require tests. A design principle and an aspiration express values.

## The two foundations

**Hypothesis H1 · Effective Intelligence Hypothesis.**

> The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.

**Design principle · The CAPE Principle.**

> Maximize expressive freedom. Minimize uncertainty about the consequences of actions.

**Scope.** H1 concerns the magnitude of an effect. The principle specifies two design aims. Neither follows from the other. The mathematics below identifies conditional guarantees, quantities to measure and ways either aim can be missed. [Section 10](#10-testing-claims) makes a version of H1 testable.

## 1. The comparison

**Definition D1 · Four specifications.** Write one comparison case as

$$
\mathcal C=(g,E,B,A).
$$

| Specification | What must be supplied | Example of varying this specification |
| --- | --- | --- |
| Objective $g$ | The intended outcome, who may decide what, protected state, required evidence and the scoring rule | Which alternatives matter or which histories are acceptable |
| Environment $E$ | Initial conditions, possible actions, consequences, disturbances and observations available before each choice | Which actions compose, when a receipt arrives or what a retry does |
| Resources $B$ | The allowance, units, cost accounting and limits, including search, setup, execution, recovery and verification where charged | A work cap, deadline or memory limit |
| Agent $A$ | The rule or distribution of behavior given the evidence, including exploration, stopping and errors | How the agent chooses and uses a strategy |

**Convention.** An interface $I$ specifies part of the environment. Write $E[I]$ when the rest is held fixed. Hold the agent's decision rule fixed when comparing interfaces. The rule can respond differently to different menus. For a workload, replace the single brief by a specified collection with explicit weights and a rule for when each brief is revealed.

**Normative assumption.** Authority comes from the brief and its governing constraints. Technical access, a high score and a correct prediction confer no permission. Keep the authority to publish distinct from the ability to produce a draft.

**Model M1 · Finite decisions.** Use finite sets and a finite horizon unless stated otherwise. A goal is revealed before the first choice unless the comparison explicitly postpones it. A full history $h$ records what has happened. The evidence $z_t$ includes only information available to the decision maker by step $t$, including any retained observations and known budget. A policy $\pi$ maps that evidence to a command or distribution over commands. The benchmark may choose among implementable policies. The agent specification fixes which policy the agent uses. Indistinguishable histories require the same decision rule. Any randomization is independent of hidden facts conditional on that evidence.

**Definition D2 · Consequences.** Let $C_E(g,\pi)$ contain the complete traces possible under $\pi$ from the specified starts, including all admitted disturbances and policy variation. A trace records intermediate effects, costs, verification and the terminal result. Include failures, refusals and timeouts explicitly. Let $T_g$ contain the traces that meet the brief. A safe stop can preserve a protection while failing a delivery requirement.

**Definition D3 · Eligibility.** Specify the allowed controller implementations, including any limits on memory, lookup and branching. Let $\Pi_E(g,B)$ contain implementable, evidence-respecting policies whose commands are authorized and whose costs fit $B$ on every admitted execution. Require a nonempty trace set and account for every admitted start and disturbance. Write $\Pi_E(g,\infty)$ for a relaxation of the priced limits alone. Every previously eligible policy must remain available with the same traces. For example, it can still enforce the original cap internally. Keep permissions, the action vocabulary and the chosen horizon fixed. A system that blocks an invalid request can model the rejection as an explicit failed transition. Report actual violations separately.

**Assumption A1 · Comparability.** Specify the same outcome test, authority, cost units, horizon, starting cases and disturbance contract on both sides. Compare traces through a common description that retains every property needed to decide acceptance. When an intervention changes another input too, identify the combined intervention.

## 2. The two scores

**Definition D4 · Scoring.** Two useful policy scores for a known goal are

```math
J_{\mathrm{all}}(\pi)=\mathbf 1\{\varnothing\ne C_E(g,\pi)\subseteq T_g\},
\qquad
J_{\mathrm{mean}}(\pi)=\mathbb E[\mathbf 1\{\tau\in T_g\}].
```

**Convention · Graded outcomes.** For a graded mean score, replace the indicator inside the expectation by a declared bounded verified reward $r(\tau)$, such as the number of usable stamps. A guarantee still needs a specified acceptance set $T_g$.

**Assumption A2 · Disturbances and weights.** For the mean, supply the probability law of starts, disturbances and random choices producing trace $\tau$. For a guarantee, include every admitted trace even when its estimated probability is small. For multiple objectives, declare the weights before evaluation. Averaging per-goal guarantees asks a different question from averaging individual executions.

**Definition D5 · Opportunity and delivery.** Choose one score $J$ and one policy class. Write

$$
V=\max_{\pi\in\Pi_E(g,B)}J(\pi),
\qquad S=J(\pi_A).
$$

$V$ is the attainable optimum. $S$ is the agent's verified performance under the same test. Use $S$ as the operational measure of effective intelligence for that comparison. A sample average estimates an expected $S$. A successful trial alone cannot establish a guarantee.

**Assumption A3 · Benchmark.** Assume the policy class contains the actual policy and attains its maximum. A permitted stop scoring zero can supply a baseline for delivery. An authorized request that a guard blocks can be scored as a failed transition. If the agent actually exceeds its authority or budget, retain the failed case and record the violation. The inclusion premise then fails. Report the raw result separately from claims that require membership in $\Pi_E(g,B)$. A zero score alone cannot make a policy eligible.

**Theorem T1 · A limited minimality result.** Across finite problems, recovering $(V,S)$ in general requires preserving six distinctions within D1. These are the target outcome, authority, consequences, timely evidence, feasibility and behavior.

**Proof by paired examples.** Each row starts independently with $(V,S)=(1,1)$ under guaranteed delivery. Allow exactly one decision. Normally command $i$ produces $i$ for $`i\in\{0,1\}`$, costs $i+1$, and the allowance is two. Include a zero-scoring stop. In the authority row the agent may always submit a request. A fixed guard checks permission to execute, and a denial scores zero. Only the named input changes within a row. The guard rule, observation mechanism for the budget and action costs stay fixed. Their outputs can change when their inputs change.

| Changed input | Before and after | New $(V,S)$ |
| --- | --- | --- |
| Target outcome | Always choose 0. Change the target from 0 to 1. | $(1,0)$ |
| Authority | Target 0 and always request 0. Reserve execution of 0 for the user. | $(0,0)$ |
| Consequences | Target 0 and always request 0. Now either command can produce either result. | $(0,0)$ |
| Evidence | Target 0. One of two possible states reverses the command mapping. Reveal the state, then hide it. The rule uses the signal when present and otherwise chooses 0. | $(0,0)$ |
| Feasibility | Target 1. Reduce the allowance to one. The rule chooses 1 when affordable and stops otherwise. | $(0,0)$ |
| Behavior | Target 0. Change the rule from always choosing 0 to always choosing 1. | $(1,0)$ |

In each row the other five inputs are identical across the pair. A function of those five alone would return the same answer twice. The examples require the distinctions to survive somewhere in the description. They establish neither a uniquely minimal representation nor the sufficiency of any proposed list of fields.

## 3. Freedom and prediction

**Definition D6 · Available, effective and realized freedom.** For a finite set of distinct intentions $\mathcal G$, define the set of reliably achievable objectives at budget $B$ by

```math
\mathcal F_E(B)=\{g\in\mathcal G\mid
\exists\pi\in\Pi_E(g,B),\quad
\varnothing\ne C_E(g,\pi)\subseteq T_g\}.
```

Available choices relax the priced limits. Effective choices impose them. Realized choices use the agent's actual policy. For each layer state whether success requires one possible execution, a specified success probability or a guarantee. The set above uses a guarantee and a goal revealed before the policy is chosen. The policy may branch on information received in time. If the goal arrives later, require a common policy until disclosure as in [Section 4](#4-information-and-choice).

**Counterexample · Hidden state.** A hidden coin determines which of two keys works. The agent may try one key. Each state admits a correct key. Neither fixed key works in both. Existence of a solution in each hidden state, $`\forall h\,\exists a`$, is weaker than existence of one policy that solves all of them, $`\exists\pi\,\forall h`$. Revealing the state before the choice allows one branching policy.

**Definition D7 · Predictability of a property.** Fix a goal, the evidence $z$ available at commitment and a command or continuation $a$. Specify which policies the forecaster considers possible, including earlier choices and later continuations. Write $C_E(z,a)$ for all traces from those policies compatible with that evidence and choice. Let $p$ retain just the consequences being forecast. For a finite nonempty set of possibilities define

```math
U_E(z,a,p)=\log_2 |\{p(\tau)\mid\tau\in C_E(z,a)\}|.
```

**Identity.** $U=0$ exactly when every compatible execution agrees on $p$. This [Hartley measure](https://doi.org/10.1002/j.1538-7305.1928.tb01236.x) counts possibilities in bits. It uses no probability law. If either of two protected files will be overwritten, the binary verdict “a violation occurs” is certain, while the identity of the affected file has one bit of uncertainty. An agent's forecast can be inaccurate even when a correct forecast exists.

**Example · What the forecaster knows.** Two policies prepare different drafts and then issue the same publish command. If the evidence leaves both preparations possible, the target has one bit of variation. Given either fixed deterministic preparation it has zero. Changing the odds of the two possible targets from 50/50 to 99/1 leaves the two-target count unchanged.

**Example · Who controls variation?** In [01](experiments/reliability/01-order/README.md) take $n\ge2$ distinct cards and every arrival order. For a fixed request, appending on arrival permits $n!$ final orders and guarantees no requested order. Alphabetical sorting and collecting in request order both have $U=0$ for the final order. Sorting guarantees one intention. Ordered collection guarantees $n!$. If partial publication matters, retain the sequence of writes in $p$.

**Theorem T2 · Preserving reliable freedom.** Under A1 suppose every eligible policy in $E_1$ has an eligible counterpart in $E_2$ for the same goal, with

$$
\varnothing\ne C_{E_2}(g,\pi')\subseteq C_{E_1}(g,\pi)
$$

on the shared description of consequences. Then $\mathcal F_{E_1}(B)\subseteq\mathcal F_{E_2}(B)$.

**Proof.** Take a goal in the old set and choose its witnessing policy. All its traces belong to $T_g$. Every trace of its counterpart therefore belongs to $T_g$. The counterpart is affordable, authorized and has possible executions. It witnesses membership in the new set. Strict growth requires some additional goal to gain a witness.

**Limits of T2.** A smaller count of consequences could replace a good result with a bad one. Inclusion does the work in T2. Even inclusion leaves probabilities free to change and says nothing about which policy the agent chooses. If all earlier policies remain feasible with unchanged scores, adding an optional operation cannot lower the optimum. A change in how the agent searches the menu can still reduce $S$.

**Restricted converse to T2.** Under A1 fix a shared trace space $\Omega$, the budget and, in each environment, the eligible policies and all their nonempty trace sets. Vary only the acceptance set $T$ over every subset of $\Omega$. The policy may be selected after learning $T$. Every old guarantee survives **if and only if** for each old policy there is an eligible new policy whose trace set is a nonempty subset of the old policy’s trace set.

**Proof.** T2 gives sufficiency. For necessity, take any old policy and let $T$ be exactly its trace set. It guarantees $T$, so some new policy must guarantee $T$ too. That policy is the required counterpart. For finite trace families it suffices to check the [inclusion-minimal sets](research/mathematics/guarantee-preservation.md#which-sets-need-checking).

### Both halves of the CAPE Principle

**Proposed model · A joint test of the two design aims.** Fix a description $p$ of effects the caller wants to predict, such as which files will change. Keep all hard requirements in $T_g$. For a tolerance $u\ge0$ in bits, ask which intentions have a *single* policy that guarantees delivery and bounds variation across all admitted starts, before the caller receives any distinguishing signal. Write $`p(C)=\{p(\tau)\mid\tau\in C\}`$. Define

```math
\mathcal F_{E,p}(B,u)=
\left\{g\in\mathcal G\ \middle|\ \begin{aligned}
&\exists\pi\in\Pi_E(g,B),\\ &\varnothing\ne C_E(g,\pi)\subseteq T_g,\\ &|p(C_E(g,\pi))|\le 2^u
\end{aligned}
\right\}.
```

**Corollary · Compare sets across tolerances.** At $u=0$ every included intention has a policy whose specified effect takes exactly one possible value. Raising $u$ only relaxes a constraint. Once the constraint is inactive the set equals $\mathcal F_E(B)$. Under T2, if the common trace description retains $p$, the new environment preserves this set by inclusion at **every** tolerance. Indeed, $C'\subseteq C$ implies $p(C')\subseteq p(C)$, so the same counterpart witnesses both promises.

**Example · Predicting a score or a path.** In [The Price of Certainty](research/mathematics/predicting-the-path.md), fix a program at submission and require the exact final score in every arrival order. Forecasting that score adds no constraint. Forecasting the complete sequence of applied states does. With three operations, restoring submission order for a one-unit fee guarantees 210 scores along one path each. Applying ensemble cues first for free guarantees 75 with one path and 615 with at most two. At $u=0$ the paid rule preserves every ensemble-first choice and adds 135. At $u=1$ the inclusion reverses and ensemble-first adds 405. Each score gets its own program.

**Changing the forecast property.** Still at zero uncertainty, retain the sequence of changes to each instrument and omit the timing between instruments. Ensemble-first now guarantees all 1,155 reachable scores. The original [Conductor](demonstrations/conductor/README.md#one-intention-six-deliveries) judges the final score. The path comparisons are retrospective.

**Counterexample · Timing of the forecast.** A job must update the selected draft, either A or B. One command always updates the selected draft. Across starts there are two possible targets, so the range is one bit. If the caller can see the selection immediately before committing and it stays fixed, the target is then certain. Hiding the selection keeps the two possible targets and removes that certainty.

**Definition · Prediction at commitment.** Fix the same forecast point for both environments. Account for every admitted trace, recording a stop if necessary. Here the forecaster conditions on a fixed policy. For each policy let $Z_\pi$ be its reachable evidence values there and $C_\pi(z)$ the subset of its traces with evidence $z$ at that point. For a forecast about an already selected command, include the command in $z$ as in D7. To require a bound at this point, replace the last inequality of the joint test by

$$
\max_{z\in Z_\pi}\log_2 |p(C_\pi(z))|\le u.
$$

**Example · Randomized choice.** A policy draws one of two layouts. Each command reliably produces its named layout. Before the draw there are two possibilities, giving one bit. Once the chosen command is known, each evidence class has one possible layout, giving zero bits. If the executor draws the layout only after commitment, the caller still faces one bit at commitment.

**Corollary · Evidence matters.** For this conditional test, a sufficient extra premise for preservation is that each new reachable evidence class of the counterpart has projected effects contained in those of some old class. Taking sizes, logarithms and then maxima preserves the bound. Inclusion after pooling all starts alone cannot establish it, as the selected-draft example shows.

**Interpretation.** This gives one way to compare designs without setting an exchange rate between an extra choice and an extra bit of uncertainty. If the sets cross, the brief must decide which choices and effects matter. A novel texture can vary freely when $p$ tracks publication and protected components. A guarantee about the exact texture would require a different $p$.

## 4. Information and choice

**Model M2 · A single decision.** Assume at least one possible history. Let $H(z)$ contain all histories compatible with signal $z$. In history $h$, let $D(h)$ be the affordable, authorized responses guaranteeing the required result there. Assume a common response vocabulary. Any selection of one feasible response per signal must be jointly implementable as a lookup within the stated limits. Include its cost or explicitly make it free.

**Theorem T3 · Sufficient evidence.** A decision rule can guarantee success exactly when every reachable signal has

$$
D^*(z)=\bigcap_{h\in H(z)}D(h)\ne\varnothing.
$$

**Proof.** The same evidence requires a common response. For a randomized guarantee, every response in its support must work. Any successful response belongs to every set in the intersection. Conversely, choose one member per signal and use the resulting lookup. In a sequence, use complete continuation policies that branch only on later evidence. A common first move alone gives no such guarantee.

**Corollary · One success versus every choice.** Suppose each command directly selects one distinct meaningful option, its meaning is fixed across histories and every menu is nonempty. All valid options survive exactly when $D^*(z)=D(h)$ for every compatible $h$. Since the intersection is contained in each menu, this is equivalent to identical menus within each signal class. If the executor can select an implementation itself, compare the caller's selectable intentions instead.

**Theorem T4 · Minimum messages for choice.** Retain M2 and the nonempty direct-choice menus of the corollary. Assume at least one possible history. A deterministic encoder sees the true history before the choice. Its fixed-length message is the receiver's only information about the history. Encoding, communication and lookup are free and leave the menus unchanged. The smallest message counts for one success and full choice are respectively

```math
m_{\mathrm{one}}=\min_{L}\{|L|\mid \forall h,\ L\cap D(h)\ne\varnothing\},
\qquad m_{\mathrm{all}}=|\{D(h)\mid h\in H\}|,
```

where $H$ is the set of possible histories and $L$ ranges over command subsets.

**Proof.** One decoded action per message must collectively meet every menu. Conversely, the encoder can name a valid member of a smallest such set. Full choice requires distinguishing different menus by T3's corollary, and identifying the menu suffices. A fixed-length binary code needs $\lceil\log_2 m\rceil$ bits because $b$ bits distinguish at most $2^b$ messages.

**Example.** If A always works and every subset of $k$ optional layouts may also work, a constant answer suffices for one success. Keeping every choice selectable needs $2^k$ messages, hence $k$ bits. A perfect delivery score can hide lost agency. See [one success or every choice](REFERENCE.md#one-success-or-every-choice).

**Corollary · The price of choosing later.** Fix an authorized preparation $a$ of cost $c(a)$ leaving a known state. Afterward exactly one request from a finite nonempty set $\mathcal G$ is revealed in full. Let $d_a(g)$ be the minimum worst-case further cost of guaranteeing and verifying $g$, or $+\infty$ if impossible. Use a finite scalar budget $B$ and nonnegative additive costs. Include selection and storage costs once. Write the set of individually affordable goals and the threshold for all branches as

```math
\mathcal F_B(a)=\{g\in\mathcal G\mid c(a)+d_a(g)\le B\},
\qquad T(a)=c(a)+\max_{g\in\mathcal G}d_a(g).
```

**Proof and scope.** To retain every choice, a common rule must select and execute a continuation once the request is revealed. For the threshold calculation assume one such rule attains the separate minima for all finite branches, and each branch has at least one admitted execution. If a goal is impossible, no finite budget suffices. Otherwise every promise covering all goals must fund the most expensive branch and the common rule pays only for the selected one. This gives the exact threshold $T(a)$. Without joint implementation it is a lower bound.

### Cost of restricting requests

**Which requests can still arrive?** The restricted menu must already be enforced by the brief or by a feasible, authorized operation whose cost is included. Permission alone does not exclude a request. If the preparation fits and the brief or preparation already limits requests to a nonempty $\mathcal F_B(a)$, the common rule can promise that entire menu.

If enforcing a proposed menu $M$ costs an additional $k_a(M)$ before the request and leaves the continuations unchanged, the rule that realizes their separate minima must fit

$$
c(a)+k_a(M)+\max_{g\in M}d_a(g)\le B,\qquad M\ne\varnothing.
$$

Charge the restriction once. If it changes the prepared state, recompute the continuations from that state. If other requests in $\mathcal G$ can still arrive, the same policy must handle them within budget and authority, as required by D3. A permitted refusal may suffice, with zero delivery credit. An empty affordable set promises no delivery.

**Counterexample · No fallback.** A free preparation leaves one unit for either $x$ or $y$. Their only authorized responses cost one and two respectively. With neither a refusal nor a way to exclude $y$, the set $`\{x\}`$ is individually affordable but no policy after this preparation meets D3 for both requests. If only $x$ can arrive, it fits. If excluding $y$ takes the last unit, the agent can no longer promise $x$.

**General test.** Let $\Pi_B(a;\mathcal G)$ contain the policies eligible on every admitted request following $a$. The menus that one can promise while all requests remain admitted are

```math
\mathcal M_B(a)=\{M\subseteq\mathcal G\mid
\exists\pi\in\Pi_B(a;\mathcal G)\ \forall g\in M,\ J_{\rm all}(\pi\mid a,g)=1\}.
```

The branch score includes the preparation and every admitted execution for that request. Two menus can each have a witness without their union having one.

**Corollary · Cost of a saving.** Under the common-rule assumption let a cheaper preparation $a$ save $s=c(b)-c(a)\gt 0$ against $b$ and change the finite worst continuation cost by $r=\max_g d_a(g)-\max_g d_b(g)$. Assume both thresholds are finite. Then $T(a)-T(b)=r-s$. A previously affordable full promise fails exactly for $T(b)\le B\lt T(a)$. This interval has width $\max(0,r-s)$, also its count of integer budgets for integer endpoints. In [the eight-cover example](research/mathematics/future-freedom.md#one-call-saved-four-choices-lost), saving one call adds five later. The threshold rises from 43 to 47 and budgets 43 through 46 lose the promise.

### Promising a choice before inspection

**Corollary · Three scores for one policy.** Fix a common preparation, a finite nonempty request set and one eligible policy. Only one request will arrive. Let $X_g(h)$ indicate certified delivery of request $g$ on history $h$ under every admitted disturbance. A permitted refusal scores zero. Set $J(h)=\min_g X_g(h)$. Sample a history $H$ from a declared finite population and independently draw a request with weights $p_g$.

Suppose the policy begins with a common sequence of exact observations determined by the history, independent of which request follows. Let $H_t(h)$ contain all possible histories sharing the handoff signal and first $t$ observations of $h$, even those of zero probability. The observations count against the same budget throughout. Keep the final verdicts fixed as the time of commitment changes.

```math
Q_t=\mathbb E_H\!\left[\min_{h'\in H_t(H)}J(h')\right]
\ \le\ P=\mathbb E_H[J(H)]
\ \le\ A=\mathbb E_H\!\left[\sum_g p_g X_g(H)\right].
```

**Proof.** The actual history belongs to its evidence class, so the minimum over the class cannot exceed its joint verdict. Its worst request scores at most its weighted average. Here $Q_0$ measures justified promises at handoff, $P$ measures histories retaining every choice and $A$ measures success on a sampled request. The difference $P-Q_t$ is exactly the probability of a successful joint verdict sharing evidence with a failure. As evidence accumulates without forgetting, the classes shrink and $Q_t$ cannot decrease. Equality $Q_t=P$ holds exactly when every positive-probability history with $J=1$ belongs to a class containing only successes.

**Connection to rough sets.** Group histories by the evidence available at commitment. Let success mean that every request can be honored. The union of all groups containing only successes is [Pawlak’s lower approximation](https://bcpw.bg.pw.edu.pl/Content/1721/PDF/PawlakOriginal.pdf#page=2) of the success set. Its probability is $Q_t$. The remaining successes form the internal edge, with probability $P-Q_t$.

**Scope.** To issue the promise, the reader must also be able to recognize the qualifying evidence within the stated limits. Paying for different observations or changing a continuation can change the verdicts themselves. [The Promise Before the Read](research/mathematics/advance-promises.md) derives the optimal counts for a fixed-length handoff and shows how four label changes can remove 6,720 advance promises while preserving every final answer.

## 5. Effective intelligence

**Model M3 · Guaranteed coverage.** Take $N\gt 0$ equally weighted, distinguishable goals. The goal is known before policy selection. Each goal gets a fresh allowance. Assume the best per-goal policies can be combined into one rule that selects by the revealed goal, with the costs of selection included or explicitly waived. Otherwise optimize over implementable joint policies for the workload and treat separate per-goal optima as upper bounds.

**Proof of the upper bound.** Let $\pi_g$ denote the behavior induced for goal $g$ by a joint rule $\pi$. Assume each induced policy $\pi_g$ belongs to $\Pi_E(g,B)$ and the weights $w_g$ are nonnegative and sum to one. For per-goal scores $J_g$,

$$
\max_{\pi}\sum_g w_g J_g(\pi_g)
\le \sum_g w_g \max_{\sigma\in\Pi_E(g,B)}J_g(\sigma).
$$

Each term on the left is bounded by its own optimum. For attained maxima, equality holds exactly when one feasible joint rule realizes those optima on every positive-weight goal. Each weighted shortfall is nonnegative, so all must vanish for their sum to vanish. Eligibility still covers admitted zero-weight cases. Choosing a different preparation for each goal before the user reveals it can violate this condition.

**Definition D8 · Five counts.** Count each goal once per row when it meets that row's test. Hold the acceptance rule fixed. Guarantees include every supported choice of a randomized policy. A rate of successes across sampled replies estimates a different quantity, even if each particular reply is tested against every disturbance.

| Count | Membership test |
| --- | --- |
| $N$ | The goal belongs to the workload. |
| $X$ | Some policy in $\Pi_E(g,\infty)$ has at least one acceptable execution before priced limits. |
| $R$ | Some such policy guarantees the goal before priced limits, so $R=\lvert\mathcal F_E(\infty)\rvert$. |
| $K$ | Some policy guarantees it within budget, so $K=\lvert\mathcal F_E(B)\rvert$. |
| $Y$ | This agent's policy guarantees it within budget. |

**Theorem T5 · Decomposition of missed coverage.**

$$
0\le Y\le K\le R\le X\le N,
$$

$$
N-Y=(N-X)+(X-R)+(R-K)+(K-Y).
$$

**Proof.** An actual guarantee witnesses an affordable guarantee. Relaxing the price limit retains that witness. A guarantee with a nonempty trace set supplies at least one acceptable execution. These nested sets partition missed goals into four disjoint groups. In order they are impossible under the authorized rules, possible only without a guarantee, guaranteed only beyond budget, and affordable but unrealized. The last equality telescopes.

**Identity I1 · Two ways to normalize.** With M3 the optimum is $V=K/N$ and the agent's effective intelligence for this test is $I_{\mathrm{eff}}=S=Y/N$. CAPE's realization factor is $\eta_A=Y/R$. Substituting and cancelling gives

$$
\boxed{I_{\mathrm{eff}}
=\frac{X}{N}\frac{R}{X}\eta_A
=\frac{R}{N}\eta_A
=\frac{K}{N}\frac{Y}{K}}.
$$

**Domain.** Use each ratio only with positive denominator. If $K=0$, then $Y=0$ and $S=0$, while $Y/K$ is undefined. Use counts when a stage is empty. For fixed nonnegative weights totaling one, the same cancellations apply to the masses of the nested sets.

**Corollary · Count budget losses once.** $Y/R$ already includes the losses from $R$ to $K$. Multiplying $K/N$ by $Y/R$ counts those losses twice. The factor paired with $K/N$ is the share of affordable guarantees realized, $Y/K$.

**Worked example.** Six requests name layouts 1 through 6. Every listed command is authorized. Commands for layouts 1, 2 and 3 cost one each. Layout 4 costs two. A fifth command yields either 5 or 1 and there is no other way to produce 5. No command produces 6. Allow one command, price the fifth at one and set $B=1$. The agent selects the correct command for 1 and 2 and always selects 1 otherwise.

| $N$ | $X$ | $R$ | $K$ | $Y$ | $V$ | $S$ |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | 5 | 4 | 3 | 2 | $3/6$ | $2/6$ |

Each loss in T5 is exactly one layout. Both $(4/6)(2/4)$ and $(3/6)(2/3)$ give $2/6$. Lowering the price of layout 4 to one raises $K$ to four. Holding this rule fixed leaves $Y$ at two. A better price and a better choice solve different problems.

**Identity I2 · Range in bits.** When $R\gt 0$, define $C_G=\log_2 N$, $C_X=\log_2 X$ and $C_O=\log_2(X/R)$. Exponentiating $C_X-C_O-C_G$ gives $R/N$, hence

$$
I_{\mathrm{eff}}=2^{C_X-C_O-C_G}\eta_A.
$$

Here $C_X$ denotes bit capacity, distinct from the consequence set $C_E(g,\pi)$. $C_O$ measures lost range when a guarantee is required. $U$ in D7 measures variation for one choice. Neither quantity specifies how much work a particular agent must perform.

## 6. Resources and operational burden

**Conditional principle · Resource competition.**

> The more intelligence an agent must spend managing the environment, the less intelligence it has available to pursue its objective.

**Assumption A4 · Competition.** For its arithmetic interpretation, assume one scarce additive allowance. Charge each operation once in the same unit. Spending $H$ leaves $B-H$. With overlapping work or separate limits, specify a schedule or a vector of constraints. Two parallel jobs lasting three and two seconds can both fit a four-second deadline.

**Model M4 · A fixed strategy.** Assume a finite nonnegative budget and nonnegative work. For the $R\gt 0$ reliably possible goals, let $d_A(g)$ be reference work and $h_{A,I}(g)$ added mandatory work. Assume unchanged goal membership, strategy, observations needed by it and safeguards. Assume that the strategy's required work is exactly $d_A(g)+h_{A,I}(g)$ and that the agent guarantees the goal exactly when this sum fits. The agent can stop within the cap when the work would exceed it. Use $+\infty$ for a goal the strategy cannot guarantee. For worst-case sums establish a common worst case or prove the total cost directly. Separate maxima need not occur together.

**Theorem T6 · A conditional predictor.** Under M3, A4 and M4,

```math
\widehat\eta_A(B,I)=\frac{1}{R}\sum_{g\in\mathcal F_E(\infty)}
\mathbf 1\{d_A(g)+h_{A,I}(g)\le B\}.
```

**Proof.** Each indicator is the guarantee test of M4. Their sum is the predicted $Y$. Divide by $R$. If the costs supplied are only necessary lower bounds, the sum bounds $Y$ from above and the sum divided by $R$ bounds realization from above.

**Limit of prediction.** M4 supplies the equivalence between fitting the budget and guaranteeing success. T6 counts its consequences. To test a prediction, specify the strategy and estimate the required work independently before observing the outcomes to be predicted.

**Corollary · Bounded cost error.** Suppose each of the same $R$ goals has finite true work $c_g=d_A(g)+h_{A,I}(g)$ under M4 and an independent estimate satisfying $|\hat c_g-c_g|\le\varepsilon$ for a certified $\varepsilon\ge0$. Let $\hat F(b)$ be the fraction of estimates at most $b$. Then

$$
\hat F(B-\varepsilon)\le \eta_A(B,I)\le\hat F(B+\varepsilon).
$$

**Proof.** For each goal, $\hat c_g\le B-\varepsilon$ implies $c_g\le B$, which implies $\hat c_g\le B+\varepsilon$. Count these inclusions and divide by $R$. Only estimates in $(B-\varepsilon,B+\varepsilon]$ contribute to the width of this bound. An average error alone does not certify it.

**Corollary · Constant overhead.** Suppose $h_{A,I}(g)=H\ge0$ is finite and constant throughout. Let $F_A(b)$ be the share of these same $R$ goals with $d_A(g)\le b$. Rearranging the inequality in T6 and substituting into I2 gives

$$
\widehat I_{\mathrm{eff}}=2^{C_X-C_O-C_G} F_A(B-H).
$$

For $0\le\delta\le H$,

$$
\boxed{\widehat\eta_A(B,H-\delta)
=F_A(B-H+\delta)
=\widehat\eta_A(B+\delta,H)}.
$$

Removing $\delta$ units of mandatory work and adding $\delta$ units of budget give the same predicted coverage. A new guarantee appears exactly for goals with $B-H\lt d_A(g)\le B-H+\delta$. If that interval is empty of goals, useful work can be saved with no change in coverage.

**Example and proof · Inspections.** In [02](experiments/budgets/02-budget/README.md) a document is ready exactly when all $k$ independent checks pass. Four independent settings must survive. The agent supplies $H$ current values and the interface preserves the other $4-H$ automatically. Every input assignment is possible. An inspection reads exactly one named check or setting. For $k\gt 1$, allowing the aggregate query “do all checks pass?” would reduce the required inspections to at most $1+H$. Local computation and the single final write are free. On the all-pass input, skipping any check leaves a failure indistinguishable. Skipping any required setting leaves two incompatible writes indistinguishable. By T3 the worst case requires at least $k+H$ inspections. Reading all of them suffices. With $k=1,\ldots,8$ and $B=8$, dropping $H$ from four to zero raises guaranteed coverage from four to eight, as does keeping four and raising $B$ to twelve.

**Corollary · Scaling.** For scalar reference demand $d$ and overhead $h(d)$, the affordable demands satisfy $d+h(d)\le B$. With $h(d)=u+vd$ for $u,v\ge0$ and $B\ge u$, this reduces to $d\le(B-u)/(1+v)$. At $d=120$, constant overhead 10 requires 130 units while quadratic overhead $d^2/10$ requires 1,560. The twelvefold ratio follows from the [chosen functions](experiments/budgets/04-scaling/README.md). The effect of a saving depends on which demands cross the limit.

**Finding · A saving at the boundary.** With all three disturbances enabled and the strict interruption rule in [10C](experiments/reliability/10c-reliability/evidence/README.md#the-eight-card-result), isolated execution guaranteed 14,897 of 40,320 orders at eleven calls. Verified execution saved one worst-case recovery call and guaranteed 38,710. The difference of 23,813 is exactly the number of orders requiring four edits. This compares affordable strategies, independently of whether a particular agent finds them.

### A common reliability target

**Definition D9 · Allowance at a common reliability target.** Fix the agent, objective, score, other constraints and target success probability $p\in[0,1]$. On a common finite grid $\mathcal B$ of nonnegative scalar budgets let $s_I(b)$ be the probability of verified success at allowance $b$. Define the first qualifying budget and its difference from reference $I_0$ by

```math
b_I(p)=\min\{b\in\mathcal B\mid s_I(b)\ge p\},
\qquad H_{\mathrm{obs}}(I,p)=b_I(p)-b_{I_0}(p).
```

**Domain.** Compare the first tested allowances meeting the **same reliability target** $p$. A negative difference means $I$ meets the target at a smaller tested allowance. The achieved success rates can differ when a grid point exceeds the target. The relative difference is $H_{\mathrm{obs}}/b_{I_0}(p)$ when the reference is positive. If either crossing is absent, report the tested range and leave the difference unresolved. For sampled rates give uncertainty and the grid. A first crossing does not imply monotonic success.

**Limit of inference.** $H_{\mathrm{obs}}$ can reflect a changed strategy, new feedback or failure risk. Substituting it for mandatory $H$ in T6 needs an independent argument. Budget measures resources available. Efficiency compares verified performance at equal resources or the resources needed to meet a common performance target. A cap alone measures neither work consumed nor the quality of the reasoning.

**Counterexample · A match at one target.** Even equal rates at the first crossings do not establish a translation of the whole success curve.

| Tested allowance | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: |
| Reference | 80% | 100% | 100% | 100% |
| Comparison | 0% | 80% | 90% | 100% |

At $`p=80\%`$ the difference is one unit. A one-unit translation would also require 100% at allowance three on the comparison interface. This example gives 90%. Test a proposed translation separately on matched budgets. T6's constant-overhead result concerns guaranteed coverage under a fixed strategy.

**Counterexample · Lower cap, more work.** On the grid $`\{1,2,3\}`$ the agent stops below the minimum allowance displayed by the procedure and succeeds whenever it starts. The reference requires a cap of three and uses one unit. The alternative requires two and uses two. For $p=1$, $H_{\rm obs}=2-3=-1$, while work at the qualifying caps rises by one. Both success curves are monotone.

## 7. The realization gap

**Definition D10 · Unrealized opportunity.** For one common score and benchmark as in D5 let $G=V-S$. By A3 the maximization includes the agent so $G\ge0$. Under M3, $G=(K-Y)/N$. If the optimum is unknown, a witnessed feasible score $L$ and a proved upper bound $U_V$ give $\max(0,L-S)\le G\le U_V-S$ for exact scores.

**Identity I3 · Comparing two environments.** Take every change as new minus old. Subtract $S_1=V_1-G_1$ from $S_2=V_2-G_2$ to obtain

$$
\boxed{\Delta S=\Delta V-\Delta G}.
$$

Even when opportunity grows, delivery falls exactly when the gap grows by more. A gap can also shrink because opportunity disappeared. Always report $V$ and $S$ alongside it.

**Finding · Two benchmarks for the same decisions.** In [11A, Through with Sealed at six ticks](experiments/prediction/11a-prediction/evidence/README.md#results), 72 briefs each faced three tides. One harbor had to be chosen before the tide was known. The scripted courier and optimum give the following exact finite scores.

| Scoring rule | $V$ | $S$ | $G$ |
| --- | --- | --- | --- |
| Mean delivery over equally weighted exposures | $204/216$ | $186/216$ | $18/216$ |
| Share of briefs guaranteed across all tides | $60/72$ | $42/72$ | $18/72$ |

In both rows the numerator of the loss is 18. Its meaning and denominator differ. A policy that guesses the hidden tide correctly on one exposure earns no guarantee from that fact alone.

**Counterexample · A higher ceiling and less delivery.** At seven calls in [the adversarial binding study](experiments/counterexamples/a4-combined/evidence/README.md#scores-at-seven-calls), moving from 000 to 111 raised optimal weighted mean delivery from 80% to 100%. Sprint fell from 80% to 26.67%. Its gap grew by 73.33 percentage points. By I3, $20-73.33=-53.33$ points. Dispatch improved from 46.67% to 100% on that same change. These are scripted policies. An expansion of opportunity alone cannot determine the sign of the change in delivery.

### From accounting to prediction

**Model M5 · One decision.** Fix the current evidence and the finite nonempty set of feasible alternatives. Let $Q(a)$ be the true expected verified value of a complete strategy $a$ under this evidence. The agent ranks strategies by $\widehat Q_A$ with a fixed tie rule. Its selected strategy is $`a_A\in\operatorname*{arg\,max}_a\widehat Q_A(a)`$. Its conditional loss is $\ell=\max_a Q(a)-Q(a_A)$. For the mean score, averaging these conditional losses gives $G$ when the choice is the initial decision, the agent and benchmark share the initial signal law, the alternatives cover the benchmark optimum and one feasible policy implements the best choices across signals. At a later choice, this calculation alone omits any earlier opportunities lost.

**Identity I4 · Frequency and severity.** Partition the cases by whether $\ell\gt 0$. The zero-loss group contributes zero, so

```math
\mathbb E[\ell]=\Pr(\ell>0)\,\mathbb E[\ell\mid\ell>0]
```

when the event has positive probability. Otherwise the mean loss is zero.

**Theorem T7 · A bound on choice loss.** If every value estimate is within $\varepsilon$ of its true value, $\ell\le2\varepsilon$.

**Proof.** For a true maximizer $a^*$,

```math
Q(a^*)\le\widehat Q_A(a^*)+\varepsilon
\le\widehat Q_A(a_A)+\varepsilon
\le Q(a_A)+2\varepsilon.
```

**Counterexample · Better estimation, worse selection.** On [Laid in 11B](experiments/prediction/11b-value/evidence/README.md#how-smaller-errors-can-flip-the-winner), the three presses have mean yields $(80,70,38)$ stamps. Fresh estimates $(100,84,66)$ select the first press. Equal-mix estimates $(70,77,52)$ select the second. Absolute errors fall from $(20,14,28)$ to $(10,7,14)$. T7's bound tightens from 56 to 28 stamps while the actual loss rises from zero to ten.

**Model M6 · Several decisions.** Use a finite horizon $T$, the mean score, a common initial observation distribution, a fixed environment law and terminal verified reward $r$. Pad earlier stops with zero-cost terminal steps. At each step let $z_t$ include the full available observation and action history, time and observed resource balances. Average over hidden possibilities conditional on the information available before maximizing. After all choices, append the verified numerical score, including any grade, to the terminal record. If it stays hidden, use its conditional mean given that record as the terminal value.

**Assumption · Joint feasibility.** At each nonterminal history $z$ in the recursion, maximize over exactly the actions $a$ for which some eligible policy reaches $z$ and takes $a$ there with positive joint probability. Two implementation requirements apply.

1. One eligible policy must attain the initial maxima together across all positive-probability initial signals.
2. For **each admitted history and action**, including deviations from that policy, some eligible policy reaching that pair must be able to continue with a single rule that attains the successor maxima together across all positive-probability successors. This rule may depend on the recorded history and action.

Charge selection, storage and execution costs. Every witness must remain feasible on all admitted branches, including those of probability zero. The first requirement makes the total benchmark attainable. The second justifies the attainable value assigned to each action. Neither authorizes a policy change during a run.

**Definition D11 · Continuation values.** Set $V_T^*(z_T)=\mathbb E[r\mid z_T]$, equal to $r$ when recorded. Use a common conditional reward law if the grade stays hidden. For histories $z$ reachable with positive probability under some feasible policy, let $P_t(z'\mid z,a)$ give the distribution of the next observation history if action $a$ is taken. Supply it for every admissible action, including those the agent never chooses. Assume this law is shared by the policies under comparison given the recorded history and chosen action. Then

```math
Q_t^*(z,a)=\sum_{z':\,P_t(z'\mid z,a)>0}P_t(z'\mid z,a)V_{t+1}^*(z'),
\qquad V_t^*(z)=\max_a Q_t^*(z,a).
```

The sum uses only positive-probability successors. Under the second requirement, $`Q_t^*(z,a)`$ is attainable conditional on reaching that pair. The difference $`V_t^*(z)-Q_t^*(z,a)`$ then compares best attainable continuation values at that decision. Those benchmarks can use different programs that reach the same history.

**Theorem T8 · Expected loss along a policy.** For the actual policy $\pi_A$ in M6,

```math
\boxed{G=\mathbb E_{E,\pi_A}
\left[\sum_{t=0}^{T-1}\bigl(V_t^*(z_t)-Q_t^*(z_t,a_t)\bigr)\right]}.
```

**Proof.** Backward induction bounds every feasible continuation by the recursion. Joint feasibility after each action attains its bound and the initial selector attains $`V=\mathbb E[V_0^*(z_0)]`$. Conditional expectation gives $`\mathbb E[Q_t^*(z_t,a_t)]=\mathbb E[V_{t+1}^*(z_{t+1})]`$ along the agent's path. Adjacent terms cancel in expectation, leaving $V-\mathbb E[r]=V-S$. A recoverable error can consume resources and still incur zero immediate loss of attainable score. This is the finite-horizon, undiscounted performance difference identity with a terminal reward. Compare the discounted form in [Kakade and Langford, Lemma 6.1](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/KakadeLangford-icml2002.pdf).

**Counterexample · An unattainable benchmark.** A fair bit is revealed before a guess. Only two constant policies fit in memory. Each guesses correctly half the time, so $V=S=1/2$ and $G=0$. Maximizing separately after seeing 0 and 1 would give an apparent optimum of 1 and a spurious gap of $1/2$. That calculation silently allows a controller that can branch on the bit. When joint feasibility fails, use D5 over the actual policy class.

**Counterexample · Correct total, wrong attribution.** Collect pays 1 immediately. Play reveals a fair bit and pays $4/5$ for a correct guess, zero otherwise. Only three programs fit. One collects and specifies correct guesses on its unreachable Play branch. The others play and always guess 0 or always guess 1. Either playing program earns $2/5$.

Separate successor maxima value Play at $4/5$. They assign $1/5$ of the loss to playing and $2/5$ to guessing. The initial optimum of 1 and total gap of $3/5$ are correct. Yet the best executable Play program earns only $2/5$. Committing to Play loses the full $3/5$ and switching guessers recovers nothing. The second implementation requirement fails.

**Corollary · What the relaxed calculation measures.** Retain the common laws and terminal score. Let $\bar V_t,\bar Q_t$ denote the recursion when local actions include every feasible policy's choices but optimizing them separately may yield an infeasible controller. Write $\bar V=\mathbb E[\bar V_0(z_0)]$. Then

$$
\mathbb E_{\pi_A}\sum_{t<T}\bigl(\bar V_t(z_t)-\bar Q_t(z_t,a_t)\bigr)
=\bar V-S=G+(\bar V-V),\qquad \bar V\ge V.
$$

**Proof.** Backward induction bounds every eligible policy by the relaxed values. The same conditional expectations telescope along the actual policy. Subtract and add $V$. The excess is $1/2$ for the two constant guesses and zero for Collect versus Play. Even zero excess at the start does not validate each local attribution.

**Prediction rule.** Replace $\pi_A$ in T8 by an eligible policy $\widehat\pi_A$ specified before testing. Weight histories by how often that predicted policy reaches them. This computes the gap of the predicted policy in the specified model. Agreement with the actual gap depends on the environment model and on behavior in the new setting. Fitting the same trials afterward gives a retrospective explanation.

## 8. Allocating effort

**Aspiration.**

> The purpose of an intelligent environment is to improve intelligence's ability to allocate itself.

**Design principle · Reasoning sufficiency.**

> Minimize unnecessary reasoning. Preserve the capacity for necessary reasoning.

**Model M7 · Allocation within a fixed agent.** Hold the methods available for exploration, planning, execution, verification and recovery fixed. An allocation rule $\rho$ chooses where, when and how much to spend, or when to stop, using only current evidence. Charge a step serving several purposes once. Under A4, on every admissible path,

$$
H+\sum_i r_i\le B,\qquad r_i\ge0,
$$

where $r_i$ is work in activity $i$ and $H$ covers only mandatory work outside those activities. Include checks required by the brief. The inequality permits finishing early. Equal totals can conceal a decisive difference in timing.

**Definition D12 · Allocation gap.** Fix the scoring rule and a finite family $\mathcal P$ of feasible allocation rules including the current $\rho_A$. Write $W(\rho)$ for the score of the induced policy with all other procedures unchanged. Then

$$
S=W(\rho_A),\qquad V_{\mathrm{alloc}}=\max_{\rho\in\mathcal P}W(\rho),
\qquad G_{\mathrm{alloc}}=V_{\mathrm{alloc}}-S.
$$

**Theorem T9 · Nested opportunities.** If the induced policies belong to the benchmark in D5 under identical conditions, then

$$
0\le G_{\mathrm{alloc}}\le G,
\qquad
G=(V-V_{\mathrm{alloc}})+G_{\mathrm{alloc}}.
$$

**Proof.** The current rule belongs to the restricted family, which lies inside the full family. Thus $S\le V_{\mathrm{alloc}}\le V$. Subtract $S$ and insert $V_{\mathrm{alloc}}-V_{\mathrm{alloc}}$ in $V-S$. The split depends on which changes the comparison permits.

**Worked example.** In the [one-pass repair](REFERENCE.md#the-allocation-gap), eight equally likely drafts each need one of two repairs. The warning is the only clue, and any mapping from warnings to repairs is feasible. Each warning appears four times and points to the correct repair three times. Always choosing the same repair scores $4/8$. Following the warning selects the better repair in each signal class and achieves $6/8$. The allocation gap for the fixed choice is $2/8$. Delay the warning until after commitment and the best score falls to $4/8$. A smaller gap here means a lost opportunity.

### Value of a free check

**Corollary · When another check can help.** Fix the evidence just before a final choice under M6. Let $q(a,x)$ be the expected score of action $a$ after learning signal $x$. Suppose the check is optional, free and safe, with the same feasible actions for every signal and one feasible rule attaining the maxima across all positive-probability signals. Assume it only reveals information. In particular, the expected score of each fixed action without the check must equal $\mathbb E_x[q(a,x)]$. Its value to an optimal decision maker is

$$
\mathbb E_x[\max_a q(a,x)]-\max_a\mathbb E_x[q(a,x)]\ge0.
$$

**Proof.** Let $a_0$ maximize the expected score without the check. For every possible signal $x$, $\max_a q(a,x)\ge q(a_0,x)$. Taking expectations gives

$$
\mathbb E_x[\max_a q(a,x)]-\max_a\mathbb E_x[q(a,x)]
=\mathbb E_x[\max_a q(a,x)-q(a_0,x)]\ge 0.
$$

The difference is a weighted sum of nonnegative terms. It vanishes exactly when a common action is optimal at every positive-probability signal. The proof compares values. It never requires a program that repeats $a_0$ after observing the signal.

**Example.** A bit is zero with probability $3/4$. Without checking, either fixed guess is allowed. After checking, the only programs copy or invert the bit. Copying earns 1 for a correct guess every time. The gain over the best fixed guess is $1-3/4=1/4$, even though neither constant program is available after checking.

**Scope.** [Blackwell](https://doi.org/10.1214/aoms/1177729032) compares experiments across decision problems. Here we value a signal for one fixed decision. For a costly check, recompute the continuation values with the remaining resources. A mandatory safeguard stays part of the brief even when the final action would be unchanged.

**Counterexample · A check that changes execution.** There is one action. A check returns a constant signal but repairs a fault, raising success probability from $1/4$ to $3/4$. The information term above is zero. The intervention still improves expected delivery by $1/2$ because it changes the action's consequences.

## 9. Comparing designs

**Definition D13 · Objective-relative optimality.** Let $\mathcal I_g$ contain the candidate interfaces satisfying the required capabilities, authority and protections for $g$. For a declared score, agent and budget, the best interfaces for this agent form the set

```math
\mathcal I^*(A,g,B)=
\operatorname*{arg\,max}_{I\in\mathcal I_g}
S(A,E[I],g,B).
```

Here the ambient environment and scoring rule are fixed. Use $V$ instead of $S$ to ask which interface admits the highest attainable score. Require a nonempty finite candidate set and report ties.

**Corollary · A common winner.** An interface wins for every goal in a family exactly when it belongs to the intersection of their winning sets. This follows from membership in each set. The same test applies to programming languages when each candidate includes its libraries, runtime, tools and feedback. A restricted family can have a common winner.

**Worked example · The value of preserving discovery.** An architect must decide whether to [allow typographic exceptions](research/conclusions/10-limits-of-computation.md#what-remains-open). Both designs meet the brief’s safeguards. The table gives hypothetical verified delivery rates $S$ for the same agent, workload and operating budget in two equally likely worlds.

| Editor | World A | World B |
| --- | ---: | ---: |
| Restricted to one typeface | 80% | 80% |
| Allows exceptions | 90% | 70% |

Suppose every permitted investigation in the restricted editor yields identical evidence in both worlds, with no other way to distinguish them. D13 favors exceptions in A and the restriction in B. The two sets of winners have empty intersection. By [T3](#4-information-and-choice), no rule using this evidence can guarantee the better choice. Either fixed design gives 80% expected delivery.

Now allow a private trial that reveals which world applies at no cost, leaves both designs available and changes no delivery rate. Choosing the winner after the trial gives 85% expected delivery. By the [value of a free check](#value-of-a-free-check), the gain in percentage points is

```math
\frac{90+80}{2}-\max\left\{80,\frac{90+70}{2}\right\}=5.
```

Allowing exceptions expands what the agent can express. The trial reveals when that freedom helps this agent. The five points measure the value of that information under the stated assumptions. A costly or imperfect trial requires its own calculation.

**Corollary · A design decision from an imperfect forecast.** Apply T7 with interfaces as the alternatives and $S$ as their value. If the error bound $\varepsilon$ holds for every eligible interface and the predicted winner leads every rival by more than $2\varepsilon$, its true score is strictly highest. In the worst case the winner loses $\varepsilon$ and a rival gains $\varepsilon$. This sufficient margin requires an independently justified error bound.

**Finding · A ranking reversal.** In [11E](experiments/prediction/11e-design/evidence/RESULTS.md) the scripted controller using Preview achieved 70.02% mean delivery against 65.35% for Recovery. Requiring success on all four presses ranked Recovery first at 54.57% against Preview's 48.61%. The criterion changes the recommendation.

**Retrospective calculation · Where the ranking changes.** Hold the controller’s choices and the workload fixed. Give weight $\lambda\in[0,1]$ to the share of decisions that succeed on every press and the remaining weight to mean delivery. Preview leads Recovery by 323 deliveries in 6,912 press outcomes and trails by 103 all-press successes in 1,728 decisions. Its advantage is

$$
(1-\lambda)\frac{323}{6912}-\lambda\frac{103}{1728}
=\frac{323-735\lambda}{6912}.
$$

The observed ranking reverses at $323/735$. Rescoring the frozen predictions puts the reversal at $251/867$. [The Conditions of Optimality](research/mathematics/conditions-of-optimality.md) separates this forecast error from the choice of criterion and examines how the price of information changes the feasible set.

**Definition D14 · Joint upgrades.** Let $s_{ij}$ be comparable nonnegative scores at a fixed operating budget. Index $i$ selects the original or improved agent, and $j$ the original or improved interface. The additive interaction is

$$
(s_{11}-s_{01})-(s_{10}-s_{00}).
$$

It compares the absolute benefit of the agent upgrade on the two interfaces. With $s_{00}\gt 0$, the multiplicative benchmark applies both individual factors to the baseline. Interpret ratios on a scale with a meaningful zero. Adding a constant to all four scores preserves the additive interaction and can reverse the multiplicative comparison.

**Identity I5 · Multiplicative interaction.** Joint performance exceeds the multiplicative benchmark exactly when

$$
s_{11}>s_{00}\frac{s_{10}}{s_{00}}\frac{s_{01}}{s_{00}}
\quad\Longleftrightarrow\quad s_{11}s_{00}>s_{10}s_{01}.
$$

**Example.** In [07](experiments/budgets/07-interaction/README.md) with 500 inspections, a 60% reduction in worst-case search work and 99% preservation, the four guaranteed counts out of 120 were $17,20,47,100$ in baseline, agent, interface and joint order. Additivity predicts $20+47-17=50$. Multiplication predicts $20\cdot47/17\approx55.29$. The joint count of 100 exceeds both. Individual inspection savings add, while the indicator in T6 changes only as each goal crosses the budget threshold. Other thresholds can reverse this interaction.

**Example · Changing the zero.** In the same order, $(1,2,2,3.5)$ gives $s_{11}s_{00}-s_{10}s_{01}=-0.5$. Adding two to every score gives $+0.5$. Both have additive interaction $0.5$. In 07 zero means no guaranteed objectives.

**Model M8 · Investing in the agent and environment.** Fix an investment allowance $L$ separate from operating budget $B$. Let $\mathcal U_L$ be the nonempty finite set of purchasable agent and interface pairs $(A',I')$ satisfying all hard requirements and costing at most $L$ together. Two purchases at the same price can yield different versions. For a declared workload $\mathcal D$ choose

```math
(A^*,I^*)\in
\operatorname*{arg\,max}_{(A',I')\in\mathcal U_L}
S(A',E[I'],\mathcal D,B).
```

**Example and derivation.** In [08](experiments/budgets/08-allocation/README.md), search tier $`j\in\{0,\ldots,6\}`$ costs $j^2$ credits at base prices. For an integer $0\le L\le100$, spend the remainder on preserving $L-j^2$ percent of settings. The unrounded work for a goal of size $n\gt 0$ satisfies

$$
\begin{aligned}
(10-j)n+\left(1-\frac{L-j^2}{100}\right)n^2
&=\left(1-\frac L{100}\right)n^2+10n-25
+\left(\frac{nj}{10}-5\right)^2.
\end{aligned}
$$

The affordable tier nearest $50/n$ minimizes the square. Rounding total work up preserves a minimizer and may add ties. With 36 credits the closest tiers for sizes 6, 16 and 102 are 6, 3 and 0. For coverage, the designer must also determine which sizes fit the operating budget. The optimal split can depend on the complexity of the objectives within reach.

## 10. Testing claims

**Proposed test of H1.** Specify a population of agents, workloads and matched environment changes before observing outcomes. For each comparison $c$ keep its agent, brief, resources and scoring rule fixed. For scores on $[0,1]$ choose a practically important difference $\delta\in(0,1]$ and a prevalence threshold $q\in(0,1]$. One falsifiable version of “strongly shaped” is

$$
\Pr_{c\sim\mathcal D}\bigl(|S_c(E_2)-S_c(E_1)|\ge\delta\bigr)\ge q.
$$

**Interpretation.** This tests magnitude in a declared population. A large harmful change counts as evidence of sensitivity. A design recommendation needs a separate directional prediction and a protection check. Choose the population, thresholds, sampling units and treatment of uncertainty prospectively. For an enumerated population with exact scores, sum the declared weights of qualifying comparisons. For noisy scores, distinguish variation in the true effects from sampling noise in estimated differences. A valid upper bound below $q$ would challenge this version of H1. An uncertainty interval extending to both sides of $q$ leaves the test unresolved.

**Measurement · The unit of an effect.** For a stochastic comparison let $\Delta_c$ be the difference in expected verified scores. Average the repetitions belonging to $c$ before classifying its effect. In general $|\mathbb E[\Delta_c]|\le\mathbb E[|\Delta_c|]$. Opposing effects can cancel. [Environmental effects](research/methodology/environmental-effects.md) gives a conservative prevalence interval when both the comparisons and their scores are sampled.

**Conjecture · Predictable improvement.** For a specified population of unseen tasks, a frozen model of opportunity and agent behavior will select a highest-scoring eligible design more frequently than a specified baseline. Freeze both decision rules, the candidates, the population and the handling of ties before evaluation. Score the choice of winner, the direction of change and the error in predicted gain separately.

**Bounds · Room for improvement.** For a nonnegative forecast error measure, the reduction from a baseline error $e_b$ to $e_m$ cannot exceed $e_b$. For a decision, fix a common nonempty finite set of eligible designs and a common verified utility $U(i)\in[0,1]$. Write $U^\ast=\max_i U(i)$ and $R(i)=U^\ast-U(i)$. If the baseline chooses $b$ and the proposed method chooses $m$, then

```math
U(m)-U(b)=R(b)-R(m)\le\min\{R(b),\mathbf 1\{b\ne m\}\}.
```

Subtract the two regrets. The proposed regret is nonnegative, identical choices earn the same utility and the largest possible difference is one. Averaging over matched problems bounds mean gain by mean baseline regret and by the share of differing choices. For winner accuracy the corresponding ceiling on improvement is the baseline’s error rate. [Architectural decisions](research/methodology/architectural-decisions.md) distinguishes these limits from the value of creating new alternatives.

**Findings · Prediction has limits.** In [11A](experiments/prediction/11a-prediction/README.md) the known rule gave the exact primary gap. On the unseen tasks and interfaces in [11D](experiments/prediction/11d-transfer/evidence/RESULTS.md), a fitted rule predicted 91.67% of choices yet missed condition-level gaps by 1.48 percentage points on average. Carrying the previous estimate forward missed by 0.35 points. The primary transfer test failed. In [11E](experiments/prediction/11e-design/evidence/RESULTS.md) the forecast selected the winning interface for mean delivery but overestimated its gain by 5.90 points. A retrospective comparison that simply reused the calibration ranking also chose Preview. Its estimate of 19.10 points was closer to the observed 18.74 than the model's 24.64. Picking the winner here establishes no advantage over that baseline.

**Application · Guidance and interface.** Cross a frozen guide and matched instructions with two interfaces. Apply the additive contrast in [D14](#9-comparing-designs) to measure how the effect of guidance changes with the interface. Report each absolute score. A larger contrast can accompany worse performance in both conditions. The [guide protocol](research/methodology/guide-efficacy.md) includes a brief-only comparison and separate safety tests.

**Protocol · How to challenge a claim.**

| Claim | Decisive check |
| --- | --- |
| Definition or identity | Check units, domains, denominator and whether the same score is used on both sides. |
| Theorem | Find a counterexample satisfying every assumption. A counterexample after dropping one premise can show why that premise matters. |
| Model | Identify a premise that fails in the intended setting and measure the effect of replacing it. |
| Prediction or hypothesis | Freeze a competing explanation, comparison, rejection rule and held-out cases. Retain failures and impossible cases. |
| Design recommendation | Compare meaningful alternatives, guaranteed effects, verified delivery and total cost under matched conditions. Inspect lost choices and protected effects separately. |

**Verification.** From the repository root, run `node scripts/check.mjs` to check links and study records. Run `node scripts/replay.mjs` to replay the studies, the [12 finite examples](scripts/formalism.py), the [restricted T2 check](scripts/guarantee_preservation.py), the [advance promise check](scripts/promise-check.mjs), the [path comparison](scripts/certainty-check.mjs), the [11E comparison](scripts/conditions-check.mjs) and the [empirical controls](scripts/empirical_controls.py).

The [experiment index](experiments/README.md) identifies runnable studies. The [field notes](research/field-notes/studies.md) report additional observations. Replaying a finite example checks the calculation. Each general conclusion still depends on its proof and assumptions.

**Citation.** Give the section and claim label, such as [§6, D9](#a-common-reliability-target). For an unnumbered result, give its name and assumptions. [Submit a proof or counterexample](research/mathematics/README.md).

**Operational synthesis.**

> Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.
