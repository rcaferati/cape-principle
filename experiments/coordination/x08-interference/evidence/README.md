# 08 · The cost of interference

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/x08-interference` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction and competing explanation

Written before measuring. An exclusive reservation should protect one writer's result while reducing opportunities for another to finish. Conditional publication may improve joint completion under overlapping schedules, or its retries may consume precisely the slack that would have allowed the second writer to finish. Opposing requests on one field can make joint success impossible even when coordination works perfectly.

[Interactive timeline](index.html) · [Verified results](results.json) · [Gallery](../../../../docs/series/explorations/index.html)

## What stays fixed and what changes

A and B each get six turns. All $\binom{12}{6}=924$ orders are legal. The same schedule, deadline $D\in\{1,\dots,12\}$ and work requirements apply to each procedure. At the deadline, both must have published and both edits must still hold. A supplies a title and B a caption. In the overlapping cases, they also set a shared color, either both red or A red and B green. Each may choose the color when assigned. Both must preserve the archive stamp.

## Model, costs and excluded work

An editor opens a private copy in one turn, spends $p_i\in\{1,2,3\}$ turns preparing and publishes in one. Idle and blocked turns cannot transfer. All procedures use the same external, free observer to evaluate every public revision. Local validation, transport and computation between turns are excluded.

- **Exclusive lock.** Opening reserves the page. Others wait until publication releases it.
- **Whole draft.** Each writes its full copy. This intentionally weak baseline models a replace-only endpoint that accepts stale contents. Its effect can exceed the intended scope of an edit.
- **Conditional.** A full write with a stale revision fails. Reapplying the prepared change to a fresh copy costs $r=1$ extra turn, or $r=0$ when bundled with rejection. A retry costs one turn. With two writers and one edit each, one retry suffices.
- **Field patch.** A fourth control isolates write scope. The server applies only the assigned fields atomically to the latest page, for one turn. This favorable price and the independence of the two text fields matter.

Let $S_i(j)$ be the position of editor $i$’s $j$th turn, infinite if unavailable. Without contention the finish date is $F_i=S_i(2+p_i)$. Under a lock, if A starts first, B loses $w$ assigned slots before $F_A$ and publishes at $S_B(2+p_B+w)$. Under conditional publication, whichever editor would post second pays a delay of $1+r$ of its own slots if it opened before the first post. Writes of a whole draft and field patches always post on the natural dates. A whole draft opened before another post erases that post’s text if it writes last.

With $P_i(D)$ indicating a post by the deadline and $G_i(X_D)$ indicating that all requested fields match in the public document, editor success is $K_i=P_iG_i$. Joint success is $K_A K_B$, while lost objectives total $\sum_i(P_i-K_i)$. Separate counts track erased text, lock waits and recovery turns. The snapshot contains totals over the 924 schedules at each deadline. Schedule counts carry no claim about actual scheduling probabilities.

## Smallest example and independent check

For compatible edits with one work turn each, `AAABBB` is a shortest prefix where all four procedures can succeed. With `ABABAB` both whole drafts post by six, yet A’s title disappears. A patch preserves both. Reversing author labels reverses who loses.

The [model](model.js) executes writer state machines. The [independent verifier](verify.mjs) enumerates equal-weight bit masks, solves publication dates from each writer’s slot positions and reconstructs private copies, public state, wait counts, lock owner and outcome at every deadline without replaying the simulator. It checks **54 task and price settings, 199,584 traces and 2,395,008 intermediate states**. Tests inject corrupt metadata, draft contents, public state, operation, score and aggregate counts.

## Results, ties and reversals

For disjoint edits with one work turn each and separate rebasing, these counts give schedules with both objectives still satisfied.

| Deadline | Lock | Whole draft | Conditional | Patch |
| --- | ---: | ---: | ---: | ---: |
| 6 | 40 | 40 | 40 | 400 |
| 8 | 284 | 148 | 220 | 868 |
| 9 | 438 | 168 | 420 | 924 |
| 10 | 574 | 168 | 684 | 924 |
| 12 | 762 | 168 | 924 | 924 |

At turn eight, locking alone beats conditional publication on 96 schedules, including `AABAABBBAABB`. Conditional alone wins 32, including `AABBBAAAABBB`. They both succeed in 188. In the lock case, each writer individually succeeds 597 times and accumulates 924 blocked turns across the 924 schedules. Bundle the refresh into a rejection and conditional success at the same deadline rises from **220 to 580**. With three work turns each and separate rebasing, conditional publication only gets 14 joint finishes by turn 12 versus 62 for locking. A retry can need a seventh assigned turn.

## What surprised us

**A stronger reversal appeared during comparative review.** Select “Both gain separately”. With one work turn each, disjoint edits, an extra turn to rebase and deadline seven, switching from locking to conditional publication improves **both** individual scores. Neither procedure erases text. Among the 924 schedules the sets of joint successes are nested. Locking covers all 100 joint successes of conditional publication and 40 additional schedules, including `AABABBBAAABB`. No schedule goes the other way.

| Procedure | A kept | B kept | Both | A only | B only | Neither |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Lock | 501 | 501 | 140 | 361 | 361 | 62 |
| Conditional | 512 | 512 | 100 | 412 | 412 | 0 |

To put a price on a complete page, score $U_\lambda=K_A+K_B+\lambda K_AK_B$ per schedule. Count schedules equally. Conditional’s total minus locking’s is $22-40\lambda$. A bonus of **0.55** for finishing together gives a tie at 1,079 points each. The slider shows this sensitivity for any task. It applies a hypothetical preference after simulation and leaves both procedures fixed.

**One editor can gain while the team loses.** Select “Individual vs team”. Give A three preparation turns and B two, with disjoint edits, separate rebasing and deadline 12. Moving from conditional publication to a lock raises A’s successful schedules from **280 to 553**. B falls from **924 to 543**, and joint success falls from **280 to 172**. Both procedures finish together on 109 schedules, locking alone on 63 and conditional alone on 171. This is an aggregate trade-off. On any single schedule where A gains a success, joint success was already zero before the switch.

On `AAAABBBBAABB`, A locks the page while B spends four consecutive opportunities waiting. Only A posts. Under conditional publication, B posts first. A’s last two turns go to rejection and reapplying the change, leaving no turn for the retry. Only B posts.

Returning to one work turn each and the full deadline, both whole drafts have receipts on every schedule, yet **756** lose an earlier text edit. The same results hold with agreeing colors. In the incompatible case every method scores zero joint completions. Only whole drafts erase titles or captions. Joint failure alone conflates unavoidable disagreement with avoidable data loss.

## Limits and possible implications for CAPE

**Extension.** Evaluate a writer’s freedom beside the changes others retain. Exclusive control can protect a particular writer while consuming another’s scarce turns. Narrow writes remove interference here because disjoint edits commute and agreed colors are idempotent. Read-dependent edits, cross-field invariants or priced merge logic could change the patch advantage. Six fixed opportunities apiece penalize idle slots and long locks. A work-conserving scheduler could yield a different ranking.

## How to reproduce

Use the [verification command](../README.md) for this study.
