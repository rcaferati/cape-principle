# Preserving guarantees

[Mathematics](README.md) · [Theorem T2](../../FORMALISM.md#3-freedom-and-prediction) · [Independent check](../../scripts/guarantee_preservation.py)

> **A lost guarantee can be identified by the very strategy that once made it possible.**

## The editable export

A design tool offers two commands. Each costs one operation and the budget permits one call. Both commands are authorized. The designer chooses a command before learning which format an automatic export will produce. A and B are editable formats. P is a flattened image. The three labels distinguish all the execution histories relevant to this example.

| Command | Original tool | Revised tool |
| --- | --- | --- |
| Export image | P | P |
| Automatic export | A or B | A, B or P |

Both tools can produce all three formats. Ask which single format the designer can guarantee and both give the same answer, P. A regression check comparing the three single-format verdicts would report no change.

Now ask the designer to **deliver an editable file**. The original automatic export guarantees this. Either A or B will do. The revised tool can return P under either command. The old command’s set of possible results, $`\{A,B\}`$, names exactly the promise the revision lost. Restoring a route that always delivers an editable file would repair this loss even if that route always chose A.

## What must stay fixed

Use [D2, D3 and A1](../../FORMALISM.md#1-the-comparison). Fix the budget, cost rules, authority, horizon, starts and disturbance contract. Compare policies on a shared space $\Omega$ of complete traces. Retain relevant intermediate effects, verification, failures and timeouts. A final file alone cannot establish that a draft stayed private throughout.

For each environment $E_i$, fix its eligible policy class $\Pi_i$ and each policy’s nonempty set of possible traces $C_i(\pi)$. The two environments may offer different policies. Within each environment, changing the acceptance test must leave these policies and their trace sets unchanged. We may choose a policy after learning the test. The choice must respect the evidence available at each step.

Let $\mathcal H_i$ collect the distinct trace sets of the eligible policies. Let $\mathcal P_i$ collect all the promises the environment can keep.

```math
\mathcal H_i=\{C_i(\pi)\mid\pi\in\Pi_i\},
\qquad
\mathcal P_i=\{T\subseteq\Omega\mid\exists C\in\mathcal H_i,\ C\subseteq T\}.
```

Each test accepts a set $T$ of histories. A guarantee requires one policy whose every possible execution passes that test. This is the [all-executions score](../../FORMALISM.md#2-the-two-scores). An environment with no eligible policy offers no guarantees.

## The restricted converse

Allow every subset of $\Omega$ as an acceptance test. Then

```math
\mathcal P_1\subseteq\mathcal P_2
\quad\Longleftrightarrow\quad
\forall C\in\mathcal H_1\ \exists D\in\mathcal H_2
\quad \varnothing\ne D\subseteq C.
```

**Sufficiency (T2).** If an old policy guarantees $T$, its trace set satisfies $C\subseteq T$. A new policy with $\varnothing\ne D\subseteq C$ also guarantees $T$.

**Necessity.** Take any old trace set $C$ and use $T=C$ as the test. The old policy guarantees it. Preservation supplies a new policy that passes it, so $\varnothing\ne D\subseteq C$. This works for every old policy. Several old policies may share a counterpart.

The proof gives a way to diagnose a failed comparison. If no new trace set fits inside $C$, every new policy admits at least one history outside $C$. The old policy guaranteed that none of those histories could occur. The editable export illustrates this test.

**Connection to the Smyth preorder.** Order individual trace sets by inclusion. In the [Smyth preorder](https://doi.org/10.1016/0022-0000%2878%2990048-X) on families, the new family lies below the old one exactly when each old set contains some new set. Equivalently, the upward closure of the new family contains the upward closure of the old one. These closures are the two promise families. See [Hyvernat, Appendix C](https://lmcs.episciences.org/16450/pdf#page=48) for the order convention.

## Which sets need checking?

**Minimal-set corollary.** For a finite family $\mathcal H_1$, keep the sets that contain no strictly smaller member of that family. Write

```math
\mathcal M_1=\{C\in\mathcal H_1\mid
\nexists C'\in\mathcal H_1\text{ with } C'\subsetneq C\}.
```

It suffices to find a new counterpart for each member of $\mathcal M_1$.

**Proof.** Starting with any old set $C$, descend to a strictly smaller old set whenever possible. Finiteness ensures that the process ends at some $M\in\mathcal M_1$ with $M\subseteq C$. A counterpart satisfying $\varnothing\ne D\subseteq M$ also satisfies $D\subseteq C$. The reverse implication follows because each minimal set is itself an old set.

For example, consider four policies with trace sets $`\{a\}`$, $`\{a,b\}`$, $`\{a,b,c\}`$ and $`\{b,c\}`$. Checking $`\{a\}`$ covers the two larger sets containing $a$. We must still check $`\{b,c\}`$. **Minimal means minimal by inclusion.** Keeping only sets of the smallest size would miss the second test.

### Can any minimal test be omitted?

**Necessity.** Suppose we know the finite old family. Our only information about a replacement is a yes or no for each acceptance set in a fixed suite. Each answer says whether some eligible policy guarantees that test. Allow arbitrary replacement families, including the empty family. The suite can decide whether every old promise survives, for every replacement, **if and only if it includes each member of $\mathcal M_1$**.

**Proof.** Sufficiency follows from the corollary. For necessity, omit a minimal set $M$. Construct two replacements.

1. For each trace outside $M$, give the first replacement a policy that produces only that trace. Give it no other policies. It fails the test $M$.
2. Give the second the same policies and one more policy whose trace set is exactly $M$.

Every old promise other than $M$ contains a trace outside $M$. Otherwise an old policy would have a trace set strictly inside $M$, contradicting minimality. The first replacement therefore loses exactly one old promise. The second keeps them all.

The two replacements agree even on tests the old design failed. Both pass every test containing a trace outside $M$. For tests contained in $M$, the first passes none and the second passes only $M$. No decision based on the other answers can distinguish these replacements.

For the editable export, omit the test $`\{A,B\}`$. A tool offering only P and a tool offering P plus the original automatic export give the same answer to every remaining test.

**Limits.** An empty old family needs no tests. If $M=\Omega$, the first replacement has no eligible policy. Requiring at least one policy makes the whole-space test automatic. Other restrictions on replacements can also remove witnesses. Checking only specified promises can require fewer tests. For the full question with unrestricted replacements, losing access to even one minimal test makes a decisive suite impossible. This bound counts yes/no tests, regardless of the work needed to establish an answer.

## What the comparison preserves

**Equivalent guarantees.** Preservation is reflexive and transitive, so it defines a preorder on designs. Distinct designs can offer identical guarantees. Give a tool two policies. The first always produces $a$. The second can produce either $a$ or $b$. Removing the second leaves every guarantee intact. Group designs with identical promise families and inclusion gives a partial order on those groups.

**Possibility and control.** Suppose the only old policy can produce either $a$ or $b$, and its replacement always produces $a$. Every old guarantee survives and the new tool can guarantee $a$. Yet $b$ has become impossible. Preserving promises alone cannot decide whether the designer values that lost possibility.

**Scope.** The result concerns what an eligible strategy can guarantee. It leaves probabilities, the agent’s actual choice and [verified delivery](../../FORMALISM.md#2-the-two-scores) open. A promise made before the brief arrives can require [one common preparation](../../FORMALISM.md#4-information-and-choice).

## When every guarantee survives and delivery falls

A user requests format A, B or C with probabilities 80%, 10% and 10%. The planner knows the request and can choose one authorized command. All commands cost the same. The output is verified. A match earns one and a miss earns zero. For each request there are 100 equally likely hidden conditions. The planner receives no signal about the condition before choosing.

The table gives the number of conditions yielding each format, in order (A, B, C). Only the output matters for acceptance.

| Command | Original | Redesign favoring B | Redesign favoring A |
| --- | --- | --- | --- |
| X | (98, 1, 1) | (1, 99, 0) | (99, 1, 0) |
| Y | Unavailable | (0, 100, 0) | (0, 100, 0) |
| Z | (0, 0, 100) | (0, 0, 100) | (0, 0, 100) |

Both redesigns satisfy [T2 on this output description](../../FORMALISM.md#3-freedom-and-prediction). X can return only A or B, Z still guarantees C and Y guarantees B. The two redesigns agree on **every possible guarantee test**. The uncertainty of X under D7 falls from $\log_2 3$ bits to one bit in both. If we predict only whether X meets a request for A, success and failure remain possible in all three designs.

For each known request $g$, let $v_g$ be the highest probability of a match. Choose the largest count for that format among the available commands and divide by 100. The planner can implement all three choices. Randomizing among commands cannot beat the best one.

| Design | Best for A | Best for B | Best for C | Optimal mean delivery |
| --- | ---: | ---: | ---: | ---: |
| Original | 98% | 1% | 100% | **88.5%** |
| Favoring B | 1% | 100% | 100% | **20.8%** |
| Favoring A | 99% | 100% | 100% | **99.2%** |

Favoring B costs $0.8(0.98-0.01)=0.776$ on requests for A and gains $0.1(1-0.01)=0.099$ on requests for B. Mean delivery falls by **67.7 percentage points**. The original command name survived. Its 98% chance of producing A disappeared. Keep the original X as an additional option and the optimum rises to $0.8(0.98)+0.2=0.984$.

### How reliable must delivery be?

For a required success probability $t$, count the share of demand for which the planner can meet **at least** that threshold. With request weights $w_g$ summing to one,

```math
R(t)=\sum_g w_g\mathbf 1\{v_g\ge t\},\qquad 0\le t\le1.
```

| Required reliability | Original | Favoring B | Favoring A |
| --- | ---: | ---: | ---: |
| 0% through 1% | 100% | 100% | 100% |
| Above 1% through 98% | 90% | 20% | 100% |
| Above 98% through 99% | 10% | 20% | 100% |
| Above 99% through 100% | 10% | 20% | 20% |

At **95%**, the original covers A and C. The redesign favoring B covers B and C, losing most of the workload. At **100%**, the original covers only C and either redesign doubles coverage. Here every admitted condition has positive probability, so probability one certifies a guarantee. An admitted zero-probability failure would break that inference.

**Optimal mean delivery is the area under this curve.** Each request contributes its weight from zero through $v_g$, a rectangle of area $w_g v_g$. Summing gives

```math
\int_0^1 R(t)\,dt=\sum_g w_g v_g.
```

For the original this is $0.01+0.97(0.90)+0.02(0.10)=0.885$. Preserving coverage at every threshold protects the optimal mean under these assumptions. Preserving just the endpoint leaves the rest of the curve open.

### Reliability preservation

**Corollary.** Preserving expressive freedom at every reliability threshold is equivalent to preserving or improving the achievable reliability of every individual intention.

Compare two interfaces on the same finite set of intentions. Fix the success tests, authority, budget $B$ and the distribution of disturbances conditional on each intention. Let $v_I(g)$ be the maximum verified success probability among eligible policies for $g$ on interface $I$. Assume each maximum exists. Write $`\mathcal F_I(B,t)=\{g:v_I(g)\ge t\}`$ for the [intentions within reach](../../FORMALISM.md#3-freedom-and-prediction) at reliability $t$. Then

```math
\begin{aligned}
\mathcal F_{\mathrm{old}}(B,t)&\subseteq\mathcal F_{\mathrm{new}}(B,t)
  &&\text{for every }t\in[0,1]\\
&\iff\\
v_{\mathrm{old}}(g)&\le v_{\mathrm{new}}(g)
  &&\text{for every intention }g.
\end{aligned}
```

**Proof.** For each intention, set the threshold to its old maximum. Inclusion keeps that intention within reach at exactly this threshold. Conversely, a maximum that stays the same or rises still meets every threshold it met before. This mirrors the [comparison across budgets](../conclusions/09-architecture-of-expression.md).

**Every workload.** Suppose the request is known before choosing, each request has a fresh budget and one [implementable rule](../../FORMALISM.md#5-effective-intelligence) per interface can attain all its per-request maxima, including the cost of selection. Vary only the request weights. The two conditions above are then also equivalent to

```math
\sum_g w_g v_{\mathrm{old}}(g)\le\sum_g w_g v_{\mathrm{new}}(g)
\quad\text{for every } w \text{ with } w_g\ge 0 \text{ and } \sum_g w_g=1.
```

These sums are the optimal mean deliveries. Weighting the individual inequalities proves the forward direction. For the converse, put all demand on any one intention. If the best routes cannot be combined, the sums can overstate attainable delivery.

**Which intention survives?** Suppose A and B are requested equally often. The only command produces A 75% of the time and B 25% of the time, regardless of the request. Reverse those probabilities. The entire coverage curve and the 50% mean stay unchanged. At 75% reliability the only intention within reach changes from A to B. For a user who needs only A, success falls from 75% to 25%.

### When the agent chooses

In a separate example, 90% of requests ask for A and 10% for B. Initially only A is available, taking one or two ticks. The new menu offers A and B in one tick each. All commands fit a two-tick deadline and always produce their named output. The time becomes certain and the old command keeps its score on each request.

The same agent gives a matching command four times the weight of an unmatched command and selects proportionally among those available. With one option it always chooses A. With two it matches either request with probability $4/5$. The [attainable mean and the agent's delivery](../../FORMALISM.md#2-the-two-scores) move in opposite directions. $V$ rises from 90% to 100% while $S$ falls from 90% to 80%. The loss comes from selection.

For [an architectural decision](../../FORMALISM.md#9-comparing-designs), specify which promises must survive, what reliability each request needs and whose performance the objective scores.

## Where the converse fails

- **Restricted tests.** In the export example all the single-format tests agree. They omit the test for editability. Without sufficiently expressive tests, passing the suite cannot establish that every old policy has a counterpart.
- **Changing eligibility.** Take $`\Omega=\{a,b\}`$. The only eligible old policy always produces $a$. Suppose the new tool permits only the policy producing $b$ when both results are acceptable, and only the policy producing $a$ for every other test. The two tools agree on all four acceptance verdicts. Yet when both results are acceptable, the old policy has no counterpart confined to $`\{a\}`$. Changing the test to $`\{a\}`$ changes which policy is eligible.

[T2](../../FORMALISM.md#3-freedom-and-prediction) still gives a sufficient condition when applied to each goal under its own fixed comparison.

## Independent verification

From the repository root, run `python3 -B scripts/guarantee_preservation.py` or use `node scripts/replay.mjs`. The check uses only the Python standard library and generates the cases from scratch.

With four trace labels there are 16 acceptance sets and 15 nonempty trace sets. These give **32,767 nonempty families** of distinct policy trace sets. One calculation tests every acceptance set directly and finds **166 distinct guarantee families**. A second calculation lists the permitted counterparts of each old trace set. Each bit in the comparison represents a possible replacement family. For every original family, the check compares the two answers bit by bit, first using all old sets and then only the inclusion-minimal ones.

Both checks agree on all **1,073,676,289 ordered pairs**. Exactly **291,535,939** preserve every old guarantee. The counts describe this finite construction. The proofs establish the general statements under their respective assumptions.

**Minimal tests.** With three labels, include the empty family. Of 16,384 ordered pairs, 6,379 preserve all old promises. For each of 128 old families, try all 256 suites. Group replacements by the answers visible to a suite. A suite decides preservation exactly when no group mixes a preserving and a losing replacement. All 9,792 decisive pairs of old family and suite contain every required minimal test. The check also constructs both replacements for all 241 choices of an old family and one of its minimal sets.

**Probabilities.** Enumerate the planner's choices for every request, score them on the hidden conditions and compare the best mean with the area calculation using exact fractions. Check both sides of each threshold change, the retained command and the separate noisy choice rule.

**Reliability preservation.** For this check, a deterministic rule chooses whether to attempt delivery or stop for each of three intentions. Each attempt succeeds in zero, one, two, three or all four equally likely conditions. Stopping never delivers. Each intention therefore has five possible reliability levels. Compare all 15,625 ordered pairs of the resulting 125 profiles. Threshold inclusion, individual reliability and optimal delivery across all 15 quarter-step workload mixtures agree on the same 3,375 preserving pairs. The mixtures include all three single-intention workloads. With equal demand, 420 ordered pairs have identical coverage curves yet differ in which intentions meet a threshold.

**Sources.** The [referee report](../../docs/attribution.md#research-provenance) *CAPE and the value of keeping choices open*, p. 5, proposed the restricted converse and its necessity proof. The minimal-set corollary, export example and four-label enumeration develop that observation here. *An adversarial review of CAPE*, pp. 3–4, proposed the redesign favoring B, the noisy chooser and the outside-singleton construction. The second replacement, reversal favoring A and threshold analysis extend those examples.
