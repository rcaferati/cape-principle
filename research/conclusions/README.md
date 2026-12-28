# Conclusions across the CAPE studies

[The CAPE Principle](../../README.md) · [Research](../README.md) · [Evidence review](evidence.md) · [Propose or challenge a conclusion](#propose-or-challenge-a-conclusion)

Will one programming language eventually be best for everything? That question led us to ask **what would make one interface better than another?** Each conclusion follows a decision across studies and identifies the conditions that change the answer.

## Conclusions

Choose a **question** for the full argument or open its **evidence** for the strongest result, a limit and an open question. The type describes the main claim. The numbers are permanent references.

| Question | Short answer | Claim type | Scope and evidence |
| --- | --- | --- | --- |
| [01 · Which interface best serves this objective?](01-optimal-interfaces.md) | Define success before ranking the alternatives. | Design implication | Switching has a cost. One interface can win throughout. [Evidence](evidence.md#evidence-01) |
| [02 · Which choices must survive today’s action?](02-future-freedom.md) | Judge each step partly by the freedom it preserves for the next. | Design implication | Specify when the user chooses and [who may publish](../../REFERENCE.md#worked-example--from-exploration-to-approval). [Evidence](evidence.md#evidence-02) |
| [03 · Can intelligence discover a representation that simplifies later decisions?](03-better-representations.md) | An agent may learn a summary that replaces repeated searches. | Hypothesis | Include the costs of learning and updating the summary. [Evidence](evidence.md#evidence-03) |
| [04 · Must each decision grow harder as the range grows?](04-expressive-and-operational-complexity.md) | One comparison per arrival can govern exponentially many update sequences. | Mathematical result | Total work still grows with arrivals. [Evidence](evidence.md#evidence-04) |
| [05 · Which distinctions must the agent observe?](05-sufficient-information.md) | Uncertainty about history can coexist with certainty about what to do. | Demonstrated possibility | Preserving every option can require more evidence. [Evidence](evidence.md#evidence-05) |
| [06 · What evidence can establish that a promise was kept?](06-correctness-and-history.md) | Identical endings can conceal a promise kept on one path and broken on another. | Demonstrated possibility | A final check can suffice for a promise about the result alone. [Evidence](evidence.md#evidence-06) |
| [07 · When can a verdict still change the outcome?](07-timing-of-information.md) | A verdict can arrive too late to prevent a mistake and still arrive in time to repair it. | Demonstrated possibility | Both the time left and the decision rule matter. [Evidence](evidence.md#evidence-07) |
| [08 · How far can one mistake travel?](08-concentration-of-responsibility.md) | One rule can mean fewer places to maintain and more decisions exposed to one error. | Demonstrated possibility | The tests measure reach and leave fault frequency unknown. [Evidence](evidence.md#evidence-08) |
| [09 · How many times must an agent express one decision?](09-architecture-of-expression.md) | State a shared choice once and keep each exception within reach. | Design implication | Compare the same intentions, guarantees and budget. [Evidence](evidence.md#evidence-09) |
| [10 · When can a change in architecture do what more computation cannot?](10-limits-of-computation.md) | A new operation can make a previously impossible guarantee attainable. | Mathematical result | Hold the promise fixed and rule out every permitted strategy under the old rules. [Evidence](evidence.md#evidence-10) |
| [11 · When does saving effort expand the freedom to choose?](11-efficiency-and-effective-intelligence.md) | Leave the agent free to redirect the saving or finish early. | Design implication | The resource must be available where the agent can use it. [Evidence](evidence.md#evidence-11) |
| [12 · What must remain available when the decision is due?](12-choosing-and-acting.md) | Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost. | Synthesis | Price the whole plan, including verification and recovery, for every promised choice. [Evidence](evidence.md#evidence-12) |
| [13 · Which variations should remain under creative control?](13-intentional-variation-and-creative-freedom.md) | The creative value of predictability lies in what it enables intelligence to change without disturbing what it chooses to preserve. | Demonstrated possibility | A compulsory fee can put choices out of reach. [Evidence](evidence.md#evidence-13) |
| [14 · When does a saving equal more capacity?](14-computational-value-of-environmental-architecture.md) | A uniform saving can put exactly the same goals within reach as a larger budget. | Mathematical result | Fix the strategy and share one additive budget. Selective savings can change which goals fit first. [Evidence](evidence.md#evidence-14) |
| [15 · When has intelligence established enough to justify its decision?](15-reasoning-sufficiency.md) | Check that the standard serves the objective and the evidence meets the standard. | Design implication | The same correct answer at the same cost can carry different levels of proof. [Evidence](evidence.md#evidence-15) |

## Where the evidence comes from

The [mathematical formalism](../../FORMALISM.md) gives definitions, assumptions and proofs. The [experiment index](../../experiments/README.md) identifies runnable work and independent checks. The [field notes](../field-notes/studies.md) summarize additional studies whose original recordings are outside this collection.

- [Figma](../field-notes/studies.md#f03) asks which design decisions survive exploration, revision and approval.
- [The side effects study](../field-notes/studies.md#s01) asks which consequences an environment can enforce and what a maintainer still has to reason about.
- [Energy](../field-notes/studies.md#e01) asks which distinctions must survive for the next decision and what they cost to retain or recover.

## Propose or challenge a conclusion

**Challenge an existing answer.** [Describe a counterexample](../../CONTRIBUTING.md#challenge-a-claim). Name the question, the promise at stake and the case where the answer changes. One example can expose a missing condition.

**Propose a new answer.** Follow the [contribution guide](../../CONTRIBUTING.md#propose-a-conclusion) when a question recurs across studies. Extend an existing note if it already covers the same decision.

1. For a distinct decision, use the next unused two-digit number in this index and create `research/conclusions/NN-short-name.md`. Recheck the number against the current index before merging. Resolve a collision by changing only the unpublished proposal and its links. Keep published numbers and paths stable.
2. Start with the concrete question. State the shortest defensible answer, classify it, link the supporting studies and give a case that would narrow it. Distinguish predictions from observations and later deductions. Leave the original records intact.
3. Add the question here and the result, limitation and open question in the [evidence review](evidence.md#evidence-by-conclusion). Link the two entries and the full note. When revising a conclusion, retain the original question and explain what changed.

Acceptance adds a conclusion to this collection. Featuring it in the [project README](../../README.md) is a separate editorial decision.
