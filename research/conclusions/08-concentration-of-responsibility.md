# 08 · The Duality of a Shared Rule

[All conclusions](README.md) · [The CAPE Principle](../../README.md#the-cape-principle) · [The Integrity of the Path](06-correctness-and-history.md)

## Where the question started

Seven writers can update the same display. We add a requirement that a reply from a previous account must never appear, even if its revision is newer. Would we rather change the permission rule in seven places or send every reply through one shared decision? Now suppose we forget to update one place. Which design would we prefer then?

## What we can conclude

> **Centralizing a rule can reduce the burden of maintaining it while extending the reach of a single mistake.**

> *The same dependency that amplifies the benefits of a correction can amplify the consequences of a mistake.*

In [S04 · Who May Write?](../field-notes/studies.md#s04), each writer could check permission locally, a shared operation could guard the write, or one pure function could decide which effect to execute. The three complete implementations agreed on all 40,320 cases. The rule appeared in seven places in the local code and one in each shared design. Every implementation still performed **282,240 account checks**, one per reply. The study did not measure editing time.

## How far does one omission reach?

Consider the [35,280 cases with one reply from the previous account](../field-notes/studies.md#s04). Each writer delivers one revision, numbered 1 through 7. The display immediately shows each new highest revision from the active account. If writer 6 skips the account check, an old 6 gets through whenever it arrives before 7. That happens in half of the 5,040 orders with an old 6. Every one of those 2,520 failures ends with the correct 7 on screen.

For $n\ge 1$ writers, each revision from 1 to $n$ arrives once. For each choice of the old revision $i$, consider all $n!$ arrival orders. If writer $i$ omits its check, the old reply appears exactly when it arrives first among revisions $i$ through $n$. Each of those $n-i+1$ revisions comes first equally often. The number of affected cases is

$$
L_i=\frac{n!}{n-i+1}.
$$

Each case has exactly one previous-account reply. Only its writer can let it through. The local failure sets are therefore disjoint, and a shared omission reaches their union.

$$
L_{\mathrm{shared}}=\sum_{i=1}^{n} L_i=n!H_n,
\qquad H_n=\sum_{j=1}^{n}\frac{1}{j}.
$$

At seven writers, one local omission affects 720 to 5,040 cases. The shared omission affects **13,068**, exactly seven times the mean for a uniformly chosen local site. In 8,028 of those failures the display ends correctly.

## Can the same average conceal a different risk?

**Post-run deduction.** Imagine seven releases, each tested on the same 35,280 cases. In the local design, a different writer omits its check in each release. In the shared design, the check is missing in just one release.

| Failed cases | Release 1 | 2 | 3 | 4 | 5 | 6 | 7 | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Local | 720 | 840 | 1,008 | 1,260 | 1,680 | 2,520 | 5,040 | 13,068 |
| Shared | 0 | 0 | 0 | 0 | 0 | 0 | 13,068 | 13,068 |

Each site misses its check once in seven releases. Both designs average about 1,866.86 failed cases per release. In the shared design, a single release accounts for every failure.

More generally, suppose an omitted account check is the only possible defect and every site has the same probability $p$ of retaining that defect after review. Let $F$ count failed cases in the full set for one release. Since the local failure sets are disjoint, their counts add even when several checks are missing together. Linearity of expectation gives

$$
\mathbb E[F_{\mathrm{local}}]=\sum_{i=1}^{n} pL_i
=pL_{\mathrm{shared}}=\mathbb E[F_{\mathrm{shared}}].
$$

This equality holds even if local omissions are correlated. It relies on equal probabilities and disjoint failure sets. The experiment measured the reach of each fault. How often a fault survives review remains unknown.

## What changes when failures overlap?

In [E04 · The Cost of Coordination](../field-notes/studies.md#e04), several commands from a previous account could arrive after a switch. Omitting each of four local checks in turn damaged 360 histories per test. Since one history could fail in several tests, the 1,440 failures covered **576 distinct histories**. A single shared omission damaged all 576.

Two predictions failed. On the shared layout, we expected the shared omission to cause more incorrect setting observations than the sum across the four separate local tests. Both counts were **480**. Across all layouts, we predicted 145 to 235 correct-looking endings with the shared check missing. We saw 136. Only 96 ended with the complete state correct.

**Post-run comparison.** In 280 of the 480 incorrect observations, the two errors produced different values. For example, when panel 4 should still control the setting, one local omission left panel 3 in control. The shared omission left no owner. A count of incorrect observations alone cannot tell us which failure the user saw.

## What does a shared check buy the reviewer?

In the [five-writer cache task](../field-notes/studies.md#s14), a reviewer must decide whether any allowed order can publish a stale reply. Each question reveals one yes-or-no fact. The reviewer has no execution trace and computation between questions is free. The [worst case](../mathematics/decision-cost.md) takes ten questions with independent local checks. A mandatory shared check cuts that bound to six, one about the rule and five about the routes. If each writer might bypass it, the bound rises to eleven.

[S14 · The Containment](../field-notes/studies.md#s14) separately tested a cascade in which each write can trigger three more, four levels deep. With a faulty local check at the root, the children stopped the next stale writes. With a faulty rule shared throughout the tree, the error reached all $1+3+9+27+81=121$ writes.

| Stale writes in the cascade | Local checks | Shared gate | Proposal executor |
| --- | ---: | ---: | ---: |
| One installed copy of the rule fails | 1 | 121 | 121 |
| Only the root is affected in each design | 1 | 1 | 1 |
| Every writer is affected in each design | 121 | 121 | 121 |

The first comparison holds the number of defective copies fixed. The other two hold the affected writers fixed. Across the study, all 29,464 comparisons with the same writers affected agreed on the recorded histories once route labels were removed.

## Who checks the shared rule?

**The same dependency that lets us establish a guarantee once can carry one mistake to every decision that relies on it.**

**Design implication.** Where a shared rule simplifies review, verify which paths must obey it. Then ask what can independently stop a mistaken decision from taking effect.

In a design editor, one rule might approve changes for every tool. Give the executor write access only to the document the user authorized. Even if the rule approves a different document, the executor cannot change it. It can still edit the wrong layer inside the authorized document.

For the seven writers, [check the history independently](06-correctness-and-history.md#could-the-checker-disagree). Record every arrival, its origin, the active account and every display change, including writes that bypass the gate. Reconstruct each new highest revision from the active account and compare the expected updates with what appeared after each arrival. This catches both forbidden writes and [required updates the rule suppressed](15-reasoning-sufficiency.md#does-the-standard-serve-the-objective). A log kept only at the gate can miss a bypass.

## What remains open

Does maintaining one rule reduce the chance that an omission survives review? To compare expected harm, we would also need to know how often each affected path runs, which failures occur together and what they cost the people exposed to them.

---

[Evidence and limits](evidence.md#evidence-08) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
