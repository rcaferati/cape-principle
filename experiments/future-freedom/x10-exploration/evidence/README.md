# 10 · The architecture of exploration

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/future-freedom/x10-exploration` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction recorded before measurement

The cheapest way to deliver one inspected design may leave fewer candidates available at a later review. With a shared exploration budget, we expect a single canvas to lead at small allowances and paid versioning or reusable components to help when several materially different candidates must remain available. Change the price of reuse and the definition of a meaningful difference. A tie everywhere would undermine this prediction.

A competing explanation is that a gain comes entirely from cheaper edits. Hold edit costs fixed for the comparison of a canvas and a branch archive, and give the canvas the ability to reconstruct any inspected candidate. Count every saving, inspection, comparison and final publication. Check the actual path to every claimed option from the same final review state.

[Try the cover review](index.html) · [Verified sweep and tours](results.json) · [All studies](../../../../docs/series/explorations/index.html)

## What stays fixed and what changes

Start with cover A, title first, small type, rust ink. Each of the three features has two settings. All combinations are valid. If color is immaterial, project onto the first two coordinates. Any extra color change then has nonnegative cost and no effect on identity, so the four rust representatives suffice. The review accepts any of the distinct covers inspected during the same run. The client chooses only after the last inspection.

## Model, costs and excluded work

- Working canvas. Changing one coordinate costs $e\in\{1,2,3\}$ calls. The planner remembers every recipe and may rebuild it.
- Private drafts. The same canvas may also save any inspected design for $s\in\{1,2,3\}$ calls. Reopen an immutable copy for one call and edit from there. Saving nothing is legal.
- Components. Building reusable settings costs $u\in\{0,\ldots,12\}$ up front. Then any one feature change costs one call. This is a separate workflow with mandatory setup and no archive.

Inspect for one call. After the first cover, also pay one to compare against the previous cover. Publish once and verify the final choice once, one call each. No charge for planning, recipe memory, rendering, external changes or subjective evaluation. A tour step is quoted with all its inspection, comparison and saving costs. If it cannot fit, the display stops before the step.

With Hamming distance $d$, working copy $x$, saved set $D$ and edit price $p$, moving to $y$ costs

$$
m(x,y,D)=\min\left(p\,d(x,y),\ \min_{z\in D}(1+p\,d(z,y))\right).
$$

Only the last reopen can help. A copy can always be saved at first inspection. The [solver](model.js) keeps the cheapest prefix $c$ for each triple of inspected set $S$, saved subset $D$ and current cover $x$. Each next step moves to one unseen design, inspects, compares if needed and optionally saves. Any extra edits after review can instead occur in the delivery route. For exactly $k$ distinct inspections the required budget is

$$
B_k=\min_{|S|=k,D,x}\left(c(S,D,x)+2+\max_{y\in S}m(x,y,D)\right).
$$

The score is the largest $k$ with $B_k\le B$, or zero. A tour with three inspected and only two affordable at selection fails the three-choice promise. Its partial count describes that tour alone.

## Smallest example and independent check

One cover costs 3 calls on the canvas or drafts. At $e=3,s=1$, two neighboring covers cost 11 on the canvas. Saving the first for one and reopening for one replaces a three-call return, giving 10. The [checker](verify.mjs) explores a larger graph one command at a time, labeling each cover unseen, inspected or saved. It allows delayed saves and intermediate positions, then grows a shortest-distance wave from each possible source. It independently decodes the features, checks distinctness, archive ownership, all intermediate charges and every delivery identity. Tests substitute a destination and an unavailable copy.

## Results, ties and reversals

234 settings and 16,146 delivery routes checked. Across 108 distinct comparisons of canvas and drafts by count, geometry and prices, optional drafts reduce the minimum in **22** and tie in **86**. Repeating setup prices would duplicate these comparisons. At edit price one they always tie.

| Budget with $e=3,s=1,u=6$ | Canvas | Drafts | Components |
| --- | ---: | ---: | ---: |
| 3 | 1 | 1 | 0 |
| 16 | 2 | 3 | 2 |
| 20 | 3 | 3 | 4 |
| 43 | 7 | 8 | 8 |

## What surprised us

**One saved cover is sufficient for an optimal eight-cover review.** At these prices the tour A → C → D → B → F → H → G → E saves only D. D and E disagree on all three features. Every design is at most one edit from one of them. Seven edits, eight inspections, seven comparisons and one save cost 37. Six more cover the worst delivery, including a reopen, one edit, publication and verification. With 42 calls this specific tour keeps five choices. Switching tours can still guarantee seven. With 43 it keeps all eight. Without copies the optimum costs 47. Components cost 33.

### An exact bound found after the sweep

For the eight-cover cube, $B_8^{canvas}=17+10e$ and $B_8^{drafts}=\min(17+10e,18+8e+s)$ over the tested positive integer prices. There are 17 fixed calls, seven changes between distinct inspections and, without copies, three changes to the opposite design. Reopening cannot avoid at least one edit between inspections because only previously inspected covers can be saved.

One saved opposite design gives an extra charge of $s+1+e$ beyond the fixed calls and seven edits. To see why more copies cannot improve this, consider the final working cover. With one to three copies, at least one of the four covers two or more edits away is unsaved. Reaching it costs at least $\min(2e,1+e)=1+e$. With four to six copies there is still another unsaved cover, and $4s+e\ge s+1+e$. With seven or more copies, saving and returning costs at least $7s+1\ge s+1+e$ on this grid. The tour above attains the bound.

This gives a useful negative control. At $e=s=3$, the two workflows tie through seven covers, then differ by two calls at eight. Ignore color and they tie at **every** size. The extra dimension changes the value of the very same operation.

## Limits and possible implications for CAPE

The value of a saved design can come from other designs it makes cheap to recover. That conclusion depends on the edit geometry, which alternatives count as distinct and how late the selection arrives. Abandoning the all-choices guarantee would define a different optimization problem. Diversity alone cannot measure originality or quality.

## How to reproduce

Use the [verification command](../README.md) for this study.
