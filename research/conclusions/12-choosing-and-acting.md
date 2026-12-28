# 12 · The Anatomy of Agency

[All conclusions](README.md) · [02 · The Price of Freedom](02-future-freedom.md) · [05 · The Freedom to Remain Uncertain](05-sufficient-information.md) · [The CAPE Principle](../../README.md#the-cape-principle)

## Where the question started

We promised someone they could decide later. When they return, can we still tell what their choice requires? Can we still carry it out?

In the [F09 replay](../field-notes/studies.md#f09), the agent knew the entire approval queue. The placement rule required the next group to fit beneath the last entry in the top row. Adding the first screen to the end of that row left 1,000 pixels of width beneath it. The next seven needed 7,840 as a group. Reading the approval again could tell the agent nothing useful.

In the [two-arrival control frozen before E03](../field-notes/studies.md#e03), the histories `5 then 2` and `5 then 3` have the same leader and count. Withdraw 5. The display can show either revision, but a system that kept only those two facts has lost the evidence to choose between them.

## The synthesis

> **Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.**

> *Agency is the power of intelligence to determine which possibilities collapse into reality.*

First ask who owns each decision and what their answer must still be able to change. Then compare the costs of keeping that promise. Minimize the cost of the complete plan while preserving the promised result and its safeguards. A cheaper way to choose can make acting more expensive.

### One request, two ways to restore the choice

Imagine asking for one editable draft. The request times out. The draft might already exist, the request might have been dropped, or it might still be on its way. An early inspection could show an empty tray in either of the last two cases. Repeating an ordinary append risks creating two drafts.

The [F07 replay](../field-notes/studies.md#f07) tested eight designs under eleven disrupted schedules each. Each case began with an empty tray, one writer and one intent. Every recovery call returned reliably in one tick. Consider two strategies that each eventually verified all 88 requests.

1. **Learn enough to choose.** Read the tray at tick 9, after the last possible arrival at that tick. If it is empty, a separately authorized replacement is safe.
2. **Make the same action safe across histories.** Use the protected operation from the first attempt. When it creates the draft, the executor atomically binds the identifier to the exact intent, payload and result. The executor returns that result on a matching retry, rejects conflicting reuse and retains the binding through late arrivals. Each write attempt needs its own authorization.

Compare an immediate ordinary retry with an immediate protected retry. Both reused the original identifier, skipped inspection and spent 36 communication tokens across two calls. Ordinary retries produced 80 duplicates and eight single drafts the caller could not prove were unique. Protected retries verified **all 88 by tick 2**. The token count excludes the executor’s storage and coordination costs.

**A stronger execution guarantee can reduce how much history the agent must reconstruct.** The caller could establish that exactly one draft existed without knowing which attempt created it.

### The cost of both

Inspection at tick 9, after the last possible arrival, verified 80 drafts at 27 tokens each. The eight dropped requests cost 48 tokens each including replacement at tick 10. Waiting cost **28.91 tokens on average**, 19.70% less than the immediate protected retry’s 36. That cleared the forecast minimum of 5%.

[Prediction P10](../field-notes/studies.md#f07) also compared two inspection times. Moving the read from tick 2 to tick 9 reduced the mean from 42.27 to 28.91 tokens. Both means include every attempt. Before applying the resource limits, the earlier inspection verified 24 of 88 requests. The later inspection verified all 88. The saving of $21/11\approx 1.91$ tokens per extra tick exceeded the predicted range of 0.6 to 1.6. The combined prediction missed.

The study scored completed runs against a 40-token limit and a deadline of tick 3. The protected retry met both in all 88 cases. Waiting missed every deadline.

**Post-run calculation.** Set the deadline aside to isolate the token limit. In each dropped case, the initial request cost 15 tokens, leaving 25.

| After the timeout | Communication tokens | Fits the remaining 25? |
| --- | ---: | --- |
| Inspect the tray and receive the empty reply | 12 | Yes |
| Send a replacement and receive confirmation | 21 | Yes |
| Inspect, then replace and confirm | 33 | No |

**An agent can afford to discover what must be done and afford to do it, yet be unable to afford both.** The inspection left only 13 tokens. Replacing the draft without checking would risk a duplicate.

When costs use different units, keep their limits separate. A saved tool call cannot buy more canvas space.

## A test for a proposed interface

For one fixed request, apply the [common response test](05-sufficient-information.md#what-we-can-conclude). Let $H(r)$ contain all histories compatible with reachable evidence $r$. For each history $h$, let $A_B(h)$ contain the authorized responses that guarantee completion and verification within the remaining budget $B$ under every allowed disturbance. With the same response names across histories, at least one response works for all of them exactly when

$$
\bigcap_{h\in H(r)} A_B(h)\ne\varnothing.
$$

If $A_B(h)$ is empty for even one history $h$, identifying that history for free still leaves no affordable authorized response there. If every set is nonempty but their intersection is empty, each history admits a response and none works across them all.

When comparing immediate actions, a timely inspection may resolve the second problem. For a sequence of decisions, test complete plans that branch only on evidence available in time. A shared first move can hide incompatible later decisions. If the intersection is empty even with all affordable inspections included, the interface cannot guarantee this request under those conditions.

To cover every reachable observation, the agent needs a [selection rule it can implement within the limits](../../FORMALISM.md#4-information-and-choice). Charge for selection and for every observation the rule uses.

## One result or every promised choice?

A designer asks to choose a cover tomorrow. Delivering any acceptable cover today would take that decision away. The agent needs one preparation today and one rule that can honor **every promised choice** when the designer decides.

An authorized preparation $a$ costs $c(a)$ and leaves a known state. Exactly one request from a finite, nonempty set $G$ will be revealed in full. Let $d_a(g)$ be the minimum worst-case cost of subsequently delivering and verifying request $g$, including recovery. An impossible request costs $+\infty$.

With nonnegative costs in one additive budget and a single rule that can achieve those minima, the [threshold for preserving the whole choice](../mathematics/future-freedom.md#1-the-cost-of-leaving-the-decision-open) is

$$
T(a)=c(a)+\max_{g\in G}d_a(g).
$$

Only the chosen cover is delivered. The budget must cover the most expensive choice. Count storage and selection once. Without a common rule the expression gives only a lower bound. [Restricting the menu](../../FORMALISM.md#cost-of-restricting-requests) also requires authority and an affordable way to enforce the restriction.

In the [eight-cover example](../mathematics/future-freedom.md#one-call-saved-four-choices-lost), saving an extra draft changed the required budget from $36+11=47$ calls to $37+6=43$. With 43 calls available, the designer retained all eight choices instead of four.

### How much information must survive?

In the [E03 follow-up](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#how-much-can-the-reader-afford-to-inspect), six distinct revisions arrived from a set of eight. The writer kept the log and knew the read limit. Before learning whether the reader would withdraw the highest revision or audit the arrival order, the writer could leave a fixed-length message. The reader knew the count and highest revision, read newest first and could infer answers for free.

| Reads allowed | Largest group indistinguishable from the reads and public facts alone | Extra bits needed to guarantee either request |
| ---: | ---: | ---: |
| 4 | 12 | 4 |
| 5 | 3 | 2 |
| 6 | 1 | 0 |

With five reads, three different first entries can still fit the evidence. An exact audit must distinguish them. Two bits suffice and the full history also settles the withdrawal. This preserved either choice across all 20,160 histories. The [separate prediction](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#the-prediction-that-failed) that one bit would settle every withdrawal missed by 1,200 histories.

What the writer must preserve in advance depends on what the reader can still recover later.

## When is another check worth doing?

Apply the [stopping test in Conclusion 15](15-reasoning-sufficiency.md#when-should-the-agent-stop) to the missing reply. Will the check establish that the original can no longer arrive? Will the caller still have time and resources to act on the answer? With a protected retry, the caller can leave the order of arrival unresolved and still verify the result.

## Creative Agency

Our [philosophical aspiration](../../README.md#the-philosophical-aspiration) concerns how intelligence allocates its effort. Applied to Creative Agency, it asks what that effort can still change within the authority granted.

> **The purpose of an intelligent environment is to preserve the power of intelligence to determine which possibilities become reality.**

Suppose the designer wants to revise any of the [three onboarding drafts](../../docs/readme/three-drafts.png) tomorrow. If the editor flattens two drafts into images, all three may still look right. Only one can be revised without rebuilding it.

The editor can give the agent new ways to compose layouts while keeping every draft editable. The designer retains the decision about what goes live. The agent retains discretion over its own effort, including which detail to examine and when to stop.

## What remains open

A feasible plan can still escape the agent’s notice. The [realization gap](11-efficiency-and-effective-intelligence.md#where-a-gain-can-appear) measures the distance between the best attainable score and what the agent delivers.

When designing an interface, try the two repairs side by side. What would it cost to tell the histories apart? What would it cost to give them one safe action? Then check which design leaves the person free to make the next decision.

---

[Evidence and limits](evidence.md#evidence-12) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
