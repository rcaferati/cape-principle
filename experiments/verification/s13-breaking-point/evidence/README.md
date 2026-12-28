# S13 · The Breaking Point

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s13-breaking-point` from the repository root. This uses the recorded inputs and checks the result offline.

[Explore the budget](index.html#overview) · [Replay the last two cases](index.html?line=28&b=9&x=511#tree) · [Try another order](index.html#challenge) · [Boundary map](index.html#boundary) · [Frozen protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Results](results.json)

**For five coupled writers, every verdict had a proof of at most five facts. Guaranteeing a correct verdict required ten questions.** A reviewer could choose what to ask next after every answer. Even with that freedom, nine questions left two cases indistinguishable in the selected tree.

[S12](../../s12-local-change/evidence/README.md) asked how little evidence could justify a particular verdict. S13 asks how many questions suffice to find decisive evidence when the active configuration is hidden. For the proposed cache rule, each extra writer that could reach the protected key added two questions to the worst case. Four additional private writers or unrelated modules added none.

## The last question

Open [case 511 at nine questions](index.html?line=28&b=9&x=511#tree). Toggle the recorded pass and failure. The first nine answers agree. All five routes are enabled, and writers 1 through 4 check the requested revision. The reviewer has yet to ask about guard 5.

| Last answer | All-schedules verdict | S12 minimum proof | Questions along this path |
| --- | --- | ---: | ---: |
| [Guard 5 on, case 1023](index.html?line=28&b=10&x=1023#tree) | Pass | 5 | 10 |
| [Guard 5 off, case 511](index.html?line=28&b=10&x=511#tree) | Fail | 2 | 10 |

In the [failing S12 replay](../../s12-local-change/evidence/index.html?line=40242#replay), writer 5 saves revision 0 before the owner publishes revision 1. The final cache looks correct. The temporary stale write violates the contract. Route 5 on and guard 5 off establish failure on their own. This particular tree needed eight other answers before completing that two-fact proof. A tree starting at writer 5 would find this failure earlier, so this pair alone cannot prove a bound against every strategy.

## Why the bound is exact

The reviewer knows the public structure, the cache rule and the verdict for each possible configuration. The hidden choice is which configuration is active. A question reveals precisely one route or guard setting. There is no charge for computation. The reviewer cannot observe a trace or ask a summary question. The original and proposed programs are separate public contexts.

The proposed rule delays protection until the owner publishes the fresh result. Each coupled writer $i$ is safe if its route $R_i$ is off or its guard $G_i$ is on. Every exposed writer can publish stale data under the legal schedule with the owner last. The required private and owner writes always arrive in S12. With $K$ the publicly known set of coupled writers and $k=|K|$, the verdict is

$$
V(x)=\bigwedge_{i\in K}(\neg R_i\lor G_i).
$$

**Upper bound.** Check one writer at a time. If its route is off, skip the guard. Otherwise inspect the guard and reject immediately if it is off. Accept after every writer has been cleared. This uses at most $2k$ questions. The [interactive tree](index.html?line=28&b=10#tree) lets you follow both branches at each step and expand the full tree of 125 nodes and 63 leaves at five writers.

**Lower bound.** Try [asking in a different order](index.html?line=28&b=9#challenge). The answering strategy below works even when each new question depends on the complete answer history.

| First question about a connected writer | First answer | If asked, answer to the other question |
| --- | --- | --- |
| Route enabled? | On | Guard on |
| Guard active? | Off | Route off |

The first answer keeps exposure possible. The second safely clears that pair. Answers about other modules can always be off. No answer is ever revised. As long as one coupled pair is incomplete, all unfinished pairs can be completed safely, or one incomplete pair can be made unsafe. Both completions respect every answer already given. Fewer than $2k$ questions must leave at least one such pair. This argument supplies consistent hidden configurations for any deterministic choice of question order.

$$
\boxed{D(k)=2k}
$$

For the original rule, immediate protection prevents every stale write regardless of the hidden settings. Its depth is zero, as is the proposed depth at zero writers. U and P retain one coupled writer as modules are added. Their proposed depth stays at two.

### Where does the guarantee break?

For budget $B$ a guaranteed decision becomes impossible at the first tested $k$ with $D(k)>B$. Equality is sufficient. On this domain the first crossing is $\lfloor B/2\rfloor+1$ if that size is at most five.

| Questions allowed | First crossing | All coupled sizes over budget | Persists through five? |
| ---: | ---: | --- | --- |
| 0–1 | 1 | 1–5 | Yes |
| 2–3 | 2 | 2–5 | Yes |
| 4–5 | 3 | 3–5 | Yes |
| 6–7 | 4 | 4–5 | Yes |
| 8–9 | 5 | 5 | Yes |
| 10 | None | None | No crossing |

The [full records](results.json) retain every interval and a separate persistence flag for each budget and version. No original-rule budget crossed. All 28 tables passed the initial identifiability check. A conflict with every answer known would indicate missing information, a different failure from running out of questions.

## How many decisions can the budget buy?

Each row below uses the same 1,024 configurations with five coupled writers and the proposed rule. A case counts as decided only once every compatible configuration has the same verdict. A short enough proof may exist before the reviewer has discovered it. Counts are unweighted and imply no production frequencies.

| Budget | S12 proof fits | Passes found | Failures found | Open | Best fixed set, open¹ |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 0 | 1,024 | 1,024 |
| 1 | 0 | 0 | 0 | 1,024 | 1,024 |
| 2 | 781 | 0 | 256 | 768 | 768 |
| 3 | 781 | 0 | 384 | 640 | 768 |
| 4 | 781 | 0 | 512 | 512 | 576 |
| [5](index.html?line=28&b=5#overview) | 1,024 | 32 | 608 | 384 | 576 |
| 6 | 1,024 | 112 | 688 | 224 | 432 |
| 7 | 1,024 | 192 | 744 | 88 | 432 |
| 8 | 1,024 | 232 | 772 | 20 | 324 |
| [9](index.html?line=28&b=9#overview) | 1,024 | 242 | 780 | 2 | 162 |
| [10](index.html?line=28&b=10#overview) | 1,024 | 243 | 781 | 0 | 0 |

¹ The frozen fixed-set comparison was at nine questions. The complete fixed-set column and optimization of partial coverage are follow-ups. Pass and failure counts describe the frozen, lowest-bit-first minimax tree.

**Why nine fixed questions leave 162 open.** Every fixed list omits one bit. Its partner has one setting that makes the omitted answer decisive. The other four writers must each be safe, with three possible settings apiece. Both values of the omitted bit remain possible. That gives $2\times3^4=162$ configurations for every possible omission. The adaptive reviewer skipped guards on closed routes and left only two cases open. Both strategies still need ten questions to guarantee a decision.

### Follow-up outside the frozen score

Could another tree leave fewer than 384 open at budget five? The [separate coverage audit](analysis.py) optimizes each budget independently. For a compatible set $S$ and $b$ remaining questions, let $U(S,b)$ count the fewest configurations that must remain undecided. It is zero on a uniform set and $|S|$ on a mixed set at zero budget. Otherwise

$$
U(S,b)=\min_i\left[U(S_{i=0},b-1)+U(S_{i=1},b-1)\right].
$$

Both branches contribute to coverage because they contain disjoint configurations. The frozen depth calculation instead takes the larger branch cost. For **this five-writer table**, the frozen tree attained maximum coverage at every tested budget. At five questions no adaptive strategy can decide more than 640 cases. At nine the best adaptive strategy leaves 2 open compared with 162 for a fixed list, an 81-fold difference in the unresolved count. At seven, the absolute gain is largest at 344 additional decisions.

**Implication for CAPE.** The same facts can support very different outcomes under a limited budget depending on when the reviewer may choose the next question. Proof size, the work of finding the proof, and the guarantee for all cases measure different properties. These results apply to individual route and guard questions. S12's [owner-last check](../../s12-local-change/evidence/README.md#access-to-a-trace-changes-the-question) can expose every failure if execution and trace inspection are allowed. The bounds do not estimate agent intelligence, token use or language quality.

## Reproduction and independent verification

**All 29 frozen predictions matched.** These were deductions using previously observed S12 results. The first local seal fixed the protocol and predictions before writing the scored programs. The second included the solvers, grid, compiler identifiers, scorer, S12 records, verifier and corruption tests before execution. The hashes are local integrity records without an external timestamp.

| Record | SHA-256 |
| --- | --- |
| [Forecast manifest](forecast.sha256) | `9f76b761d25812220b3f47791e3f8b6330a98b375a9bb2f18b8017668a20ce75` |
| [Execution manifest](freeze.sha256) | `e5ebcc1c76d628605f6915537d4d99218d774d26284b0a19e8043575c1b5d2b3` |
| [Results](results.json) | `9b40b9f5a84084af214d3b2b31b80ffdf0a880c319211a2b5f1a53f3a5040569` |

- The [grid](grid.mjs) reuses the independently rechecked S12 archive. The [28 solver inputs](cases.txt) include labels in ascending configuration order, with no certificate hints. Each language independently executes the search on every public table. [Erased JavaScript](traces/erased.mjs) and [strict TypeScript](replay.ts) share one source with equal normalized compiler output. [Native Koka](replay.kk) implements the search separately.
- Each solver computes the minimum worst-case remaining questions at **398,540 partial states** across the tables, including states unreachable from the selected root. At a mixed state it minimizes one plus the greater of the two child depths. Ties go to the smallest bit number. The [scorer](score.mjs) replayed 8,170 configuration paths across both versions. Compare [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt) by one-based input line. The [protocol](PROTOCOL.md) defines the two-character state records.
- The [independent Python verifier](verify.py) derives the residual cost from the unresolved writer pairs and checks uniformity against sets of compatible labels. It explores every reachable adversary state and available next question, partitions the decision tree, and checks each budget, witness, boundary and the [offline payload](data.js). Seven [test methods](test_verify.py) cover inconsistent facts, nonpersistent crossings, shared corruption across language outputs, erroneous choices and altered scores. A fresh build reproduced the archive byte for byte.
- [Browser tests](check-page.mjs) covered ten widths from 320 to 1,440 pixels, all 308 table and budget combinations, 396 replay checks, 63 adversary states, five exports and all forecast rows. The [follow-up chart data](coverage.js) is checked separately. All work ran locally with no paid calls, live agents in the experiment or production data.

Use the [portable verification command](../README.md) from the repository root to check the saved traces.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S13 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S13 --browser`.

Next, [S14 · The Containment](../../s14-containment/README.md) asks whether moving the guard changes the cost of prediction while preserving every required update.
