# 02 · The cost of irreversibility

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/future-freedom/x02-reversibility` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction and competing explanation

Written before measuring. A one-call undo looks like pure gain. I expect limited history to win on recent reversals and periodic checkpoints to win on distant reversals that land near a save. Mandatory setup may erase both gains for short excursions. A collaborator's note may make a whole-document checkpoint unsafe despite its low price. If changing only the scope of restoration removes that loss, the cause is interference with someone else's work.

[Interactive timeline](index.html) · [Results](results.json) · [Research board](../../../../docs/series/explorations/README.md)

## What stays fixed and what changes

An agent fills eight letter slots from left to right. A reviewer can interrupt after $n$ edits, then ask for any revision $t$ in $0,\ldots,n$. The forward sequence and desired letter at each step are known. The requested revision is revealed only at the interruption. Each target has the same total budget from the first edit to final verification. The no-rollback control is $t=n$.

At most one other writer adds a note after edit $w$ and before the next snapshot. A value of zero means never. A later note must survive every intermediate and final state. The note revision is visible for free through metadata. A stale whole-document restore would overwrite that note. Scope restoration to letters alone to test the exact same branch without this risk.

## Model, costs and excluded work

- **Manual inverse.** Adding or removing the last letter costs one call. Every policy retains these primitives.
- **Checkpoints.** Save immediately before edits $1,1+s,1+2s,\ldots$ for $s$ in 2, 3, 4 or 8. Each save costs $c$ in 1 or 2 calls. Loading one saved state costs one. Whole restores are eligible only when the note is current. Scoped restores keep the live note.
- **Limited undo.** Enrollment costs one call. The last $h$ earlier states remain accessible by a single scoped jump. $h$ ranges from 1 through 8. The retained window is fixed when the reviewer intervenes.
- Every request pays one final verification call. Agent-visible calls exclude planning, waiting, backend storage and the other writer's effort.

Let $S$ contain the eligible revisions a policy can load directly, and $f$ be its setup and saving cost. For manual operation $f=0$, for checkpoints $f=c\lceil n/s\rceil$, and for history $f=1$. The minimum total for that policy is

$$
C(t)=n+f+1+\min\left(n-t,\;\min_{j\in S}\big(1+|j-t|\big)\right).
$$

The inner minimum is infinite for an empty set. An optimal path needs at most one jump because a second jump discards all work before it. With only manual operations remaining, each call reduces the distance by at most one and walking toward the target attains this bound. The coverage at budget $b$ is the share of targets with $C(t)\le b$. Covering every possible request requires $\max_t C(t)$.

## Results, ties and reversals

Eight forward edits, saves every four edits for one call each, history depth three and no note give these verified prices.

| Reviewer request | Manual | Checkpoints | Limited undo |
| --- | ---: | ---: | ---: |
| Keep revision 8 | 9 | 11 | 10 |
| Return to revision 5 | 12 | 13 | 11 |
| Return to revision 4 | 13 | 12 | 12 |
| Return to revision 0 | 17 | 12 | 16 |
| Guarantee any request | 17 | 14 | 16 |

In the [viewer](index.html), keep the default 14-call budget. Add a note after edit six. Both saved snapshots now carry the wrong note revision. Guaranteed checkpoint cost rises from **14 to 19**. Only four of nine requests fit. Enable **Restore letters only** and all nine fit again. With just one edit, manual restoration to zero costs three and either prepaid method costs four.

## What surprised us

One save at zero and two saves at zero and four both guarantee all requests within 14 calls in the quiet eight-edit case. Saving every two edits raises that limit to 15, or 19 at two calls per save. The setting with the most restoration choices can require the most resources. Inspect the cells rather than only the maximum. Equal worst-case costs can hide different affordable revisions.

## Smallest example and independent check

[The solver](model.js) compares manual distance with every admissible jump. [The verifier](verify.mjs) independently constructs the graph of manual steps and unrestricted legal returns, traverses it breadth-first, recreates each tile and note transition and checks the final read. It checks **9,216 configurations and 152,064 plans**, including all possible interruption times. Tests corrupt an intermediate tile, a protected note and a stored total. The [snapshot](results.json) factors out settings that cannot affect a given policy, with the verifier reconstructing every combination.

## Limits and possible implications for CAPE

**Refinement.** Price protection from the beginning of the attempt, and specify whose state an undo operation may restore. This compares mandatory enrollment policies. If a planner can ignore an optional history service at zero cost, adding it cannot make the optimum worse. A timeline with arbitrary edits, destructive external effects or multiple simultaneous requests would require new recovery proofs.

## How to reproduce

Use the [verification command](../README.md) for this study.
