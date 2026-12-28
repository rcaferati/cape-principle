# S14 · The Containment

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s14-containment` from the repository root. This uses the recorded inputs and checks the result offline.

[Compare three placements](index.html#replay) · [Inspect the last question](index.html?line=79080&b=10#inspection) · [Protocol](PROTOCOL.md) · [Frozen predictions](predictions.json) · [Results](results.json) · [Case study findings](../README.md)

**Sharing a rule reduced the work needed to predict its consequences and increased the reach of a mistake in that rule.** Both effects depended on which writers relied on it. At five writers, a mandatory shared check cut the worst-case inspection cost from ten questions to six. Allowing each writer an unknown way around that check raised the cost to eleven.

[Start with the stale reply](index.html?line=1700&t=2#replay). At tick one every design publishes the same obsolete result. At tick two the first child checks its own rule in the local design and refuses. In the other two designs the child consults the same faulty rule as the root. By the end of the replay the counts are **1, 121 and 121**. [Limit the shared defect to the root](index.html?line=1736#replay) and all three counts are **1**.

## What changed?

All three programs apply the same atomic schedule. A local callback uses its own rule. A guarded commit applies a shared rule. A pure proposal carries data to an executor that applies the shared rule and authorizes the write. The proposal itself has no write callback. Exclusive routing is an assumption in the runtime comparison. The inspection experiment explicitly relaxes it.

We varied the scope of the defect two ways.

- **One faulty rule.** Break one installed copy. Locally the affected site is the root, panel A, the screen listener or store 1. With a shared rule every caller sees the same mistake. This comparison deliberately changes how many writers are affected.
- **Same affected writers.** Give every design either a defect limited to the first site or the same defect at every site. Include correct, block-all and applicable value-only policies. All **29,464** comparisons with the local history agreed after removing the route label. This tests behavior at equal exposure. Proposal construction still adds work.

A correct rule with both mechanisms present met all obligations in **2,235 of 2,235** histories across the three placements. Turning off a mechanism can remove an update path. The obligation stays in force where the contract requires it. The score separates forbidden publications $H$ from missed requirements $M$. In the collision, a wrong write can breach both.

### One faulty rule with both mechanisms present

Each cell below gives the local result followed by the shared result. The gate and executor agreed. The links select the same input, order and switches across all three placements.

| Witness | Forbidden writes | Missing updates | Interaction | Deepest forbidden write | Checks | Publications |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Stale cascade, branching 3, depth 4](index.html?line=1700#replay) | 1 → 121 | 0 → 0 | 0 → 13 | 0 → 4 | 4 → 121 | 1 → 121 |
| [Shared register, ABab](index.html?line=2060&t=3#replay) | 1 → 2 | 0 → 1 | 1 → 2 | 1 → 1 | 4 → 4 | 4 → 4 |
| [Echo, eight ticks](index.html?line=2540&t=2#replay) | 0 → 4 | 0 → 0 | 0 → 4 | none → 7 | 2 → 8 | 1 → 8 |
| [Five stores, two equal values](index.html?line=22340&t=2#replay) | 2 → 10 | 0 → 0 | 2 → 10 | 0 → 0 | 20 → 20 | 12 → 20 |

Interaction is $H_{AB}-H_A-H_B+H_0$. In the largest cascade the shared counts are $121-108-81+81=13$. The two edges jointly expose the subtree rooted at node 4. The local counts are $1-1-1+1=0$. In the feedback case only duplicate storage saves count toward harm. The shared defect also leaves a notification pending at tick eight. The finite run establishes no measured duration beyond that point.

### How the cost grows

- At branching factor three and depths zero through four, one faulty root produced **1, 1, 1, 1, 1** stale writes. One faulty shared rule produced **1, 4, 13, 40, 121**. The local check count rose from one to four, then stayed there. The shared check count tracked every visited record.
- With one through five stores and equal values, harm and interaction both stayed at **2** for one faulty store. A faulty shared rule produced **2, 4, 6, 8, 10** for both measures. These counts held in every tested order. Each additional store added four checks under either placement. The harm here grew across destinations while its causal depth stayed zero.
- [Correct rules at five stores](index.html?line=22328#replay) used twenty checks for ten required publications. The executor also handled twenty proposals. [Block everything](index.html?line=22364#replay) missed ten saves. [Compare value alone](index.html?line=22376#replay) missed five. Two revisions carrying 7 are separate user actions. A [fresh cascade](index.html?line=1748#replay) likewise requires all 121 publications. [Blocking it](index.html?line=1784#replay) misses all 121.

These are operation counts. There is no conversion from proposals, checks or publications to elapsed time. Open **Compare work and all four conditions** in the replay to inspect dispatches, deadlines, pending events and the four harm counts at any setting.

## What can the reviewer guarantee?

This is a separate prediction problem using the proposed delayed floor from [S12](../../s12-local-change/evidence/README.md) and the question model from [S13](../../s13-breaking-point/evidence/README.md). The owner always writes revision 1 and closes the old route. A reviewer must decide whether every insertion of that owner among the ordered callbacks avoids even a temporary stale write. Each question reveals one previously unknown bit. Computation is free, no guesses are allowed, and there is no access to the actual trace when deciding.

| Public assumptions | Worst case for $k>0$ | Measured questions for $k=0,1,2,3,4,5$ |
| --- | ---: | --- |
| All checks trusted, no bypass, any placement | 0 | 0, 0, 0, 0, 0, 0 |
| Local correctness unknown | $2k$ | 0, 2, 4, 6, 8, 10 |
| One shared check, correctness unknown, mandatory | $k+1$ | 0, 2, 3, 4, 5, 6 |
| Shared check known defective, mandatory | $k$ | 0, 1, 2, 3, 4, 5 |
| Shared check trusted, unknown bypasses | $2k$ | 0, 2, 4, 6, 8, 10 |
| Shared correctness and bypasses unknown | $2k+1$ | 0, 3, 5, 7, 9, 11 |

The mandatory shared rule saves $k-1$ questions relative to independent local checks of unknown correctness. After the first writer the marginal cost falls from two questions to one. Unknown bypasses restore two per writer. An unknown shared rule then adds one more question overall. A known defective rule is cheap to reason about precisely because its failure is certain whenever a stale reply is routed before the owner. Inspection cost alone cannot establish safety.

### Two indistinguishable worlds

Open [world 63 with ten answers](index.html?line=79080&b=10#inspection) and [world 1087 with the same ten answers](index.html?line=85224&b=10#inspection). All five routes are on, the shared rule is good, and the first four writers cannot bypass it. Only the bypass bit for writer 5 differs. Increase the budget to eleven. In one world every order passes. In the other, writer 5 can publish revision 0 before the owner overwrites it. The two final cache values agree.

A particular pair exposes the limit of the displayed question order. A lower bound for *every* order needs a separate argument.

### Independent lower bound

Let $R_i$ indicate a route, $G_i$ a good local rule, $G$ a good shared rule and $B_i$ a bypass. The schedule with the owner last exposes every routed unsafe writer. Define $A=\prod_i(1-R_i)$ and $Q=\prod_i(1-R_i B_i)$. The following pass functions are already multilinear.

| Context | Pass function |
| --- | --- |
| Unknown local checks | $\prod_i[1-R_i(1-G_i)]$ |
| Unknown mandatory shared rule | $A+G(1-A)$ |
| Known defective mandatory rule | $A$ |
| Trusted rule, unknown bypasses | $Q$ |
| Unknown rule and bypasses | $A+G(Q-A)$ |

For $k>0$, each function has a nonzero coefficient on the product of **all** its unknown bits. Each accepting leaf in a decision tree of depth $d$ is a product of at most $d$ literals. Adding those leaf indicators represents the same Boolean function. The unique multilinear representation therefore has degree at most $d$. The full-degree term forces a worst case as deep as the number of bits. Asking all bits attains the bound. Trusted mandatory rules and zero writers give constant verdicts.

The scorer computed optimal trees directly from recorded labels by dynamic programming over ternary assignments. The verifier separately partitioned sets of worlds, checked every selected question including tie breaks, and calculated the top coefficient from the truth tables by alternating sums. These checks use no predicted depth as an input.

## Record and reproduction

The [portable check](../README.md) verifies the saved traces. From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S14 --native` to rebuild the fixtures and compare all three outputs.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S14 --browser`.

The [protocol](PROTOCOL.md) and [22 predictions](predictions.json) were sealed before implementation. The [execution manifest](freeze.sha256) then sealed the engines, compiler references, generator, scoring, independent checks and corruption tests before the first scored case. All 22 matched. These are related deductions in a finite model. The hashes record local commitments without an external timestamp.

| Artifact | SHA-256 |
| --- | --- |
| [Forecast manifest](forecast.sha256) | `58f16085af9aa01c15be18f8bb6fde634933f38225539c7a1f2edb85749f4f43` |
| [Execution manifest](freeze.sha256) | `9389be42f67eac27cb57af5523c48842f7ede01d7e0adfe8d6a1544976a4d1ab` |
| [Results](results.json) | `bcf6b028e395b5509e1e87792cac2768c799bd416afbe28427b213a03fdbb277` |

Per language there were **110,184 histories and 1,306,680 ticks**. Runtime cases comprise 1,800 cascades, 720 collisions, 216 feedback runs and 50,400 store runs, giving 13,284 four-arm contrasts. The remaining 57,048 cache schedules cover 10,122 worlds in 72 public contexts. Store orders preserve listener order and repeat the same word for both rounds. Cache histories enumerate all owner gaps for fixed callback order. The earlier studies contain additional grids outside these selected replays.

The [inputs](cases.txt) and raw [JavaScript](traces/js.txt), [TypeScript](traces/ts.txt) and [Koka](traces/kk.txt) histories use matching one-based line numbers. The [TypeScript source](replay.ts) produces the [erased JavaScript](traces/erased.mjs) and [strictly compiled twin](traces/compiled.mjs). [Koka](replay.kk) is separately implemented and compiled to a native executable. All three traces matched exactly. One [scorer](score.mjs) analyzed their common output. The [Python verifier](verify.py) reconstructed it independently.

For the first 53,136 lines, each results row contains H, M, harm depth, first breach, dispatches, checks, proposals, publications, pending and interaction in that order. Depth −1 means no forbidden write. First breach zero means none. Table start indices are zero-based and each path encodes question indices as hexadecimal digits. Open [the offline replay](index.html) directly with its sibling files present. It needs no server.

The rebuild reproduced the archive byte for byte. [Six corruption tests](test_verify.py) include forged events shared by the three languages and the display, and jointly altered verdicts. The [offline page audit](check-page.mjs) checked diagram classifications for every runtime history, 19 interactive replays, 444 inspection prefixes, linked cases, forecast rows and four widths from 320 to 1,440 pixels.

## Implication for CAPE

A useful boundary makes it possible to establish which actions must pass through it. S14 shows why that evidence matters. Sharing one decision can shrink the set of facts needed to predict a consequence, even while widening the effect of getting that decision wrong. Independent downstream checks can arrest a failure. A pure proposal preserves exactly the protection its executor actually enforces in these runs.

This concludes the [seven deterministic studies](../../../README.md#side-effects). The model assigns no probabilities to local and shared mistakes. It leaves the cost of proving exclusive routing in real software, the effect on actual coding agents and the relative merits of languages open. No model sessions or paid services were used as experimental subjects.
