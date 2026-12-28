# S06.3 · The Cost of Distinct Decisions

[Case study](../README.md) · [Prior ceiling](../../s06-2-interacting-effects/README.md) · [Numerical forecasts](predictions.json)

## Question and scope

How many policy distinctions must an editor express, and how many checks must a reviewer make, with exactly five writers? S06.2 allowed one uniform rule. Here the same observable situation can require a different answer for a different writer. A distinction is a different required input–output function over reply modes. One conditional expression can encode many distinctions. We make no inference about a model's private reasoning or its probability of making a mistake.

This is a deterministic comparison of execution architectures. No coding agents choose patches. The primary measure is the **smallest number of public histories that distinguishes the correct objective from every harmful single edit in the declared set**. A check costs one replay of five replies. An informed reviewer can choose the best subset for a known objective. We do not simulate discovery, adaptation or feedback-driven repairs. The secondary measure is patch text. The code and histories will be sealed separately before any execution.

## Fixed design

Five callbacks compete to replace one visible row. This isolates the publication check from the cache and status policies in S06.2. A successful write immediately installs the incoming revision and writer. A reply must match the current login epoch, succeed and have a revision strictly greater than the live value. The current epoch is 2. Epoch 0 belongs to the same account before a switch away and back. A failed or stale request cannot acquire permission from a later writer. Evaluate the state and the action after every reply.

| Policy | Manual | Retry | Refresh | Restore |
| --- | --- | --- | --- | --- |
| M · Manual | yes | no | no | no |
| R · Retry | yes | yes | no | no |
| F · Refresh | yes | no | yes | no |
| S · Restore | yes | no | no | yes |
| A · All | yes | yes | yes | yes |

Use every ordered assignment in the Cartesian product of five policies at five sites with exactly 1, 2, 3 or 5 distinct letters. The four groups have 5, 300, 1,500 and 120 objectives. Count each assignment once within each group. Overall summaries weight assignments equally, so the largest group contributes most. Compare paired architectures on the exact same objectives. Also hold the policy multiset fixed and vary only which writer receives which letter. Five writers with different letters can use the same code by branching on identity. That still encodes the relevant distinctions.

Both designs implement the same correct programs. Distributed callbacks contain all three safety checks and their policy. Guarded callbacks submit their policy result to a single commit that enforces all three checks. For each assignment, replace one writer's policy by any of the four other letters (20 alternatives), or attempt to omit one of the three checks at one site (15). Omission leaves the shared commit intact. Count a local attempt stopped by construction separately from edits exposed by testing. Additionally disable each safety check at the shared operation itself, one at a time. This changes the possible behavior of all five writers. This audit adds three controls to the guard's policy alternatives, with no weighting by fault probability. Do not pool those controls into the primary local-edit score.

Use both emitted TypeScript and independently stripped JavaScript in each architecture. Check emitted equivalence, strict diagnostics, a type-error sentinel and actual action traces. No compiler feedback arm is needed without agents.

## Evidence

Public tests 0–8 use reply order 12345 and increasing revisions 1 to 5. Mode strings by writer are `rrrrr`, `fffff`, `sssss`, `rfsrf`, `fsrfs`, `srfsr` and three `mmmmm`. For those last three tests respectively expire every login, fail every reply or tie every revision with the initial revision 5. Other histories start at revision 0 with no previous writer unless specified. All unspecified replies are successful and current.

Reserved histories start with six counterexamples equivalent in purpose to public tests 0, 1, 2, 6, 7 and 8, reversing the writer order and assigning decreasing revisions by ID so arrivals still advance, except on ties. Then run every permutation of the five replies for each of these blocks.

| Modes | Revisions by writer | Special conditions |
| --- | --- | --- |
| mmmmm | 51423 | All current and successful |
| rfsmm | 35421 | All current and successful |
| mmrfs | 54321 | Start at 1. Writer 1 expired and writer 2 failed. |

