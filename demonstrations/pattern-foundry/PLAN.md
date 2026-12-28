# The Pattern Foundry · Frozen protocol

CAPE demonstration 02 · Creative Agency

**Question.** How does an interface change which intentions an agent can afford to realize, even when every outcome is possible and every action is predictable?

## Fixed conditions

Start from a blank 4 × 4 binary canvas for each target. Index cells 0 through 15 in reading order. Cell i has weight 2^i. A stroke toggles its cells simultaneously. Every stroke costs one operation. State is visible, actions are deterministic, and the planner knows the whole target and can use a shortest path. Choosing, reasoning, time, authoring the tools and verifying do not consume this particular budget.

- **A · Individual.** Toggle any one of 16 cells.
- **B · Symmetry.** Toggle any one of eight opposite pairs (i, 15−i) for i = 0…7, or any one of the eight lower cells. Upper cells can be isolated by undoing a lower mark.
- **C · Adaptive.** Begin with A. Optionally spend one operation to switch to B, leaving the canvas unchanged. Any number of A strokes may precede the switch and any number of B strokes may follow. End in either mode. No return switch. The extra action and the ability to combine vocabularies are part of C.

Count distinct final canvases reachable in **at most** b operations for every integer b from 0 to 16. The primary comparison fixes b = 4. All canvases includes the blank. The two equally sized briefs exclude it.

1. **Emblem.** Create a nonempty geometric mark unchanged by a half turn. Every pair agrees.
2. **Poster.** Create a nonempty design in the upper half, reserving the lower half for type on the finished poster. Temporary marks are permitted. A continuously protected lower half would be a different contract.

Treat rotations and reflections as distinct wherever they change the target. Different programs for the same canvas count once. Each target is chosen in advance. One acceptable solution to a brief is a different measure from how many alternatives remain available.

## Predictions before collection

See [the numeric forecast](predictions.json). For a target let n count filled cells, u filled upper cells, x disagreeing pairs and m pairs with at least one filled cell. Predict shortest costs n, u+x, min(n, 1+m) respectively. The last expression permits mixing. One mark per nonempty pair suffices after paying for mode access, since singles can precede paired strokes. A program that switches must pay at least that much. At b = 4 predict the following counts.

| Scope | A | B | C |
| --- | ---: | ---: | ---: |
| All 65,536 canvases | 2,517 | 2,517 | 2,909 |
| 255 emblems | 36 | 162 | 92 |
| 255 posters | 162 | 36 | 162 |

A and B each have 16 independent binary strokes. Their count at any budget is the cumulative binomial sum on 16. For C count all targets with m < b using choose(8,m) × 3^m, plus the targets with m = b containing only singles using choose(8,b) × 2^b. On the two briefs count nonempty subsets of eight sites. For k selected sites the respective costs are (2k,k,k+1) and (k,2k,k). Thus the specialist's emblem advantage of 4.5× reverses for the poster. C has the highest minimum count over the two briefs at four. No aggregate ranking is assumed for other budgets.

## Evaluation and failure conditions

Seal this plan, predictions, transition rules, collector and lock code before enumeration. Record local UTC start and end times and never overwrite a first run. These local records provide an audit trail, without external timestamp attestation. Traverse the unit-cost action graphs breadth first, retaining both modes of C until scoring a target. Save cumulative curves, example distances and a SHA-256 digest of each cost vector in mask order. Compare against the frozen laws and examples after recording. Any discrepancy in a target, count, ceiling, example or digest requires investigation. Preserve surprises.

Require an independent Python reconstruction of every cost and curve without using the JavaScript traversal. Check the action paths, alternative mixed strategy, counts, browser displays and integrity failures separately. The intended views are a drawing workshop and a map of all canvases. The demonstration measures affordable alternatives for an optimal planner under this operation model. It cannot establish artistic quality, model performance or the frequency of these briefs in practice.
