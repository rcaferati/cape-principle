# The preservation of future freedom

[Related test · Unknown Objectives](../../experiments/future-freedom/unknown-objectives/README.md) · [Both studies](../../experiments/future-freedom/README.md) · [Conclusion 02](../conclusions/02-future-freedom.md) · [Choosing and acting](../conclusions/12-choosing-and-acting.md) · [The CAPE Principle](study-notes.md#the-cape-principle) · [Two bits at handoff](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md)

> **An optimization of the present can constitute a degradation of the future.**

A designer approves eight covers for review. The agent inspects all eight and remembers exactly how to make them. With 43 calls for the entire job, saving one call during preparation leaves the designer **four choices instead of eight**. What did the agent actually save?

This investigation develops [the question raised by F09](../field-notes/studies.md#f09). It revisits four completed studies and checks a new mathematical construction on the histories from E03. The comparisons across studies are retrospective. Each keeps its own units and guarantees.

[Kreps](https://doi.org/10.2307/1910406) studied preferences over sets of options for later choice. In [deferred-decision trajectory optimization](https://arxiv.org/abs/2502.06623), a shared path keeps several destinations reachable. Here the decision may belong to someone else. The designer may have no favorite yet. The agent must keep each promised option available until the designer chooses.

## 1. The cost of leaving the decision open

Suppose the person directing the work still owns one decision. Let $G$ be the finite, nonempty set of outcomes they may request. An admissible preparation $a$ satisfies today's brief, respects existing commitments and costs $c(a)$. It must be chosen **before** the person selects $g\in G$.

Start with a known prepared state, nonnegative additive integer costs and one finite budget $B$. Let $d_a(g)$ be the minimum worst-case further cost of an authorized plan that guarantees delivery and verification of $g$. Test each plan on its full, nonempty set of admitted executions. Include recovery, necessary observations and protection of previous work. Charge for storing and selecting the plan unless explicitly free. If no such plan exists, set $d_a(g)=+\infty$.

$$
\mathcal F_B(a)=\{g\in G:c(a)+d_a(g)\le B\}.
$$

This set records **which choices fit individually**. Two sets of the same size can preserve entirely different intentions. A new option cannot silently compensate for losing an option the person specifically reserved.

**Which choices can we promise together?** One policy must deliver every choice on the offered menu and stay authorized and within budget on every request that can still arrive. If only menu requests can arrive, count any work needed to enforce that restriction once, before pricing the remaining branches. If enforcing it changes the prepared state, recalculate from that state. When outside requests can still arrive, the same policy needs an affordable, authorized fallback for each unserved request. A permitted refusal can serve as a fallback but earns no delivery credit.

Only one outcome will be requested. Assume one implementable rule can select and run a minimizing plan at the stated cost for each feasible request once it is revealed in full. The budget needed to keep **all** choices open is

$$
\boxed{T(a)=c(a)+\max_{g\in G}d_a(g).}
$$

All choices survive exactly when $T(a)\le B$. If any request is impossible, no finite budget suffices. Otherwise the most expensive branch sets a lower bound, and the common rule attains it by running only the selected branch. Without that rule the bound can be too low. For a sequence revealed in stages, require [a common plan until the requests diverge](#3-when-the-agent-cannot-see-the-whole-history).

### When does saving work today cost more overall?

Compare two preparations with finite continuation costs. Call the cheaper one $a$ and the more expensive one $b$. Write $R(a)=\max_g d_a(g)$. Switching to $a$ saves $s=c(b)-c(a)>0$ today and changes the worst remaining cost by $r=R(a)-R(b)$.

$$
T(a)-T(b)=r-s.
$$

**The cheaper preparation makes the complete promise more expensive exactly when $r>s$.** The budgets at which this actually destroys the promise are precisely

$$
T(b)\le B<T(a).
$$

The interval has width $\max(0,r-s)$, also the number of affected integer budgets. When $r\le s$ the interval is empty. If both fit, the difference is spare capacity. If neither fits, compare the menus each can promise. If $R(a)$ is infinite and $R(b)$ finite, every finite budget that covers $b$ loses at least one choice under $a$.

### One call saved, four choices lost

In [the cover study](../../experiments/future-freedom/x10-exploration/evidence/README.md#what-surprised-us), each cover has three binary features. A change costs three calls, saving a draft costs one, and reopening it costs one. The same inspection tour visits all eight covers by changing one feature at a time. It ends on E. D differs from E in all three features.

| Same tour | Calls through inspection | Worst return to a chosen cover | Publish and verify | Total needed for all eight | Choices at 43 calls |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keep only the working cover | 36 | 9 | 2 | 47 | 4 |
| Also save D when inspected | 37 | 4 | 2 | 43 | 8 |

The designer chooses from the covers still within reach. The planner needs no calls to remember the covers or select a route. The 36 calls are seven edits at three calls each, eight inspections and seven comparisons. Without a copy, the five calls left for edits after reserving publication and verification can reach E and its three neighbors. With D saved, every cover is within one edit of E or D. Reopening D and editing once costs four calls. The worst remaining cost falls by five for a present investment of one.

Here the one-call saving destroys the eight-way promise at budgets **43 through 46**. At 47 both satisfy it. The seven other designs remain fully described in either workflow. What disappears is the ability to honor the selection in time. This recount holds the tour fixed. The original study also optimized over tours and allowed the designer to inspect fewer covers.

## 2. The price of deciding later

If the request were revealed first, the agent could tailor its preparation. Use the same nonempty set of preparations and cost table in both cases. Assume the minima are attained and one rule in each case can make all required selections at the stated costs. In particular, with early disclosure the rule can select a minimizing preparation for each request. The minimum budgets for covering every request obey

$$
\underbrace{\max_g\min_a [c(a)+d_a(g)]}_{B_{\rm known}}
\ \le\
\underbrace{\min_a\max_g [c(a)+d_a(g)]}_{B_{\rm open}}.
$$

For any fixed preparation, the best tailored cost for each request is at most its cost under that preparation. Take the maximum over requests, then the minimum over preparations. When $B_{\rm known}$ is finite, equality holds precisely when one common preparation covers every request at that budget.

The difference $B_{\rm open}-B_{\rm known}$ prices the right to defer the choice when both values are finite. In [the commitment study](../../experiments/future-freedom/x03-commitment/evidence/README.md#smallest-example-and-independent-check), a locked preparation followed by delivery costs two slots when the request is known. If the request arrives after the first slot, waiting and then preparing costs three. Shared preparation restores two. The price of deciding later falls from one slot to zero.

### A known queue can also lose its future

[F09](../field-notes/studies.md#f09) already knew the approval queue. All 255 selections worked in isolation. Across the 128 ways to group the eight designs, both placement rules completed the first group every time. The current rule finished 64 queues in order. Reserving space finished 128.

Condition on the 64 queues beginning with one screen. Both first placements cost 24 communication tokens. Extending the top row left just 1,000 pixels below its last entry. Starting below the earlier entry preserved 9,400 pixels to share. With sufficient communication, **zero versus all 64** continuations fit. At 132 total tokens the comparison is zero versus 42. See the [recount by group count](../../experiments/future-freedom/two-bits-at-handoff/evidence/results.json).

This is a tie on immediate delivery and message cost. It isolates a choice of placement that limits future execution. The calculations allow no later relocation. A different rule might. Extra tokens alone cannot buy canvas width.

## 3. When the agent cannot see the whole history

A plan must act on available evidence. Let $H_a(z)$ be the nonempty set of histories compatible with a reachable observation $z$ at handoff. The reader learns the request before selecting its continuation. A necessary condition for promising every choice at this handoff is

$$
\forall g\in G\quad \exists\pi_g\quad
\forall h\in H_a(z)\quad\forall\omega\in\Omega(\pi_g,h):
\quad \operatorname{Pass}_B(a,\pi_g,g,h,\omega)=1.
$$

For each plan and history, $\Omega(\pi_g,h)$ contains all allowed disturbances and is nonempty. Passing includes authorization, the entire budget, prior commitments and independent verification. A plan $\pi_g$ can pay to inspect the environment and branch on what it sees. It must take the same action on identical observations.

The condition suffices if one implementable rule can select the witnessing plans using only $z$ and the revealed request, with storage and selection costs included. For a promise made before handoff, that same rule must work across all reachable observations. Choosing a plan separately for each hidden history would give the agent information it never received.

For a sequence of later decisions, require one policy for the whole tree. Two futures with the same observations and requests so far must receive the same actions until they diverge. See [CAPE 10C](../../experiments/reliability/10c-reliability/README.md).

### Three questions about the same preparation

Fix the preparation, one eligible policy for all requests and the remaining limits. Let $X_g(h)$ equal one when that policy certifies and delivers $g$ from history $h$ under every allowed disturbance, and zero otherwise. If evidence runs out, the policy may refuse where authorized. A guess earns no credit. Let $H$ have a declared distribution, and draw one independent request with weights $p_g$.

| Quantity | Definition | What it measures |
| --- | --- | --- |
| Average success $A$ | $\mathbb E_H[\sum_g p_g X_g(H)]$ | How often will one sampled request succeed? |
| Preserved choice $P$ | $\mathbb E_H[\min_g X_g(H)]$ | On how many histories could the user make any of the promised choices? |
| Promise before inspection $Q$ | $\mathbb E_Z[\min_{h\in H_a(Z)}\min_g X_g(h)]$ | How often does the evidence already justify promising the entire choice? |

For the same policy and population, **$Q\le P\le A$**. The minimum over all compatible histories cannot exceed the value on the actual history. Its worst request cannot exceed its weighted mean.

To measure an architecture's attainable score, maximize the population score over response policies fixed in advance. For instance, $P^*=\max_{\pi}\mathbb E_H[\min_g X_g^\pi(H)]$. Moving that maximum inside the expectation could let the agent select a policy using hidden history. A particular agent may fall short of the attainable score.

### How much can an average conceal?

For $m$ equally weighted requests, let $K(h)=\sum_g X_g(h)$. Writing $J(h)=1$ when all $m$ survive and zero otherwise gives $mJ\le K\le m-1+J$. Taking expectations proves the sharp bounds

$$
\boxed{\max(0,mA-(m-1))\ \le\ P\ \le\ A.}
$$

The upper endpoint is attained by an all-or-none mixture. For the lower endpoint, mix histories with zero or $m-1$ options up to $A=(m-1)/m$, then mix histories with $m-1$ or $m$ options. For $m=1$ the two scores coincide.

With 100 requests, suppose exactly one is unavailable on every history. Rotate which one fails evenly. **Each request succeeds 99% of the time, yet the user never retains all 100 choices.** Now put all failures on the same 1% of histories. Every individual success rate stays at 99%, but the full choice survives on 99% of histories. Even a table of per-request rates misses the difference. We need the overlap of the failures.

## 4. A reversal in the original data

[E03](../field-notes/studies.md#e03) tested 20,160 orders of six distinct revision IDs from 1 through 8. Every preparation maintains the same running maximum on the display. After handoff, choose either to withdraw the leader or to recover the original order. Each alternative has five ID reads from the same starting record. Both requests receive equal weight here.

| Preparation | Extra slot writes per history, mean | Withdrawal | Audit | $A$ | $P$ | $Q$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Maximum and count | 0 | 720 | 0 | 1.79% | 0% | 0% |
| Sorted index | 13.5 | 20,160 | 0 | **50.00%** | 0% | 0% |
| Arrival log | 6 | 13,560 | 3,960 | 43.45% | **19.64%** | **3.57%** |

Three different decisions emerge.

1. **Minimize extra writes today.** Keeping the maximum alone wins among these three. It permanently loses the audit. At six reads the log supports either request on every history. No additional reads can recover the order from the maximum alone. Preparation writes and future reads have separate limits.
2. **Maximize average future success.** The index wins at five reads. It can answer every withdrawal and no chronological audit. Its zero in the last columns means the user cannot freely choose between the two.
3. **Preserve both alternatives.** The log wins. Every certified audit also identifies the runner-up. In 3,960 histories both answers can be recovered. Only 720 of them allow the reader to promise this in advance. If the public maximum is 6, the set of IDs must be 1 through 6, so five reads identify the missing ID. With maximum 7 or 8, some compatible logs require six reads.

What would change the decision? If the score is $U_\lambda=(1-\lambda)A+\lambda P$ with $0\le\lambda\le1$, then

$$
U_\lambda(\mathrm{Log})-U_\lambda(\mathrm{Index})
=\frac{44\lambda-11}{168}.
$$

They tie at **25% weight on preserving the choice**. This is an illustrative preference, separate from the original 62.5% threshold for the frequency of audits. If preserving the choice is mandatory, impose it as a constraint. Under a universal five-read promise, none of the three original records qualifies.

## 5. Designing for the choice

Can we close that gap without a sixth read? We gave the writer a fixed-size message at handoff, before the request is known. [The extension](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md) derives the smallest message that preserves the choice for every history. At five reads the answer is **two bits**. One bit preserves the choice in 11,760 histories. Our separate prediction about withdrawals failed, and the counterexample tells us exactly where the information runs out.

### What can the reader promise before the first read?

> **An environment can preserve everything intelligence is capable of doing while diminishing what intelligence is justified in promising.**

Here, capability means which requests the reader can certify within five reads. The promise must be made before the first read.

The [earlier assessment](../../docs/attribution.md#research-provenance) of CAPE (p. 2) proposed this retrospective test. The [original bit](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md) says whether the oldest ID is the largest candidate given the maximum and the five newest IDs. Flip that bit whenever the newest ID is even. The reader undoes the flip on the first read. Every history keeps exactly the same certified answers after five reads, including all 18,960 withdrawals and 11,760 audits.

Before reading, the reader knows only the count, maximum and encoded bit. With maximum 6 or 7, at most two candidates remain after five reads and the original bit distinguishes them. There is one possible set of six IDs with maximum 6 and six sets with maximum 7, each with 720 orders. Any encoding preserving those answers must therefore justify the promise on at least **720 + 4,320 = 5,040 histories**.

The new code attains this minimum. At maximum 8, consider the five newest IDs in chronological order, `2 3 4 5 8` or `2 3 4 8 5`. Both leave 1, 6 or 7 as the oldest ID. The original bit groups 1 and 6 together. The flip gives that ambiguous pair opposite labels across the two sequences. Either bit can therefore hide an audit failure at maximum 8. The number of justified advance promises falls from **11,760 to 5,040**.

[The Promise Before the Read](advance-promises.md) derives the optimal advance count over all fixed-length codes. Its [interactive comparison](promise/index.html#choices) shows how the same loss can occur with just four label changes, even when the frequencies of the public signals stay fixed.

To apply this elsewhere, name the decision the person still owns and when they will make it. Compare preparations on the same starting histories. Count which options survive together, which the agent can promise in advance, and how much it costs to keep them. When requirements are uncertain, first check whether the person could simply decide earlier or whether waiting is affordable.

> **The cost of an action includes what it makes more expensive, or impossible, to do next.**

This is a rule for comparing consequences. It does not imply that every option is worth preserving, that all costs share a unit, or that an agent will exercise every freedom the environment leaves available.