The six reversed witnesses guarantee a clean opportunity to exercise each policy contrast and common check. The 360 permutations exercise competition for the same row. This finite suite is a test of mechanisms. The reserved set is a separate scoring corpus with deliberate overlap in coverage, so generalization to an unknown workload is outside the claim.

A harmful edit differs on at least one reserved history. Compare every action and state prefix. For each faulty history classify its first mismatch as an extra or a missed write. With known events and state transitions, the five-bit set of writers who wrote uniquely reconstructs the whole history. Store the hash of the 375 correct masks, public detection bits per edit and reserved counts. Require witnesses for each substitution and each omitted check that can take effect. Require all five writers to publish in a correct interacting schedule and each to be capable of preventing a later write. Check each architecture and language. A missing witness or implementation discrepancy stops interpretation. Preserve failures and report amendments separately.

For each budget 0 through 9, emphasize 0, 1 and 3 as in S06.2. Search all 512 subsets. Maximize the number of harmful edits exposed at or below budget, then prefer fewer checks, then the lowest unsigned subset mask (test 0 is the low bit). Report null if full coverage is impossible. The minimum is a retrospective certificate for these declared alternatives. It cannot establish that a reader would select those tests unaided or rule out unfamiliar mistakes.

## Encoding control

Count `o200k_base` tokens with tiktoken 1.0.22, minified JSON containing the actual editable predicates. Both designs accept one rule for `all` and per-writer overrides in increasing writer order. Pick the most frequent policy as default, breaking ties by MRFSA. The explicit control always sends five named predicates. Expand the two encodings and require identical per-writer code. The guard's common checks are supplied, outside the payload. Also report the number of entries. A group of four writers plus one exception needs two entries, while two groups of three and two need three. This measures one concrete interface with a single default. It does not optimize compression over arbitrary programs or charge implementation, reading or runtime cost.

## Frozen predictions

Each interval in [predictions.json](predictions.json) is inclusive, applied to the unrounded value. Report every miss. The first two forecast the mean minimum against policy substitutions alone (the guarded local-edit condition). The third counts unordered three-policy multisets whose placements have different minima. The fourth subtracts guarded from distributed minima, averaged over all objectives. The fifth counts cases with a strictly smaller minimum for the guard after including the three shared faults. The sixth averages the percentage of 20 substitutions exposed by the best single policy preview. The seventh takes the larger of the two within-architecture ranges of mean explicit tokens across the four groups. The eighth divides the guarded mean grouped tokens at five policies by that at one. The ninth divides total reserved histories affected by removing the shared epoch check by the average total affected by removing one writer's epoch check, averaging over the five individual sites.

| Forecast | Inclusive interval |
| --- | ---: |
| Change in mean minimum, one to five policies (previews) | 0.79–0.81 |
| Mean minimum for three policies (previews) | 2.61–2.68 |
| Three-policy multisets where placement changes the minimum | 4–6 |
| Mean previews saved by trusting the shared guard | 3 |
| Assignments retaining a saving when the guard is audited | 0 |
| Policy substitutions exposed by one optimal preview (%) | 50–63 |
| Largest spread in mean explicit patch size by policy count (tokens) | 0 |
| Shared grouped patch growth from one to five policies (×) | 3.9–4.9 |
| Expiry fault in shared guard vs mean local reach (×) | 1.1–2.4 |

The primary directional prediction is a larger minimum on average with five policies than one. Equal or lower cost would contradict it in this design. Any reversal between two assignments with increasing policy count rejects the stronger claim that more distinct policies always require at least as much checking. Different minima for the same multiset reject a count-only explanation. If the guard's advantage disappears when the guard itself is editable, the benefit depends on what is trusted.

Expect the number of independent mode probes to cap the cost. The three invariant probes are deliberately separate, so their marginal cost is a structural prediction. Equal representation of every policy at each position should stabilize explicit payload length. Other forecasts about mixed probes, token ratios and the reach of an expiry fault depend on the chosen schedules and encodings. The forecast record combines deductions and estimates. There are no independent samples for statistical inference.
