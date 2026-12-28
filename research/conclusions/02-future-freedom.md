# 02 · The Price of Freedom

[All conclusions](README.md) · [Three layers of freedom](../../REFERENCE.md#three-layers-of-freedom) · [The Anatomy of Agency](12-choosing-and-acting.md)

[Mathematical investigation](../mathematics/future-freedom.md) · [How two bits can preserve the choice](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md)

[Experiment · Two bits at handoff](../../experiments/future-freedom/two-bits-at-handoff/README.md) · [Related test · Unknown Objectives](../../experiments/future-freedom/unknown-objectives/README.md) · [All future freedom studies](../../experiments/future-freedom/README.md)

## Where the question started

Eight designs are approved. The first fits at the end of the top row. Should we put it there?

In [F09 · The Canon](../field-notes/studies.md#f09), the next group must fit beneath the last entry in that row. Adding the first design there leaves 1,000 pixels of width below it. The remaining seven need 7,840 if approved together. Starting the lower row immediately gives the whole sequence 9,400 pixels to share.

Both placements produce the correct first copy and link. Only one leaves room for all seven remaining designs, however they are grouped.

## What we can conclude

> **The quality of an action depends partly on the freedom it preserves for future actions.**

The [F09 field notes](../field-notes/studies.md#f09) report an offline replay of every way to split the eight designs into consecutive groups. The existing rule accepted the first group in every sequence and finished 64 of 128. Reserving space finished all 128 in order. The difference came entirely from the 64 sequences that began with a single design.

The placement rule could see the queue in advance. What should we preserve when the next request is still unknown?

## When does a choice disappear?

> **Freedom can be consumed by the very actions through which it is exercised.**

> *The cost of exercising one freedom includes the opportunities it diminishes and the possibilities it extinguishes.*

In [The Last Cut](../../demonstrations/last-cut/README.md#when-did-the-client-lose-the-choice), a workshop has twelve metres of silk. A client needs a two-metre banner today and another tomorrow. On day three they will choose the last two banners, either 4 + 4 metres or 2 + 6. Every banner must be one continuous piece.

Suppose the first delivery leaves pieces of 4 and 6 metres. Either final order still works **if the client chooses before the second delivery**. Cutting the second banner from the end of the shorter piece leaves 2 + 6. Cutting it from the end of the longer one leaves 4 + 4. No second delivery preserves both options. The first delivery has already consumed the freedom to decide on day three.

Leave 2 + 8 instead. Hand over the two-metre piece tomorrow and wait for the client to choose how to divide the remaining eight metres.

## Two possible futures

In [E03 · The Cost of Forgetting](../field-notes/studies.md#e03), a reader may ask to withdraw the highest revision or recover the order in which all revisions arrived. A sorted index keeps the ranks. A log keeps the arrival order.

This **post-run comparison** allows the controller to read up to five revision IDs per request. It already knows the leader and the number of arrivals. We weight the two requests equally across 20,160 histories of six arrivals.

| Record kept | Withdrawals affordable | Audits affordable | Average coverage | Histories keeping both options open |
| --- | ---: | ---: | ---: | ---: |
| Sorted index | 20,160 | 0 | **50.00%** | 0 |
| Arrival log | 13,560 | 3,960 | 43.45% | **3,960** |

The index wins if we score the average request. The log preserves both choices in more histories. Neither record guarantees both choices in every history within five reads. The two requests are alternative futures. Each starts from the same saved history with its own allowance.

## How to measure what survives

Let $H$ be a finite, nonempty set of equally weighted histories and $T$ a finite, nonempty set of promised next requests. Fix one response policy in advance for all histories and requests. At each step it may use only the request and the observations available to the reader so far.

Let $F_t(B)$ contain exactly the histories in which that policy establishes the answer to request $t$ within budget $B$. The fraction of histories preserving the whole choice is

$$
P(B)=\frac{\left|\bigcap_{t\in T} F_t(B)\right|}{|H|}.
$$

In E03, a reader who can recover the arrival order can also find the runner-up. That is why all 3,960 histories permitting an audit also permit a withdrawal. Averaging the two separate coverage rates would lose that fact.

When can we **promise** that choice? The [follow-up calculation](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#what-changed) shows that before reading the log, with only the count and the leader, the reader can promise to answer either request within five subsequent reads in just 720 histories. The other 3,240 also support both requests, but the reader cannot know that in advance.

## When to commit

A long strip can cost more to store overnight. In [The Last Cut’s fee comparison](../../demonstrations/last-cut/README.md#experiment-d--when-flexibility-costs-more), a retrospective count covers the 64 fee settings with the cutter available on day three. Delaying the decision from before the second delivery until day three cost extra in 18 settings and nothing extra in the other 46.

In [the earlier commitment experiment](../../docs/series/explorations/REVIEW.md#1-match-the-time-of-choice-to-the-objective--03-and-10), giving the agent time to wait for the brief could erase the advantage of shared preparation. If the choice is already settled, preparing for alternatives can waste the budget needed to deliver it.

Before committing, name the decisions that still belong to the person directing the work. Which of those could they still make after this action, at the moment they will actually have to choose?

---

[Evidence and limits](evidence.md#evidence-02) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
