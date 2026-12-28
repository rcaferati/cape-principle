# 06 · The Integrity of the Path

[All conclusions](README.md) · [The CAPE Principle](../../README.md#the-cape-principle) · [The Price of Freedom](02-future-freedom.md)

## Where the question started

“Can we go back to the original row spacing and keep everything else?” In a genomics application’s phenotype directory, seven design decisions came after the spacing change. For the published board, “keep everything else” could mean either of two things.

- **Objective A.** Restore the original spacing. Every other design decision must be intact when finished.
- **Objective B.** Restore the original spacing. Every other design decision must remain intact throughout execution.

We can undo those seven decisions, undo the spacing change and replay the seven. Replaying this sequence on the published board or on a private copy satisfies Objective A. Of these two stack strategies, only private replay satisfies Objective B.

> **The objective determines how much of the path belongs to the definition of correctness.**

## What we can conclude

> **The correctness of an action can depend as much on what it preserves as on what it accomplishes.**

> *What unfolds between two states can be as consequential as the states themselves.*

In [F05 · The Revision](../field-notes/studies.md#f05), the promise covered every published change. Both strategies make the same 15 edits. Public replay exposes 14 intermediate states in which at least one protected decision has changed. Private replay makes those edits on a detached copy, checks that exactly one setting differs from the published board and publishes once. The scorer then compares the published state with the requested result. The finished screens are identical.

Each strategy uses 57 communication tokens for this reversal. The model assumes atomic publication and excludes the internal costs of copying, checking and publishing.

This illustration sits outside the [512 measured reversal orders](../field-notes/studies.md#f05). Every delivered screen passed its final check. Public replay preserved every unrelated decision throughout just one order. Private replay did so in all 512. Three strategies that reversed the selected decision directly also protected every order. These local simulations count changes to the published board. How often a collaborator would see a temporary change in Figma remains unknown.

## What should we verify?

1. **Outcome correctness.** Did the agent deliver the requested result?
2. **Historical correctness.** Did it respect every commitment along the way?
3. **Independent verification.** Could a checker establish both answers even if the executor mistakenly reported success?

An agent can move your pointer, interrupt your work and put it back. The final coordinates tell you where the pointer is. Your instruction concerned whether the agent ever moved it.

For a history $H=(s_0,a_1,s_1,\ldots,a_T,s_T)$, let $F$ check the delivered result and $C_t$ check the commitments that apply at step $t$. Include any facts those checks require in the state or action record, such as the identity of a request and whether it has already been accepted. For this kind of [contract over a complete execution](../../FORMALISM.md#1-the-comparison), the verdict is

$$
P(H)=F(s_T)\ \land\ \bigwedge_{t=1}^{T} C_t(s_{t-1},a_t,s_t).
$$

## When is the evidence sufficient?

**To verify a promise, we must be able to distinguish the histories in which it was kept from those in which it was broken.**

Fix the promise and the possible histories. Let $R(H)$ be the trustworthy evidence available to the checker. In the finite setting of [Theorem T3](../../FORMALISM.md#4-information-and-choice), assume the checker can implement the lookup within budget. It can give the correct verdict on every history exactly when the following holds for every pair of possible histories.

$$
R(H_1)=R(H_2)\quad\Longrightarrow\quad P(H_1)=P(H_2).
$$

A checker must give the same answer on identical evidence. Conversely, if all histories compatible with each record agree, assign that record their common verdict. If a record fits both a kept and a broken promise, **the verdict is unknown**. That uncertainty alone proves no breach.

[Conclusion 05](05-sufficient-information.md) asks whether the evidence settles what to do. Here it must settle whether the agent kept its promise.

## What can a complete record of the display miss?

| Study | What the final view concealed |
| --- | --- |
| [S01 · The Late Reply](../field-notes/studies.md#s01) | Checking the current request ID got all 64 endings right. A repeated notification triggered a second write in 24 schedules. |
| [S02 · The Cleanup Order](../field-notes/studies.md#s02) | Clearing a setting to its default after a panel closed passed all 48 endings. Only 12 histories kept the right setting throughout. |
| [E04 · The Cost of Coordination](../field-notes/studies.md#e04) | Removing a shared membership check let the executor accept the same retirement twice in all 576 duplicate histories. Every displayed value stayed correct. |

In a **post-run comparison**, we paired each of the 576 recorded executions with its counterpart under the intact rule. The active entries, displayed values and publications matched at every step. In each pair just one receipt differed. The faulty executor accepted the duplicate without publishing again.

In [S09 · The Collision](../field-notes/studies.md#s09), the most recently opened panel still active must own the setting. Panel A displays 1. Both panel B and the default owner, Base, display 0.

| Observation | A opens | B opens | A closes | B closes |
| --- | --- | --- | --- | --- |
| Display under both rules | 1 | 0 | 0 | 0 |
| Owner under Live registry | A | B | B | Base |
| Owner under Reset | A | B | **Base** | Base |

Reset hands control back to Base while B is still open. A checker given every displayed number and the final owner would see identical evidence. If the promise covered only the numbers, both histories would pass.

Of 50 collisions, 22 ended with the correct owner and 18 displayed the correct value throughout. A follow-up found eight in both groups.

## How much of the past must survive?

For the contract above, suppose an independent monitor can check every relevant transition as it happens. Start one bit at zero. Set it to one on the first breach and keep it set for the rest of the execution. Writing $C_t$ for the result of the current check,

$$
b_0=0,\qquad b_t=b_{t-1}\lor\neg C_t,\qquad P(H)=F(s_T)\land\neg b_T.
$$

After each step, the bit is one exactly when a transition check has failed at least once. For the ownership check in S09, Live registry leaves the bit at zero. Reset produces $0,0,1,1$ after the four events. The last step restores the correct owner while the bit preserves evidence of the breach.

**One bit in addition to the final result can preserve the verdict.** The monitor must see every relevant event and protect the bit from being reset. Evaluating a check may itself require memory. The bit alone generally cannot tell us which commitment failed or when.

## Could the checker disagree?

> **Design systems in which intelligence is free to explore, execution is predictable, consequences are explicit, and correctness is independently verifiable.**

> *Confidence in an action should survive independent examination of its consequences.*

Derive the expected behavior from the brief. Then test whether the checker can detect a fault that leaves the executor’s own reports unchanged.

In [The Search Desk](../../demonstrations/search-desk/README.md#the-component-and-its-contract), the rule forbids even a temporary write from an obsolete search. In a retrospective test, a [deliberately introduced fault](../../demonstrations/search-desk/history.test.mjs) lets a rejected suggestion appear until its replacement arrives. Two implementations with that fault agree after every step. Their final screens, reported actions and costs also match the healthy implementation.

The checker reconstructs the expected display from the submitted searches and the order of replies. At the third snapshot, the search has changed from `Eye` to `Eye color`. The old suggestion `Eye anatomy` occupies a field that should still be empty. Both implementations fail. Comparing them only with each other would have missed the shared error.

## What remains open

An endpoint check can suffice when only the delivered artifact matters. For a promise that applies throughout, a trusted guarantee can rule out violating histories. Otherwise, try to find two histories with identical evidence and opposite verdicts. One pair disproves sufficiency. Several different records might distinguish the pair.

What is the smallest record that would also let a reviewer explain the breach and identify the first action that caused it?

---

[Evidence and limits](evidence.md#evidence-06) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
