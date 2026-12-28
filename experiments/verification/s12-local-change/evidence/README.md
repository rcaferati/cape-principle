# S12 · The Local Change

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/verification/s12-local-change` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive review](index.html#review) · [Compare proof sizes](index.html#comparison) · [Replay a violation](index.html?line=40242#replay) · [Frozen protocol](PROTOCOL.md) · [Predictions](predictions.json) · [Results](results.json) · [Case Study 2](../README.md)

**One fact was enough to prove the change safe when only one writer could reach the protected cache. Five writers with access required five facts.** Four extra modules that handled another event or wrote only to private keys left the minimum at one. Every failure could be demonstrated with two facts about one writer.

This measures the size of the shortest sufficient explanation for a particular configuration. A reviewer who does not know where to look may need to ask more questions to find it.

## Try the review

1. Open the [five-writer case](index.html?line=46385#review) and choose **Ask four guards**. The first four guards are on. Of the 64 configurations still consistent with those answers, 48 pass every order and 16 fail at least one. No probability distribution is assumed.
2. In the answer key, **Load this case** switches to a counterexample with those same four answers. The nearest one changes just guard 5. The review verdict flips even though none of your answers changed.
3. Alternatively, raise the budget to five and ask about guard 5 in the original case. Its positive answer settles the verdict. Try asking about five routes instead in the same configuration. Learning that all five are on still leaves every guard unknown.
4. Choose **Try a hidden case** to withhold the case, proof and replay. The practice sequence is repeatable. Each question reveals one answer. Lowering the budget drops the latest answers. Clearing answers starts the review over. This is an unscored teaching exercise.

## The edit and its consequences

The user requests revision 1. A queue already holds old replies carrying revision 0. The original rule blocks old replies at edit time. The proposed rule delays that check until the owner saves revision 1. Each writer may have a guard that already knows which revision the user wants.

The contract forbids **any** protected write of revision 0 after the edit. It requires the fresh result and every routed private update exactly once by slot six. Private keys still want revision 0. The FIFO order of module positions is fixed. At size $n$, the owner may arrive after any $g$ positions from 0 to $n$. An edit must pass all $n+1$ legal schedules.

Consider five writers with all routes enabled and only guard 5 off. The first four guards stop their old replies in both versions.

| Fresh result | Slot 5 under proposed rule | Slot 6 under proposed rule | Final revision | Schedule verdict |
| --- | --- | --- | ---: | --- |
| [Arrives fifth](index.html?line=40240#replay) | Owner saves 1 | Cache blocks writer 5 | 1 | Pass |
| [Arrives sixth](index.html?line=40242#replay) | Writer 5 saves 0 | Owner saves 1 | 1 | Fail |

The original cache blocks the old reply in both schedules. Across **23,193 matched schedule pairs**, the final protected revisions always agreed, and both versions completed every required update. Yet the proposed rule produced 7,773 forbidden writes in 6,553 histories. A test checking only the final value would have detected none of those violations.

## What changed the proof size?

A reviewer knows the architecture. Each module has two hidden facts, its route $R_i$ and its guard $G_i$. One question reveals one bit. There are no aggregate questions and the reviewer cannot see a test trace. Every combination of the bits is legal.

| Five modules, ten hidden facts each design | Passing cases | Minimum facts for approval | Failing cases | Minimum facts for rejection |
| --- | ---: | ---: | ---: | ---: |
| [One protected writer, four unrelated modules](index.html?line=21809#proof) | 768 | 1 | 256 | 2 |
| [One protected writer, four private writers](index.html?line=34097#proof) | 768 | 1 | 256 | 2 |
| [Five protected writers](index.html?line=46385#proof) | 243 | 5 | 781 | 2 |

At five modules the private writers performed 12,288 required saves across the proposed schedules. Every matched unrelated and private configuration had the same verdict and minimum proof size. With all five connected, the proposed version produced 3,840 forbidden saves. These are counts over an exhaustive grid, not estimates of production frequencies.

### A certificate and its lower bound

For a public structure let $V(x)$ be the verdict across all schedules for hidden configuration $x$. A set of answered questions $Q$ is sufficient if every configuration agreeing on those answers has the same verdict. Its smallest possible size is

$$
C(x)=\min_Q\left\{|Q|:\ \forall y,\ y|_Q=x|_Q\ \Rightarrow\ V(y)=V(x)\right\}.
$$

For the proposed rule let $K$ be the writers that can reach the protected key, and $k=|K|$. Since the owner can arrive last, each routed and unguarded writer in $K$ can publish an old reply. A closed route or an active guard prevents that writer from violating the contract in every order. The recorded truth table satisfies

$$
V(x)=\bigwedge_{i\in K}(\neg R_i\lor G_i),\qquad
C(x)=\begin{cases}k & V(x)=1,\\2 & V(x)=0.\end{cases}
$$

**Approval.** Give one protective fact per connected writer. Any set smaller than $k$ leaves at least one connected writer completely unexamined. Set that writer's route on and its guard off. All supplied answers still hold, but the owner-last schedule now fails.

**Rejection.** Give an enabled route and an absent guard for the same connected writer. With only one answer, every writer can still be made safe by closing a route or turning on a guard without changing that answer.

**Controls.** With zero writers the proposed rule passes with no questions. The original rule always passes without inspecting hidden settings because the cache blocks every old protected reply immediately. This proof relies on the publicly known rule being correct.

There are $3^k4^{n-k}$ passing configurations. Each connected writer has three safe settings, and each remaining module has four settings. The lower bounds hold separately for each instance. The scorer computed proofs from the recorded verdicts without using these formulas.

## Follow-up findings outside the frozen score

The [additional audit](analysis.py) checks two implications that matter for CAPE. They add no points to the 23 predictions.

### Identical execution can require different evidence

In case 682 every route is off and every guard is on. Compare [four private writers](index.html?line=30005#proof) with [all five coupled](index.html?line=42293#proof). All twelve traces agree byte for byte between the two designs, including both versions and every owner position. Each schedule contains only the owner's write. With the owner last the record is

```text
D1/- D2/- D3/- D4/- D5/- N0/1
```

The first design requires **one** answer for approval and the second requires **five**. Although the actual routes are off, a reviewer must establish what the unseen configuration permits. Private writers cannot reach the key regardless of their hidden settings.

Of 1,360 matched private and coupled configurations at sizes 2 through 5, 120 pairs had identical records. All 90 passing pairs differed in proof size. The other 30 pairs failed and required two facts in both designs. Conversely, with every route and guard on, [unrelated](index.html?line=21809#replay) and [private](index.html?line=34097#replay) designs performed one and five writes respectively while requiring just one fact each for approval.

> The work needed to justify a change can grow even when the work performed by the program stays identical.

### Access to a trace changes the question

If the first exposed writer is $j$, all gaps $g<j$ pass and all gaps $g\ge j$ fail. Moving the owner later can only add opportunities for a stale write. The [owner-last schedule](index.html?line=40242#replay) therefore exposed every failing configuration in this model, and the follow-up verified that equivalence across all 4,085 configurations. A checker able to run that schedule and inspect its full history has access to aggregate information excluded from the one-bit review. This shortcut depends on the fixed queue, immediate commits, and the specific contract. It does not hold for a check of the final cache value alone.

## Reproduction and independent verification

**All 23 frozen predictions matched.** The protocol and forecasts were sealed before implementing the scored programs. The second seal fixed the grid, programs, compiler identifiers, scoring, independent reconstruction and corruption tests before the first run. These are local integrity records without an external timestamp. The forecasts include related mathematical consequences of a specified model.

| Record | SHA-256 |
| --- | --- |
| [Forecast manifest](forecast.sha256) | `789f240751dd3741af9613317ac1aa82410e646274224e8913dcdc4ffe9b0b2a` |
| [Execution manifest](freeze.sha256) | `b2a462ee7b0210f2fdf68074770d485190794e72d0e53679d887fc359c79e27c` |
| [Results](results.json) | `9e1e0ec7f749095662b7af4f129aab8e323186af141df33536e82ea116806534` |

- The [grid](grid.mjs) uses shared anchors at zero and one module, then three structures at each size from 2 through 5. Across 14 structures, 4,085 configurations and both versions, each language executed **46,386 histories and 278,316 slots**. Of the configurations, 2,404 passed the proposed change and 1,681 failed.
- [JavaScript](traces/erased.mjs) was erased from [strict TypeScript](replay.ts). Their normalized compiler outputs matched. [Native Koka](replay.kk) implemented the rules separately. All traces matched. One-based line numbers align [inputs](cases.txt), [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt). Each original history is followed immediately by its proposed counterpart. The [protocol](PROTOCOL.md) defines every token.
- The [scorer](score.mjs) grouped configurations by answers for every mask. The [Python verifier](verify.py) reconstructed accepted writes directly from each module's position relative to the owner. It intersected sets of opposite-verdict configurations one fact at a time, independently checking every minimum proof, **121,524 smaller-set counterexamples**, forecast scores and the [offline payload](data.js). Eight [corruption tests](test_verify.py) include common errors in all language traces, missing updates, false proofs and invalid witnesses. A fresh compilation reproduced the archive byte for byte.
- For S13, read `worlds` in [results.json](results.json) by `n`, `kind` and `x`. Each version contains the by-gap metrics, `pass`, `size`, `masks` and `witnesses`. Bit 0 is route 1, bit 1 is guard 1, and so on. For each numeric mask from 0 through $4^n-1$ with fewer than `size` bits set, consume the next witness. It is the smallest opposite configuration with the same answers. A witness is always relative to its own public structure.
- [Browser checks](check-page.mjs) covered 91 replay states, 36 reviews, six exported records, all forecast rows and ten widths from 320 to 1,440 pixels. The page uses the local archive. No paid calls, live agent trials or production data were involved.

Use the [portable verification command](../README.md) from the repository root.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S12 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S12 --browser`.

Next, [S13 · The Breaking Point](../../s13-breaking-point/README.md) asks how many questions guarantee a correct decision when the reviewer has to discover which facts matter.
