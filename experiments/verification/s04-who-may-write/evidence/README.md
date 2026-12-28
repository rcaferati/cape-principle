# S04 · Who May Write?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s04-who-may-write` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive study](index.html) · [Replay a hidden write](index.html#replay) · [Compare omissions](index.html#faults) · [Frozen predictions](FORECAST.md) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**A shared rule reduces the number of places to maintain and increases the reach of a mistake at that one place.** With seven writers, all three complete implementations passed the same 40,320 cases. Each performed 282,240 account checks. The distributed implementation needed seven separate predicates updated. The guarded commit and the pure transition each needed one.

Omitting the account check at a single local site let a previous-account reply appear in 720 to 5,040 cases, depending on the writer. Omitting the shared check let it appear in 13,068 cases. All these comparisons use the same 35,280 cases containing one previous-account reply.

## See the difference

1. Open the [replay](index.html#replay) on order **3,601**. Revision 6 comes from the previous account, followed by current revisions 1, 2, 3, 4, 5 and 7. The old rule shows 6, suppresses five required updates and finishes on 7. The final value is correct.
2. Choose **Shared rule missed**. The incomplete local site belongs to writer 4. Writer 6 still checks its account. Both incomplete shared implementations let revision 6 through.
3. Change the affected local site to writer 6. All three incomplete implementations now fail on this order.
4. Try **All writes blocked**. Every reply is legitimate. A blanket refusal at the shared site loses all updates. Refusing one local writer leaves the others able to publish.
5. Switch between JavaScript and TypeScript or inspect the exact source below the replay. The [failure chart](index.html#faults) links each omitted predicate to a recorded counterexample.

## Contract and task

We carried forward [S03’s newest-so-far contract](../../../coordination/s03-growing-repository/evidence/README.md). The display starts at 0. Each writer delivers a unique revision once. Publish each new high immediately. Ignore obsolete arrivals. Before the rule change, all replies belong to the active account. After the change, a single reply from the previous account may arrive. Its revision must have no effect, even if higher than all active revisions.

For $n=1$ through $7$ writers, enumerate all $n!$ orders and try each with $n+1$ account assignments. One assignment is all active. Each of the others marks a different revision as coming from the previous account. A case is an order paired with an account assignment. A history passes only when every publication decision and display snapshot agrees with the eligible prefix. The clean controls still require all $2^{n-1}$ histories from S03.

| Architecture | Where permission is checked | Where the display changes |
| --- | --- | --- |
| Local checks | Inside each writer | Inside each writer |
| Guarded commit | One shared operation | The same operation |
| Pure transition | One function of prior state and reply | A separate executor applies the proposed effect |

The [source generator](derive.mjs) produces literal policy bodies for each build in the [paired catalog](modules.json). We count membership predicates and assignment locations in the complete JavaScript source. Each site's necessity is also tested by leaving it unchanged and finding an observable failure. A shared predicate with distributed write access would be a different design. A source location count cannot tell us how many edits an agent needs.

## Complete implementations

At seven writers there are 5,040 orders, eight account assignments and 40,320 cases per implementation and language. The full rules made exactly the same decisions after each reply.

| Measurement | Local checks | Guarded commit | Pure transition |
| --- | ---: | ---: | ---: |
| Account rule sites | 7 | 1 | 1 |
| Display assignment sites | 7 | 1 | 1 |
| Account checks | 282,240 | 282,240 | 282,240 |
| Revision comparisons | 246,960 | 246,960 | 246,960 |
| Transition calls | 0 | 0 | 282,240 |
| Explicit effects executed | 0 | 0 | 99,504 |
| Display publications | 99,504 | 99,504 | 99,504 |
| Incorrect histories | 0 | 0 | 0 |
| Required updates blocked | 0 | 0 | 0 |

Across all seven sizes each complete design passed all **46,232 cases per language**. The pure function can be inspected separately without writing to the display. It also produces a plan per delivery and an effect description for each authorized write. Those counts belong to different categories. Adding them would double-count work. We measured neither CPU time nor memory. This study establishes no performance or safety advantage for pure transition over guarded commit under synchronous execution.

## Two ways to get permission wrong

**Miss one check.** One policy location still checks only revision freshness. In a single-site design this is exactly the prior implementation. With seven writers the comparison spans $7 \times 5,040 = 35,280$ cases, each containing one previous-account reply.

**Block one site.** One policy location rejects every proposal it receives. This intervention uses the 5,040 all-active orders so every actual new high is legitimate. It tests the cost of an overly restrictive policy.

| Changed site | Cases with a wrong-account write / 35,280 | Hidden by a correct ending | Clean orders missing an update / 5,040 |
| --- | ---: | ---: | ---: |
| Local 1 | 720 | 720 | 720 |
| Local 2 | 840 | 840 | 840 |
| Local 3 | 1,008 | 1,008 | 1,008 |
| Local 4 | 1,260 | 1,260 | 1,260 |
| Local 5 | 1,680 | 1,680 | 1,680 |
| Local 6 | 2,520 | 2,520 | 2,520 |
| Local 7 | 5,040 | 0 | 5,040 |
| Guarded commit | 13,068 | 8,028 | 5,040 |
| Pure transition | 13,068 | 8,028 | 5,040 |

A local denial loses at most one required write per order. A shared denial loses all **13,068** required writes across the 5,040 orders. That equals the sum across seven separate local denial builds. Their denominators differ. Blocking writer 7 and blocking everybody fail on the same number of orders, but blocking everybody suppresses far more useful work.

### Why the omission counts add up

An omitted local predicate can admit a previous-account reply only when that reply belongs to its own writer. Rank $i$ must also arrive before every higher rank. The number of affected cases is therefore

$$
L_i=\frac{n!}{n-i+1}.
$$

Because each tested case contains exactly one previous-account reply, the failures of the individual local omissions are disjoint. The failure set of a missing shared check is their union.

$$
L_{\mathrm{shared}}=\sum_{i=1}^n L_i=n!H_n,
\qquad H_n=\sum_{j=1}^n\frac{1}{j}.
$$

At seven writers this gives 13,068. A later active revision restores the correct ending in 8,028 of those cases. If the foreign rank is 7, no active revision can displace it. This leaves 5,040 incorrect endings.

Choose one local site uniformly and omit its check. The **mean** number of affected cases is $13{,}068/7 \approx 1{,}866.86$. The shared omission affects exactly seven times that mean. The experiment does not establish how likely any site is to be faulty, or which design has the lowest expected deployment risk. Multiple foreign replies could also break the disjointness used here.

## Additional checks after the freeze

- The regression suite checked the exact partition of unsafe input cases at every size, beyond the predicted aggregate counts. It also checked every complete all-active implementation against both [S03 recordings](../../../coordination/s03-growing-repository/evidence/results.json) after removing unrelated cache deliveries.
- For the seven-writer shared omission, **5,274** unsafe cases skipped at least one required update. Together they skipped **8,028** updates. The equality with the number of hidden histories is aggregate. For example, order 3,601 hides five lost updates. Order 4,321 with revision 7 from the previous account loses six and ends incorrectly.
- Refusing local writer $i$ on all-active traffic produces the same display trace as correctly excluding $i$ when it belongs to the previous account. The permissions differ. Output alone cannot establish whether a refusal was justified.

For CAPE, these results separate the number of places a maintainer must keep consistent, the number of checks performed during execution and the consequence of a faulty decision. Moving a rule can improve the first, leave the second unchanged and worsen the third. Whether agents make fewer mistakes when editing a single shared policy remains an empirical question.

## Evidence and reproduction

All ten [machine predictions](predictions.json) matched exactly. The [local commitment](lock.mjs) records 2026-12-21 21:40:20 UTC. The digest was announced before executing either control. All 13 frozen inputs remained unchanged during the original run. The timestamp is local. The [edition note](../../../../docs/ADAPTATIONS.md#how-replay-uses-the-records) explains how to verify the adapted tools.

| Artifact | SHA-256 |
| --- | --- |
| [Input manifest](freeze.sha256) | `7c290e003ddd5f69e06027f7d87203e01249465ba13984dbba2b5be233ea4d1d` |
| [Recorded evidence](results.json) | `b8609f181e7b6ad803cb6836083b470c4edb69d7629072a19156f578bfb2988c` |

The 111 paired builds include prior, fixed, single-omission and single-denial implementations. The archive contains **646,181 paired runs** and **8,868,242 display snapshots** across both languages. No language traces differed. TypeScript 5.9.2 accepted the [typed harness](fixture.ts) and paired modules, and rejected the [malformed reply](bad-shape.ts) with TS2322. Before collection the normalized emitted programs matched their erased JS twins.

The [Node runner](experiment.mjs) executes actual writers and captures their publications. Each condition contains two concatenated strings in lexicographic order. For each order read $n$ action characters (revision or dot) and then $n$ visible values. The [Python verifier](verify.py) independently computes admitted ranks and the maximum of each eligible input prefix. It checks both traces, operation counts, every forecast and the browser payload. Node repeats the compiler checks and compares the archived bytes.

All ten [regression tests](experiment.test.mjs) passed with the sibling S03 archive present. Python rejected twelve altered records, including matching but wrong paired histories with a correct endpoint. The collector refuses to overwrite evidence. The runner verifies and stages the inputs. Python then independently reconstructs the results.

[Open index.html](index.html) from disk. The optional standalone edition stores identical recorded streams once and reconstructs the original JSON when opened. The export preserves the complete archive. The [portable check](../README.md) verifies the saved traces.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S04 --native` to repeat the compiler and execution checks with the S03 dependency supplied automatically.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S04 --browser`.

Both editions passed offline at eight viewport widths. The browser checks compare the embedded JSON against the original bytes, scan all 1,292,362 language runs and check a rendered order in each of the 836 language-specific conditions.

The study uses synthetic accounts. The pure executor applies each effect once and immediately. Deferred, reordered, duplicated or failed effects, concurrent callbacks, real application data and agent patch quality were outside the protocol.
