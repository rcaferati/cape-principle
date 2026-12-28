# The Last Cut · Frozen protocol

CAPE demonstration 05 · Twelve metres of silk

> **Freedom can be consumed by the very actions through which it is exercised.**

Can a workshop deliver every commission when named in advance yet be unable to leave the client's decision open? Count distinct future orders from **one shared history**. No probabilities of actual demand are assumed.

## The contract

A single roll of length L has no flaws. All lengths are positive whole metres. A cut separates a piece into two positive lengths without material loss. Each delivered banner must be a single piece. No joining, replacement, reclaiming or physical undo. Hand off a banner by taking a contiguous interval in one piece. Taking an entire piece costs zero cuts, an end takes one and an interior interval takes two. No other cuts before delivery. Verification of lengths and pieces is mandatory and unpriced. Search is priced separately in C. Identical remaining lengths are interchangeable.

Day one requests 2 m. Day two requests b metres, known for the scored comparison. Day three asks for one pair of banners using all L−2−b remaining metres. The scored agent knows the possible pairs, at first with no knowledge of which will be chosen. Default L=12, b=2 and the promised menu is Symmetry (4+4) and Contrast (2+6). A separate unscored discovery round hides even the menu. Hindsight replay can change past cuts in a copy only. It cannot count toward the physical result.

## A · The invisible cost of success

For L from 10 through 18 and b from 1 through 4, test all first starts x=0…L−2, including mirror positions. Remove the interval, then enumerate every legal second interval in every remaining piece. The general menu consists of every unordered positive pair summing to N=L−2−b. Denote a pair by its shorter length j. Score only at the final handoff. Charge every physical separation across the entire commission. A single piece of N can meet any pair with one cut. Two pieces must already match. Extra fragments cannot cover both banners. Distinguish impossible at any cut budget from physically possible but unaffordable. Every successful route must cost exactly three cuts. Test caps 0 through 4 via this threshold.

Store the sorted unique stocks after the second delivery for each x. For each stock record the legal final j values at unlimited cuts. The preparation code is its sorted residual stock. Cut expenditure after delivery d is d + number of remaining pieces − 1. A replay with depth 0 starts at this stock, depth 1 may reconsider the second extraction and depth 2 may reconsider both. Compare the reachable unions, never use replay to certify a promised choice.

## B · The price of choosing later

For every first start store the union of reachable j over its second deliveries and the largest joint count from a single second delivery. Full foresight may change both moves per goal. Staged revelation fixes the first, then permits the second to depend on the requested pair. Deferred choice fixes both. For each timing maximize how many goals can be delivered, honoring common prefixes until revelation. Repeat on the two-goal headline menu for first stocks (4,6), (2,8), (10). At the balanced stock, predict both requests have a solution yet no one second delivery supports both. For all general menus a free choice of the first start should make full preservation possible for three cuts even with deferred choice. Predict that saving material alone is insufficient.

## C · The limits of planning

Fix the final stock at (8), (1,7), (2,6), (3,5) or (4,4). For each, take all ordered positive compositions of 8 into 2, 3 and 4 parts. This separate stress test extends the final orders. There are 63 orders per stock. Hold the stocks and orders fixed as the node allowance changes. No physical cut cap here. Allocate each request in its given order to the end of a fitting strip. End removal is sufficient because packing other assigned banners contiguously in the residual strip always works. Drop zeros, sort lengths ascending and try each distinct fitting length once. No memoization or other pruning.

A search node is one partial assignment including the root, a dead end or a completed order. Count visits in depth first order until first success, or exhaust the permitted tree. Record the one-based visit of first success or null and the total nodes visited. For each integer allowance 0 through 31 the agent succeeds iff it reaches a successful visit in time. Compare four planners in order.

1. Greedy uses the first fitting piece in ascending order.
2. Heuristic uses the largest fitting piece only.
3. Bounded follows the ascending search and may take a choice other than the first on at most one step per path.
4. Exhaustive explores both alternatives in ascending order without a deviation limit.

An independent packing check assigns the banners to pieces directly. Distinguish no fitting partition from planner failure or running out of visits. Predict exactly 258 feasible cases among 315. Every planner should solve the 63 intact cases by five visits. On (3,5) with (1,1,3,3) both small banners must come from 5. A one-deviation search cannot do that.

## D · When flexibility costs more

Use the original roll, two deliveries and two named alternatives. Vary s, t and p independently from 0 through 3. At each of two overnight handoffs charge s per piece longer than 6 m for storage and t per residual piece for transport. Charge p once per separator beyond the first two made by the second handoff. This prices advance preparation of the final pair. Include the three physical cuts at one unit each. Allow either zero or one cut on day three. Evaluate known, staged and deferred disclosure. For each compute the minimum budget sufficient to promise both outcomes at that timing. Minimize worst cost, paying only the requested continuation. Return null if no finite budget suffices. Test any total deadline by comparison to that threshold. Also record the separate minimum for each settled goal. Expect a zero price of deferral with all fees zero and a final cut available, a positive price when long stock is expensive and impossibility under a deferred choice with the cutter closed.

## Records and rejection

[Predictions](predictions.json) are analytic forecasts. Freeze this plan, numeric claims, engine, collector and seal utility before any simulation or enumeration. Save local UTC times and SHA-256 digests. They establish local order without an external timestamp. Collect once. Save results before testing claims. A mismatch rejects the corresponding prediction and must stay in the receipt. Require independent Python reconstruction, adversarial tampering tests, read-only JS replay, controls and small-screen checks. Exclude real-world costs, human skill, model performance and artistic quality from any conclusion.
