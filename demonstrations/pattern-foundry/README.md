# The Pattern Foundry

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [01](../../research/conclusions/01-optimal-interfaces.md) · [09](../../research/conclusions/09-architecture-of-expression.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/pattern-foundry`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 02 · Creative Agency*

**[01 · The Workshop](index.html)** · **[02 · Universe of Possibilities](universe.html)** · [Frozen plan](PLAN.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py)

Give a designer four operations. Two brushes can each make exactly **2,517** patterns. Do they give the designer the same freedom?

Ask for an emblem and the symmetry brush offers **4.5 times** as many choices. Ask for a poster with room for type and the advantage reverses. Both brushes are deterministic. Both can eventually draw every design. **The architecture of the interface determines the cost of expressing a particular intention.**

## Try it

Open either HTML file locally. Each runs offline by itself. Keep them together to move between views.

1. In [The Workshop](index.html), leave the budget at four and press **Replay**. The emblem takes eight single strokes, four paired strokes or a switch followed by four pairs. Drag through the steps or return to **At budget**. The totals under the drawings always quote the full price of completing the target.
2. Select **Poster**. The same pairing that helped B now leaves four marks below the fold. Step past the budget and watch B clear them. Change the target, turn on **Pair edits** to edit opposite cells together, or toggle a single exception. The editor specifies the intention for free. Only the three construction programs spend the budget. A drawing that breaks the brief still gets a price. It is excluded from that brief’s coverage.
3. In [Universe of Possibilities](universe.html), alternate between A and B at four operations. The number stays fixed while the affordable region moves. Choose **Emblems** or **Posters** to see all 255 members of each brief. Select a pattern by pointer, arrow keys or number, then replay it in the Workshop. Links carry the pattern, budget, brush and applicable brief.
4. Try the five-operation example under **The value of mixing**. Watch C draw the two deliberate exceptions first. Its third operation switches brushes without changing a cell.

## Frozen comparison

The same ideal planner has a fresh budget for each known target. Each stroke costs one operation and toggles the selected cells simultaneously. All three systems start blank. A switch also costs one operation. The budget counts actions alone. Planning, identifying the target, reading the visible board and verification are free in this model.

| Architecture | Legal actions | All canvases at four | Emblems at four | Posters at four | Smaller brief count |
| --- | --- | ---: | ---: | ---: | ---: |
| A · Individual | Any one cell | 2,517 | 36 | 162 | 36 |
| B · Symmetry | Any opposite pair or one lower cell | 2,517 | 162 | 36 | 36 |
| C · Adaptive | Start in A, optionally pay one operation to enter B once | 2,909 | 92 | 162 | 92 |

The set of 65,536 canvases includes the blank. Each brief has 255 nonempty members. At four operations the three brief counts 36, 92 and 162 correspond to **14.1%, 36.1% and 63.5%**. The smallest budget covering every canvas is 16 for A and B, and 9 for C. For emblems the thresholds are 16, 8, 9. For posters they are 8, 16, 8.

**One success can hide lost choice.** At four, each brush can deliver *some* valid emblem and *some* valid poster. A test with just those two pass conditions gives every brush a perfect score. Asking for a particular design exposes which alternatives remain affordable.

**Which brush to build depends on the objective.** B wins for emblem coverage at four. A and C tie for posters. If we must commit to a brush before learning which of these two briefs will arrive, and value the smaller coverage, C wins with 92. These conclusions depend on the resource model. In particular, C has an extra action available and can compose two vocabularies. Equal numbers of operations need not have equal implementation, attention or encoding costs.

## Mathematical derivation

### 1. Price one exact intention

There are $2^{16}$ binary targets. Pair cell $i$ with cell $15-i$ in row-major order, for $i=0,\ldots,7$. Let $u_i$ and $l_i$ denote the target bits of the upper member and its opposite lower member. Define

$$
n=\sum_i (u_i+l_i),\qquad u=\sum_i u_i,\qquad
x=\sum_i [u_i\ne l_i],\qquad m=\sum_i [u_i+l_i>0].
$$

A repeated toggle cancels. Each stroke acts on a single opposite pair, so the local lower bounds add.

| Final pair (upper, lower) | A | B | Strokes if both vocabularies are available |
| --- | ---: | ---: | ---: |
| 00 | 0 | 0 | 0 |
| 01 | 1 | 1 | 1 |
| 10 | 1 | 2 | 1 |
| 11 | 2 | 1 | 1 |

- **A** requires one stroke per filled cell, giving $d_A=n$.
- **B** has only one way to change an upper cell. Pair stroke parity must equal $u_i$. That also leaves the lower cell at $u_i$, so the lower correction parity must equal $u_i\oplus l_i$. These strokes suffice and each odd parity needs at least one stroke. Thus $d_B=u+x$.
- **C** can stay in A for $n$ operations. A plan that switches needs at least one stroke per occupied pair plus the fee. Draw all singleton cells in A, switch once and draw every double in B. This attains the bound, giving $d_C=\min(n,1+m)$. All singleton strokes commute with the doubles on the other pairs.

The difference between choosing an entire brush and composing brushes matters. For `1111/0000/0000/0011` the two fixed costs are 6 and 6. Choosing a pure route would predict $\min(6,1+6)=6$. The legal mixed plan takes **5**.

### 2. Count which choices fit

For a target family $G$, brush $E$ and budget $b$, define

$$
\mathcal F_E(G,b)=\{g\in G:d_E(g)\le b\},\qquad
K_E=|\mathcal F_E(G,b)|,\qquad V_E=K_E/|G|.
$$

Two paths, or two ending modes, drawing the same canvas count once. This specializes [CAPE’s coverage model](../../FORMALISM.md#5-effective-intelligence) to a known goal, visible state, deterministic execution and a shortest-path lookup. In its notation $X=R=N$. The ideal planner realizes $Y=K$. This construction isolates the budget loss $R-K$ while assuming away the realization gap $K-Y$.

For **all canvases**, both A and B have a unique parity vector on 16 independent strokes. For B the inverse mapping is the upper bits and the mismatch bits proved above. Each vector of weight $k$ has minimum cost $k$. Thus

$$
K_A(b)=K_B(b)=\sum_{k=0}^{\min(16,b)}\binom{16}{k}.
$$

At four, $1+16+120+560+1820=2517$. The equality holds at every budget and says nothing about set identity.

For **C**, choose the $m$ occupied pairs. Each has three nonempty types. If $m<b$ all types fit. At $m=b$ only assignments with no doubles fit, two choices per pair. With out-of-range binomial coefficients and empty sums taken as zero,

$$
K_C(b)=\sum_{m=0}^{\min(8,b-1)}\binom{8}{m}3^m+\binom{8}{b}2^b.
$$

At four this gives $1+24+252+1512+1120=2909$. At nine every canvas fits.

### 3. Restrict the same graph to each brief

An **emblem** consists of $k\ge1$ full opposite pairs. Every remaining pair must be empty, so the entire mark survives a half turn. A single unmatched cell breaks that symmetry. A **poster** has $k\ge1$ upper singletons with the lower half empty at completion. Both families contain $2^8-1=255$ distinct targets. Identity is by cell arrangement. A rotation counts separately whenever it changes the canvas.

Write $S(t)=\sum_{k=1}^{\min(8,\lfloor t\rfloor)}\binom{8}{k}$, with $S(t)=0$ for $t<1$.

| Brief | Costs in A, B, C | Affordable counts in A, B, C |
| --- | --- | --- |
| Emblem | $2k,\ k,\ k+1$ | $S(b/2),\ S(b),\ S(b-1)$ |
| Poster | $k,\ 2k,\ k$ | $S(b),\ S(b/2),\ S(b)$ |

At $b=4$, $S(2)=8+28=36$, $S(3)=36+56=92$, $S(4)=92+70=162$. Their ratio $162/36=4.5$ reverses with the brief.

**A different guarantee would change the answer.** If the poster’s lower half had to stay blank after every operation, B could never take its first productive stroke. Its nonempty poster count would be zero at any budget. The frozen brief permits intermediate marks. The [Search Desk](../search-desk/README.md) explores why a correct final state can conceal earlier effects.

## After the freeze · Which choices differ?

The 6 / 6 / 5 example was predicted. We examined the intersections and the size of its family after the first run. The [post-run table](overlap.json) keeps these findings separate from the original forecast.

At four, A and B share only **1,075** of their 2,517 affordable patterns. Each has **1,442** choices the other lacks. C preserves every A choice and adds 392 available from B. At five, C reaches **420** patterns beyond both fixed sets. It also misses **1,736** that B reaches because switching costs an operation.

To derive the first appearance of the 420, let $d$ be the number of doubles and $p$ the number of upper singletons among the $m$ occupied pairs. The three costs become

$$
d_A=m+d,\qquad d_B=m+p,\qquad d_C=m+\min(1,d).
$$

C beats both fixed brushes within budget only if $m+1\le b$ and both $d$ and $p$ exceed $b-m$. Therefore $d,p\ge2$ and $m\ge4$, requiring $b\ge5$. At five we must have $m=4$, $d=p=2$. Choose four occupied pairs and designate two doubles. The other two are upper singletons. There are exactly

$$
\binom84\binom42=70\cdot6=420.
$$

More generally, the multiplicity of each triple $(m,d,p)$ is $\binom8m\binom md\binom{m-d}p$. The [independent overlap calculation](overlap.py) weights the 165 possible triples, tests the three inequalities and accumulates eight membership classes per budget. [The packer](pack.mjs) compares every class against direct graph membership across all 65,536 targets and all 17 budgets.

## After the freeze · Do the rankings hold across budgets?

The frozen plan specified the counting laws for all budgets and singled out four operations for comparison. During review we derived two further rankings from those laws and [checked them](foundry.test.mjs) against the [recorded curves](results.json) at every integer budget from 0 to 16.

**The advantage reverses with the brief at every budget from 1 through 15.** B offers more emblems and A offers more posters. In each case the leading brush reaches $S(b)$ choices and the other reaches $S(b/2)$. The count increases at each integer through eight, then stays at 255. For $1\le b\le15$, $\lfloor b/2\rfloor<\min(b,8)$, so the advantage is strict. At zero neither brush reaches a valid design. At sixteen both cover both briefs completely. The factor of 4.5 applies at four operations.

**C gives the best worst-case coverage from 3 through 15.** Suppose we commit to one brush before learning the brief and score it by the smaller of its two counts. A and B each score $S(b/2)$. C scores $\min(S(b-1),S(b))=S(b-1)$. Only for $3\le b\le15$ does $\min(b-1,8)$ exceed $\lfloor b/2\rfloor$. All three tie at budgets 0, 1, 2 and 16, with minimum counts of 0, 0, 8 and 255 respectively.

## What this demonstrates

The [CAPE Principle](../../README.md#the-cape-principle) calls for expressive freedom and predictable consequences. Here predictability stays perfect while affordable alternatives change. The full comparison shows why a tool designer should inspect **which** intentions a shortcut helps, what exceptions cost, and whether users can combine strategies.

This is a constructed example of opportunity. It measures neither artistic merit nor an actual agent’s ability to conceive, discover or select a plan. The two briefs deliberately favor different operations. Their prevalence in real work, the cost of finding a plan, and how much the environment shapes actual performance remain empirical questions.

## Audit and reproduction

The [freeze manifest](freeze.sha256) seals the protocol, predictions, graph, collector and lock code. The [lock](lock.json) records 2026-12-23 16:25:18.458 UTC. The [run start](run-start.json) follows at 16:25:22.407 UTC. The [receipt](receipt.json) records the result digest and zero forecast discrepancies. These are local timestamps and hashes with no external timestamp authority.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

The [collector](run.mjs) uses breadth-first search over [unit-cost transitions](foundry.mjs). A and B each visit 65,536 states, C visits 131,072 including its mode bit. It chooses the cheaper ending mode for each canvas and favors staying in A on ties. Search sees no forecast values. Each cost digest covers 65,536 one-byte distances in ascending mask order. Bit zero denotes the top-left cell.

The [Python verifier](verify.py) independently tries local action subsets and minimizes over possible handoff states for each pair. It combines eight pairs with a single shared switch charge. It reproduces every indexed cost digest, checks all 153 cumulative counts against binomial formulas, and checks the six examples, forecast and chronology. [Negative tests](test_verify.py) include a cost swap preserving the entire histogram. [Path tests](foundry.test.mjs) execute one shortest program per brush and target using separate transition checks.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/pattern-foundry
```

For the commands below, run `cd demonstrations/pattern-foundry` from the repository root first.

Use `node pack.mjs --build` to regenerate both self-contained pages. [Browser QA](check-pages.mjs) is optional and uses an existing Playwright installation and a local Chromium browser. Run `node check-pages.mjs` with Playwright available, or set `PLAYWRIGHT_ENTRY` to its module entry point and `CHROME_PATH` to a browser executable. The check uses an isolated offline browser, exercises both views at 19 widths and checks the map classifications for every brush, budget and scope.

The full map arranges patterns by upper byte across columns and the reversed lower byte down rows. Map numbers start at 1 for the blank. The two brief galleries use the upper byte as their number, 1 through 255. In each gallery the excluded blank is marked by a slash. The browser checks compare the displayed map with expected prices at three widths, exercise pointer and touch selection, and check the overlap headings and replay announcements. The [repository replay](../../scripts/replay.mjs) runs the computational checks without requiring a browser.
