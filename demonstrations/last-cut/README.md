# The Last Cut

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [02](../../research/conclusions/02-future-freedom.md) · [10](../../research/conclusions/10-limits-of-computation.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/last-cut`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 05 · Twelve metres of silk*

**[01 · The Cutting Table](index.html)** · **[02 · The Tree of Possible Futures](tree.html)** · **[03 · The Price of Freedom](price.html)**

[Protocol](PLAN.md) · [Frozen predictions](predictions.json) · [Recorded results](results.json) · [Receipt](receipt.json) · [Independent verification](verify.py)

> **Freedom can be consumed by the very actions through which it is exercised.**

A client orders a two-metre banner today and another tomorrow. On the third day they will choose the final two banners for their exhibition. You have one twelve-metre roll. Every banner must be a continuous piece of silk.

**If you want to discover the consequences yourself, [start at the cutting table](index.html) before reading on.** The first round hides the future orders. On replay you know which options the client has reserved, while the final choice stays with them. Only the second round tests your ability to keep a known promise.

## When did the client lose the choice?

Suppose your first delivery leaves two pieces, 4 m and 6 m. The client has reserved two exhibitions. **Symmetry** requires 4 + 4 m. **Contrast** requires 2 + 6 m. They want to decide *after* the second delivery.

| Where you take the second banner | Silk left | Symmetry | Contrast |
| --- | --- | :---: | :---: |
| From the end of the 4 m piece | 2 + 6 m | No | Yes |
| From the end of the 6 m piece | 4 + 4 m | Yes | No |
| From inside either piece | Three pieces totalling 8 m | No | No |

You can make either exhibition if the client tells you in time. Yet the **first delivery** already made it impossible to guarantee them the right to choose on day three. The second delivery determines which options actually disappear.

Try leaving 2 + 8 m instead. Hand over the spare 2 m piece on day two. You now have one 8 m strip. Wait for the decision, then make the last cut. Both workshops have delivered exactly the same banners and both have eight metres left.

Open the three pages locally in a browser. Each works offline. Keep them together for navigation.

1. **[The Cutting Table](index.html)** lets you place and deliver the banner. The red bracket shows its extent. A dashed guide marks each physical cut. Compare taking a banner from the middle with taking it from an end.
2. **[The Tree of Possible Futures](tree.html)** shows what can still be delivered. Save a branch to keep it alongside later handoffs. A hypothetical replay shows its source and which deliveries could change. It cannot repair a physical cut.
3. **[The Price of Freedom](price.html)** lets you change the orders, the planning allowance and the price of carrying silk overnight. Try closing the cutter before the client chooses.

## Experiment A · The invisible cost of success

The workshop measures in whole metres. A cut divides one piece into two, losing no material. The artisan can deliver an entire piece for zero cuts, take an end for one or remove an interior interval for two. No joins, extra stock, advance cuts unrelated to a delivery or returns of delivered silk are allowed. Length checks are mandatory and free.

Let the roll length be $L$ and the second order be $b$. After delivering 2 m and $b$ m, the remaining pieces form a sorted list $S$ of total length $N=L-2-b$. The general experiment includes every unordered final pair $(j,N-j)$ with $1\le j\le\lfloor N/2\rfloor$. The exhibition example restricts that menu to $j=2$ and $j=4$.

Every separation increases the piece count by one. After $d$ deliveries, the total number of cuts already made is

$$
c=d+|S|-1.
$$

Every successful route uses the entire roll for four banners. **Exactly three cuts** suffice on every such route. With a total limit below three, even a perfect arrangement is unaffordable. Increasing the limit beyond three cannot rescue a fragmented order.

After the second delivery, one strip of length $N$ supports every final pair with one more cut. Two strips support only the pair they already form. Three or more strips cannot make two continuous banners using all the silk.

We tested roll lengths 10 through 18 m and second orders 1 through 4 m. A first banner can start at any integer from 0 through $L-2$, inclusive. That gives $4\sum_{L=10}^{18}(L-1)=468$ first positions across 36 settings, counting mirror images. The [record](results.json) lists every distinct stock after the second delivery for each position. All conserved material. The three-cut threshold held throughout.

**Which first placements keep the entire menu possible?** Once both deliveries are made, the only stock supporting every pair is one piece of length $N$. Take the first banner from an end, or reserve exactly the length of the second banner at one end. The first banner starts at $x$ and ends at $x+2$. Only endpoints inside the roll require cuts. To preserve the menu, $x$ must be one of $0,L-2,b,L-2-b$. This post-run test accounts for **143 of 468** starts. The four positions coincide in one pair when $L=10$ and $b=4$.

## Experiment B · Choosing later

Fix the first delivery. Let $a$ be a legal second delivery, $G$ the promised menu, $c(a)$ the cost of both deliveries so far and $d_a(g)$ the least additional cost to deliver exhibition $g$. An impossible exhibition costs infinity. At total budget $B$ the set of surviving choices is

$$
F(a)=\{g\in G\mid c(a)+d_a(g)\le B\}.
$$

The [CAPE formalism](../../FORMALISM.md#4-information-and-choice) distinguishes two questions.

| When the client chooses | Test for the full promise | How many options can be supported? |
| --- | --- | --- |
| Before the second delivery | $\forall g\in G,\ \exists a\colon g\in F(a)$ | Size of the union of the sets $F(a)$ |
| After the second delivery | $\exists a,\ \forall g\in G\colon g\in F(a)$ | Size of the largest single set $F(a)$ |

In the first row, the artisan may pick a different second placement for each request. In the second row, every branch must start from **the same two deliveries**. Once the client selects an exhibition, only that exhibition needs to be made.

| First preparation | First stock | Choice before second delivery | Choice after second delivery |
| --- | --- | ---: | ---: |
| Balanced | 4 + 6 m | 2 of 2 | 1 of 2 |
| Reserved | 2 + 8 m | 2 of 2 | 2 of 2 |
| Continuous | 10 m | 2 of 2 | 2 of 2 |

These are the best counts from each first stock. A poor second placement can still squander the opportunity. Each count describes which options can be served, with no assumed likelihood of client demand.

**The ability to deliver every request individually does not imply the ability to leave the choice open.** In a descriptive count after collection, 198 of the 468 first positions supported two general requests if the client chose before the second delivery, and only one if they chose afterward.

There is also a simple control. With freedom to choose the first placement, taking both banners from an end keeps the remainder whole. Across all 36 settings the workshop could therefore support the entire menu with three cuts under full foresight, staged disclosure or deferred choice. Changing the timing alone need not raise the minimum cost. Experiment D changes what it costs to carry that intact strip.

## Experiment C · The limits of planning

How much can more search recover from a fixed stock? Here we extend the final brief to two, three or four ordered banners using eight metres. Compare one intact strip with the four possible two-piece stocks, $(1,7)$, $(2,6)$, $(3,5)$ and $(4,4)$. The search budget counts visits to partial assignments, including the root and terminal visits. There is no physical cut limit in this comparison.

### Why exactly 258 cases have a solution

Choose $k-1$ boundaries among the seven gaps between metre marks. That gives $\binom{7}{k-1}$ ordered lists of $k$ positive lengths. There are $7+21+35=63$ lists and five stocks, yielding 315 cases.

Every list fits the intact strip. For stock $(j,8-j)$, some subset of the requested banners must add to $j$. Conversely, given such a subset, cut its banners from one strip and the others from the second, taking each from an end when its turn comes. This proves that end cuts suffice and gives a direct feasibility test.

Group orders by their sorted lengths. In the table, each digit is one banner length and each pattern represents **all distinct permutations**. A matching stock is either the intact strip or a split that passes the subset test.

| Length patterns | Ordered lists | Matching stocks per list | Feasible cases |
| --- | ---: | ---: | ---: |
| Every two-banner pair | 7 | 2 | 14 |
| 116, 224, 233 | 9 | 3 | 27 |
| 125, 134 | 12 | 4 | 48 |
| 1115 | 4 | 4 | 16 |
| 1124, 1133, 1223 | 30 | 5 | 150 |
| 2222 | 1 | 3 | 3 |
| **Total** | **63** | | **258** |

For example, 1115 has proper subset sums 1, 2, 3, 5, 6 and 7. It fits every stock except 4 + 4. Across all orders, **57 cases are physically impossible**. No amount of planning can fit them under the stated rules.

### What the planners found

Greedy tries only the smallest fitting strip. Heuristic tries only the largest. Bounded searches smaller strips first and permits one departure from the first fitting choice per path. Exhaustive searches both choices until it finds a plan or runs out of branches. Identical lengths are interchangeable. With at most two children and four assignments, at most $1+2+4+8+16=31$ visits suffice.

The following totals summarize the visit records after collection. A planner earns a success if it reaches a complete fitting assignment within its allowance.

| Visits allowed per case | Greedy | Heuristic | Bounded | Exhaustive |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 239 | 151 | 239 | 239 |
| 31 | 239 | 151 | 257 | 258 |

Every planner solved all 63 intact orders within five visits. On 3 + 5 m with requests $(1,1,3,3)$, both small banners must come from the longer strip. Heuristic succeeds at visit five. Exhaustive finds the same solution at visit twelve. Bounded rules out the required second departure, so extra visits cannot help it.

### What a miss means

[Experiment C](price.html) uses the completed search records to explain performance at a shorter allowance $k$. Let $F$ be the set of physically feasible orders for the selected stock and filter, verified independently by packing. Let $h$ be the first successful visit for the chosen planner, or $\infty$ if its search never succeeds.

| Display | Condition | What could help? |
| --- | --- | --- |
| Delivered | $h\le k$ | The plan already fits the allowance. |
| Needs time | $k<h<\infty$ | Allow this planner more visits. |
| Rule limit | Order in $F$ and $h=\infty$ | Change the strategy. |
| Impossible | Order outside $F$ | Change the stock or the order. |

This diagnosis uses hindsight. A planner interrupted at visit $k$ may have no way to tell which kind of miss it faces.

On 3 + 5 m, Greedy, Bounded and Exhaustive all deliver 43 orders in five visits. All three miss **the same eight feasible orders**. Another 12 orders cannot fit the stock. Extra visits recover **zero** of the eight for Greedy, **seven** for Bounded and **eight** for Exhaustive. The same score can call for three different decisions about how much more search to buy.

## Experiment D · When flexibility costs more

Return to the two named exhibitions. Price each cut at one unit. At each of the two overnight handoffs, charge $s$ for each piece longer than 6 m and $t$ for each piece transported. Charge an additional $p$ if the third separation has already happened by the second handoff. The last day permits either one cut or none.

Let $C(a,b,g)$ be the total cost for first and second deliveries $a,b$ followed by exhibition $g$. Assign infinity to impossible routes. A promise must cover its most expensive branch. The three minimum budgets are

$$
\begin{aligned}
B_{\rm known} &= \max_g\min_{a,b} C(a,b,g),\\
B_{\rm staged} &= \min_a\max_g\min_b C(a,b,g),\\
B_{\rm open} &= \min_{a,b}\max_g C(a,b,g).
\end{aligned}
$$

The client names the goal before the first delivery, between deliveries or after both, respectively. The same feasible action may be repeated across branches, so $B_{\rm known}\le B_{\rm staged}\le B_{\rm open}$.

### Deriving the thresholds

Every successful route costs three cuts. Three routes suffice to find the cheapest way to keep each promise.

| First night | Second night | Cost beyond three cuts | When the client must decide |
| --- | --- | ---: | --- |
| 10 | 8 | $2s+2t$ | Before the last cut |
| 10 | Requested pair | $s+3t+p$ | Before the second delivery |
| 4 + 6 | Requested pair | $4t+p$ | Before the second delivery |

To leave both choices open, the second stock must be one 8 m piece. The first stock can be 10 or 2 + 8 m. Both pay for long storage, and 2 + 8 transports one extra piece. Carrying 10 then 8 therefore achieves the minimum for this promise.

Preparing a specific pair by day two always incurs the advance premium. A single 10 m first stock can yield either pair by removing the second banner from the interior. With two pieces on the first night, transport costs at least $4t$ across both nights. The balanced 4 + 6 m stock attains that bound without long storage for either exhibition.

Each row supports either goal with the same first delivery within that row. Knowing the final choice before the first delivery therefore saves nothing over learning it just before the second. With the last cut available,

$$
B_{\rm known}=B_{\rm staged}=3+\min(2s+2t,\ s+3t+p,\ 4t+p),
\qquad B_{\rm open}=3+2s+2t.
$$

With the cutter closed, remove the first term from the minimum. Then $B_{\rm open}=+\infty$. No budget can buy a last cut that the workshop no longer permits.

**A break-even rule derived after collection.** With the last cut available, the price of deferral simplifies to

$$
B_{\rm open}-B_{\rm staged}=\max\{0,\ 2(s-t)-p\}.
$$

When $s\le t$, carrying one long strip each night is already cheapest. When $s>t$, the balanced preparation beats the other way of preparing a pair early. It avoids two long-piece fees, carries two extra pieces and pays the advance premium once. Delaying the decision costs extra exactly when those storage savings exceed the extra transport and preparation costs.

| Storage $s$ | Transport $t$ | Advance $p$ | Last cut | Known | Staged | Open |
| ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 0 | 0 | 0 | Available | 3 | 3 | 3 |
| 3 | 0 | 0 | Available | 3 | 3 | 9 |
| 2 | 1 | 1 | Available | 8 | 8 | 9 |
| 0 | 0 | 0 | Closed | 3 | 3 | Impossible |

The experiment tested each fee from zero through three and both cutter settings, yielding 128 cases. Counting the recorded rows after collection, delaying the decision until day three cost extra in 18 of the 64 settings with the cutter open. In the other 46, preserving the choice was free. These counts describe the grid. They do not estimate how often a real workshop should pay for flexibility.

## Four observations from the correctness review

These are **post-run deductions** from the [original records](results.json). The [observation tests](observations.test.mjs) check them separately from the [frozen predictions](predictions.json).

### 1. The promise determines whether timing breaks a guarantee

With three cuts available, the 468 first placements split into three groups. Each count compares the union of reachable pairs with the best single handoff.

| Full menu of all pairs | Individually reachable | Jointly retained | Starts |
| --- | ---: | ---: | ---: |
| Every pair kept open | All | All | 143 |
| Two distinct routes | 2 | 1 | 198 |
| One possible pair | 1 | 1 | 127 |

In **none** of the 468 starts could the workshop serve every pair individually yet fail to keep the entire general menu open. In all 198 cases where timing cost a choice, the two reachable pairs already formed a strict subset of that menu.

To see why, set aside starts that can leave a single strip. For first stock $u\le v$, neither strip equals $b$. An interior extraction leaves three pieces, so only end placements can yield a pair. Two distinct pairs require $b<u<v$. Since lengths are integers, $N=u+v-b\ge b+3$. Also $L\ge10$ gives $N\ge8-b$. Together these imply $N\ge6$, so the full menu includes at least three pairs.

Now promise only Symmetry and Contrast on the 12 m roll with a 2 m second order. Of the eleven starts, four can keep both, five rule out both, and the two balanced starts ($x=4,6$) can serve either separately yet cannot keep both. **Specify the choices the client reserves before testing whether a guarantee survives.**

### 2. A planner with fewer successes can add reachable orders

At five visits, Greedy solves 239 cases and Heuristic solves 151. They share 140 successes. Greedy alone solves 99, Heuristic alone solves 11, and their union covers $239+151-140=250$ of 258 feasible cases. At eight visits, Bounded and Heuristic together cover all 258 in the same sense.

Each union assumes a free, perfect choice of planner for each order. It is an upper bound for selecting one of those planners. A practical selector would need a rule and a budget of its own.

### 3. The last success can precede the last failure

| Planner | Maximum successes | First allowance reaching that total | Longest search ending in failure |
| --- | ---: | ---: | ---: |
| Greedy | 239 | 5 | 4 |
| Heuristic | 151 | 5 | 4 |
| Bounded | 257 | 8 | 9 |
| Exhaustive | 258 | 12 | 7 |

The 31-visit bound covers a full binary tree. All feasible orders in this collection are found by Exhaustive within twelve visits. Bounded reaches its maximum at eight, although a failed search can still take nine visits to finish. **The allowance sufficient to realize every success can differ from the allowance needed to finish every search.**

Only one feasible case ever separates the final coverage of Bounded and Exhaustive. It is the 3 + 5 m order $(1,1,3,3)$ above. The largest-first rule solves that case in five visits.

### 4. The last cut can matter even when it saves nothing on either settled order

Let $C=3+2s+2t$ be the cheapest way to carry a single strip forward and $P=3+p+\min(s+3t,4t)$ the cheapest way to prepare the requested pair early. Each individual exhibition costs $\min(C,P)$ with the cutter available and $P$ with it closed. Deferred choice costs $C$ when available and is impossible when closed. Writing $(z)_+=\max(0,z)$ gives

$$
\text{Premium for deferral}=(C-P)_+,\qquad
\text{Increase in settled cost on closure}=(P-C)_+.
$$

Of 64 fee combinations, 18 charge a premium for deferral, 39 make settled orders more expensive on closure, and seven tie. In the $18+7=25$ settings with $P\le C$, closing the cutter leaves the minimum cost of **each** named exhibition unchanged. It still eliminates deferred choice in all 64 settings.

> **An operation can have no measurable benefit for any settled objective and still be indispensable for preserving the freedom to choose between them.**

Here the measured benefit is a reduction in minimum cost for either of the two settled orders. **The value of a capability may reside in the decisions it allows us to postpone.**

## What this demonstrates

[The Observatory](../observatory/README.md) asks where an agent should direct its remaining resources. The Last Cut asks which decisions the user can still make when the agent has finished spending them.

Before acting, name the [choices the user has reserved](../../REFERENCE.md#2-preserve-future-freedom). Test each from the same proposed handoff. If a choice disappears, identify the earliest commitment that foreclosed it and the price of keeping it open. If the user has already decided, a cheaper specialized route may serve them better.

The demonstration assumes perfect measurement, no blade loss, known stock, deterministic operations and irreversible physical cuts. The planner comparison measures search visits. The fee model uses constructed costs. Neither measures human judgement, model intelligence or the value of an exhibition.

## Reproduce and audit

The [freeze manifest](freeze.sha256) covers the [protocol](PLAN.md), [predictions](predictions.json), [engine](silk.mjs), [collector](run.mjs) and [seal utility](lock.mjs). The [local seal](lock.json) records 2026-12-23 18:25:13.172 UTC. [Collection began](run-start.json) at 18:25:18.396 UTC. These are local records without third-party timestamp attestation.

The collector saved the [observations](results.json) before comparing them with the numeric forecast. The [receipt](receipt.json) records no forecast discrepancies. The [independent Python audit](verify.py) reconstructs handoffs from piece partitions, fits banners to stock, checks planner visits by branch address and derives prices separately. It also checks the recorded hashes and chronology.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/last-cut
```

For the commands below, run `cd demonstrations/last-cut` from the repository root first.

The [repository replay](../../scripts/replay.mjs) includes the collector check, both test suites, the independent audit and the comparison of the three generated pages. The [negative controls](test_verify.py) challenge altered records. The [engine tests](silk.test.mjs) check the workshop rules. Use `node pack.mjs --build` to regenerate the offline pages. For the optional [browser checks](check-pages.mjs), run `node check-pages.mjs` with local Playwright and Chromium. Set `PLAYWRIGHT_ENTRY` to the absolute module entry and `CHROME_PATH` to the browser executable if needed.

The browser suite checks [all 90 paths](check-handoffs.mjs) in each round, 360 previews, 720 tree states and 312 hypothetical destinations. It also compares [15,340 experiment settings](check-grid.mjs) and 63,970 handoff cells against the record on disk. The layout pass uses the fully rendered pages. The exhaustive handoff pass skips decorative swatch textures and checks the actual cut guides and shears on the canvas.
