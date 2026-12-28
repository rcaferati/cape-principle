# 07 · The illusion of equal freedom

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/expression/x07-coverage` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive study](index.html) · [Research board](../../../../docs/series/explorations/README.md)

## Prediction and competing explanation

**Claim under test.** If the coverage curves match at every budget, the interfaces are interchangeable.

**Before measuring.** I expect the same number of affordable targets at every budget to conceal different target identities. With eight documents organized in four consecutive pairs, swapping the first four and last four should erase all overlap at two reads. Bias requests toward A–D and the first catalog should win there. Bias them toward E–H and the preference should reverse. Yet changing identities within one equally weighted group may leave even a weighted score unchanged.

Compare every distinct assignment of the same eight documents to the four pairs. Hold the labels fixed. Sweep zero through four reads. Assess workloads giving 20%, 50% and 80% of requests to A–D, then test sensitivity over the entire 0–100% range. A tie with identical reachable sets at every budget would support the claim for these documents.

**Additional control, before measuring.** An exclusive request for a single document should expose differences that even the whole family of two-group workloads misses. Test each of the eight labels in turn at every budget.

## Costs and workloads

The original pages are **AB · CD · EF · GH**. Compare a second ordering over exactly those document IDs. Each attempt starts before page one with a known request. Each read opens the next page, revealing both documents. No skipping, cached pages, extra verification, recovery or processing charges apply. The original and reordered interfaces both stop on a match. Consequently the optimal cost $d_I(g)$ is the page number of $g$ in catalog $I$. No earlier legal action can show the document.

For an integer budget $b$ in $0,\ldots,4$, let $R_I(b)=\{g:d_I(g)\le b\}$. For request probabilities $w$ the score is

$$
F_w(I,b)=\sum_{g\in R_I(b)}w_g.
$$

All layouts have the same cost multiset $[1,1,2,2,3,3,4,4]$, hence uniform coverage $2b/8$. Swapping the positions inside a page changes no cost. There are $8!/(2!)^4=2{,}520$ distinct assignments. The workload puts fraction $p$ on A–D and $1-p$ on E–H with equal weight within each group. We used all integer percentages from 0 to 100 and eight additional workloads that each request just one document.

## Findings

Swap halves to get **EF · GH · AB · CD**. At $p=0.8$ the curves have the following values.

| Reads | Uniform, both | Shared documents | Original only | Reordered only | Original requests served | Reordered requests served |
| ---: | ---: | --- | --- | --- | ---: | ---: |
| 0 | 0% | — | — | — | 0% | 0% |
| 1 | 25% | — | AB | EF | 40% | 10% |
| 2 | 50% | — | ABCD | EFGH | 80% | 20% |
| 3 | 75% | ABEF | CD | GH | 90% | 60% |
| 4 | 100% | ABCDEFGH | — | — | 100% | 100% |

- **First loss.** At one read, even moving a single document from page one to page two suffices. In AC · BD · EF · GH the exclusive targets are B and C. They have equal weights at every slider setting. Requesting only B reveals the difference.
- **Full reversal.** At two reads the swapped halves have disjoint sets. Changing $p$ to 0.2 produces **20% versus 80%**. Among all 2,520 layouts, 36 have zero overlap at this budget and another 36 match the full affordable set. Most (1,296) share two documents. At 80% group priority the original beats 2,484 layouts and ties 36. At 20% those 2,484 all win.
- **A weighted curve can still hide the difference.** Assign A–D to the first two pages in any order and E–H to the last two. All $6\times6=36$ such layouts match every two-group workload at every budget. For example CD · AB · GH · EF loses both original first-page documents. Across all eight single-document tests and all budgets, only the original matches. The identical layout and endpoint budgets are controls.

## Why the reversal is sharp

Put $k=2b$ and let $a$ count A–D documents reached. Then

$$
F_p = [ap + (k-a)(1-p)]/4,\qquad
\max F_p-\min F_p=\min(k,8-k)|2p-1|/4.
$$

The first group count ranges from $\max(0,k-4)$ to $\min(4,k)$. The original and swapped halves reach opposite ends at every budget. At two reads their gap is 60 percentage points when $p=0.8$. The formula extends continuously between tested slider values. A finer condition for interchangeability follows directly from single-document requests. Equal coverage at every budget for **all** workloads holds exactly when each labeled target has the same minimum cost in both interfaces. Concentrating the workload on any mismatched document separates them at its cheaper price.

These are constructed orderings and hypothetical preferences. No claim is made about actual popularity or how agents choose pages. Equal costs still leave other differences possible, including discovery and the timing of commitment. A next test could estimate robust choices given an uncertain but bounded workload.

## Independent check and reproduction

[Model](model.js) · [Verifier](verify.mjs) · [Tests](model.test.mjs) · [Results](results.json)

The model recursively chooses page pairs and reads prefixes. The checker instead assigns the multiset of page costs to fixed labels. It verifies all prices, page sequences, intersections, exclusive and unreachable labels, workload scores and rankings for **1,373,400** comparisons across **545** settings. As a separate check, the number of layouts sharing $j$ targets at budget $b$ equals

$$
2520\binom{k}{j}\binom{8-k}{k-j}/\binom{8}{k}.
$$

Each $k$-document set occurs equally often. Select $j$ from the original prefix and the rest from its complement. Tests corrupt a reachable identity while preserving counts and alter an overlap histogram while preserving its sum.

The snapshot includes every layout in page order and intersection histograms indexed by budget and shared count. Each row stores a budget and a workload (A–D percentage or a document ID), the original score and reordered score range in quarter percentage points (400 means 100%), plus counts of reordered layouts ahead, tied or behind. Individual comparisons can be reconstructed from the page strings.

Use the [portable verification command](../README.md) from the repository root.
