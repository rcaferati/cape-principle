# 03 · The Intelligence of Forgetting

[All conclusions](README.md) · [The Energy study](../field-notes/studies.md#e01) · [The Architecture of Capacity](14-computational-value-of-environmental-architecture.md)

## Where the question started

Seven revisions of a document can arrive in any order. The reader wants to see the highest-numbered revision received so far. How much of the past must an agent reconstruct each time a message arrives?

Suppose revision 5 is on screen and revision 4 arrives. Whether the reader saw 1, 2 or 3 on the way to 5 makes no difference. Every one of those pasts gives the same answer. Keep 5.

## The hypothesis

> **Intelligence can simplify future decisions by understanding what it must remember and what it can safely forget.**

> *Remembering enough to make a choice can mean forgetting too much to preserve the freedom to choose.*

In [S03 · The Growing Repository](../field-notes/studies.md#s03), the display accepts new revisions and keeps all earlier ones eligible. For positive revision numbers, start with $m_0=0$. If $m_t$ is the highest number seen after $t$ arrivals and $r_{t+1}$ arrives next, the display follows one rule.

$$
m_{t+1}=\max(m_t,r_{t+1}).
$$

As long as no revision is withdrawn, a lower number can never take the lead again. Here, **forgetting** means we can stop consulting older entries even if the log stays intact.

At step $t$, a full rescan reads all $t$ entries. A running maximum needs just the new entry. Summing those history reads over $n$ arrivals gives

$$
R_{\mathrm{scan}}(n)=\sum_{t=1}^{n}t=\frac{n(n+1)}{2},
\qquad R_{\mathrm{running}}(n)=n.
$$

History reads grow quadratically for the scan and linearly for the running maximum. At seven arrivals that means 28 reads versus 7, with the same display after every step in [all 5,040 orders](04-expressive-and-operational-complexity.md#how-a-single-comparison-preserves-every-required-sequence). S03 supplied the rule. How does an agent find it?

## When the representation must change

Two small examples show what the maximum forgets when the brief changes. E03 specified the two-arrival withdrawal example in advance as control P1, separate from the six-arrival study.

| New requirement | Two histories with the same visible result | What the next decision needs |
| --- | --- | --- |
| [E01 · Freeze the display on closure](../field-notes/studies.md#e01) | Both `2, 1` and `2, close` show 2 twice. | When 3 arrives, only the open display should advance. A flag recording closure suffices for arrivals. |
| [E03 · Withdraw the leader](../field-notes/studies.md#e03) | Both `5, 2` and `5, 3` show 5 twice. | Withdrawing 5 requires 2 in one history and 3 in the other. Keep the runner-up for one withdrawal or make it recoverable. |

## What must survive context compression?

**A summary can preserve the ability to continue a line of thought while diminishing the freedom to reconsider it.**

Imagine two conversations about the [three onboarding drafts](../../docs/readme/three-drafts.png). In both, the designer keeps the single-screen form as a finalist. The other finalist is the two-step form in one conversation and the inline review in the other.

After compression, the agent has the same three drafts and the same one-sentence summary, “Correct the typo in the single-screen form.” That is enough for the edit. Then the designer asks, “Show me the other finalist.” The two conversations require different answers, and the summary leaves the agent unable to tell them apart.

With two known alternatives, [one bit](../../FORMALISM.md#4-information-and-choice) identifying the other finalist would have sufficed. A link to the original decision also works if the agent can retrieve it in time and within budget.

Before compressing a conversation, ask which decisions the user may need to revisit. Keep the distinctions those decisions depend on or a reliable way to recover them.

## When does remembering pay?

In [E02 · The Cost of Remembering](../field-notes/studies.md#e02), a reader asked 64 questions, equally divided among the four highest ranks. The answers stayed the same. Only the timing changed. A four-slot index cost 1,594 modeled units in either session, including construction, upkeep and queries. Each read of a stored slot cost 16 units, even during upkeep.

With five entries, rescanning cost 968 units. Each scan averaged 15 units excluding the appends both methods shared, already cheaper than a 16-unit lookup. With twelve entries, rescanning cost 2,536 units. At 39.5 units per scan, just 24 questions in the same proportions repaid the cost of building and maintaining the index.

## What changed after testing

[E05 · The Physical Machine](../field-notes/studies.md#e05) compared two supplied programs. Keeping the maximum used less estimated process CPU energy per verified trace in all 48 pairs on one machine.

[E06 · The Intelligent Machine](../field-notes/studies.md#e06) gave a local model access to the history and two registers. The model wrote its own programs in a restricted language. All six programs produced the required displays. Three rescanned the history. Three kept the maximum.

**The three programs that kept the maximum still missed the read budget.** They read the newest value twice per update. On the hidden tests, each of those three programs used 2,686 history reads instead of 6,781, a **60.39% reduction**. The limit was 1,343. A hand edit after scoring reused the result and met the limit without changing any display.

A [retrospective check of E07B](../field-notes/studies.md#e07b) found the same double read in three of six fresh programs on the same task. E07B’s primary prediction failed. At 600 J per session, starting with the supplied running maximum led at both reliability thresholds. The [earlier reversal](../field-notes/studies.md#e07a) did not recur.

## What remains open

Can an agent recognize when a change in the brief makes a forgotten distinction matter again? At equal reliability, can later savings repay the cost of finding, checking and maintaining the representation?

The read counts describe the programs the model wrote. E06 measured energy across generation, retries, verification and background activity. Too few comparable measurement windows and failures on later changes left the energy question open. Neither measure isolates how much reasoning the agent needed to find the rule.

---

[Evidence and limits](evidence.md#evidence-03) · [Challenge this conclusion](../../CONTRIBUTING.md#challenge-a-claim) · [All questions](README.md#conclusions)
