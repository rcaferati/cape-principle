# How much information buys back a choice?

[The preservation of future freedom](../../../../research/mathematics/future-freedom.md) · [Original E03 protocol](../../e03-cost-of-forgetting/evidence/FORECAST.md)

**Status.** These are deductions from known E03 results and a specification of a new deterministic extension, written before running the extension. The replay checks a construction against a mathematical upper bound. It reuses the original histories. It supplies no new sample of agent behavior.

## The contract

Six distinct revision IDs arrive from 1 through 8. Each of the $8!/2!=20{,}160$ ordered histories has the same weight. The handoff exposes the count and maximum $m$. Later the reader chooses **one** request. They may withdraw the maximum and ask which ID should replace it, or ask for an exact chronological audit. A reply must be correct on every history consistent with the evidence. A refusal earns zero.

Keep E03's log. Allow the reader to inspect at most $b$ IDs, newest first. The one change is to allow the writer to leave an $s$-bit message at handoff. It knows the history and the agreed read budget, and must write the message **before** learning the request. The reader knows the encoding. Neither party has another channel. A bit has a storage and communication cost of its own. We do not price the computation or convert bits into reads.

## An exact bound

Group histories that share $m$ and the same ordered suffix of length $b$. Call one group $C$ and let $c=|C|$. Fewer reads cannot distinguish any two of its members. Each group can reuse the same $K=2^s$ messages since the reader can see the suffix within budget.

An audit identifies one history exactly. It is possible only when that history has its own message within its group. Whenever the reader can audit, it can also compute the runner-up. Consequently the **maximum number of histories in this group preserving both options** is

$$
f_K(c)=
\begin{cases}
c & c\le K,\\
K-1 & c>K.
\end{cases}
$$

**Upper bound.** When $c>K$, some message must describe at least two histories. That leaves at most $K-1$ messages for individual histories. When $c\le K$, there are only $c$ histories to serve.

**Construction.** Within each group, sort the unread prefixes in descending lexicographic order, oldest ID first. Give the history of zero-based rank $i$ the message $\min(i,K-1)$. Every group attains its bound. The writer can compute the message before the question, and one decoder can apply the same rule to any observed suffix. No choice depends on an answer the reader cannot observe.

For the collection of groups $\mathcal C_b$ and $N$ histories, the resulting optimal share and the minimum fixed message size for universal coverage are

$$
P^*(b,s)=\frac{1}{N}\sum_{C\in\mathcal C_b} f_{2^s}(|C|),
\qquad
s_{\rm all}(b)=\left\lceil\log_2\max_{C\in\mathcal C_b}|C|\right\rceil.
$$

This counts **histories**, with one vote per history. It uses uniform weights and a fixed message length. A different source distribution, variable-length channel or different set of questions can change the optimum. In particular, the proof uses the fact that the audit distinguishes every history and determines every other requested answer.

## Work through five reads

Only the oldest ID is missing. If the suffix omits the public maximum, the missing ID must equal it. Otherwise the missing ID can be any unused ID below that maximum. There are $m-5$ such IDs.

| Size of group | Number of groups | Histories | Explanation |
| ---: | ---: | ---: | --- |
| 1 | 3,960 | 3,960 | The maximum is 6, or a larger maximum is the missing ID. |
| 2 | 1,800 | 3,600 | Maximum 7 is visible in the suffix. |
| 3 | 4,200 | 12,600 | Maximum 8 is visible in the suffix. |

There are $\binom{m-1}{5}6!$ histories with maximum $m$. In one sixth the maximum comes first. This gives 720 histories with maximum 6, 4,320 with maximum 7 and 15,120 with maximum 8. The singleton count is $720+(4{,}320+15{,}120)/6=3{,}960$.

With one bit, the writer can simply answer **“Was the first ID the largest of the possible missing IDs?”** A yes identifies it. A no identifies it in a pair and leaves two possibilities in a triple. If the runner-up is uncertain, the only distinction needed is whether the missing ID is $m-1$. Whenever that ID is a candidate, it is the largest one. Thus this same bit also settles every withdrawal.

For example, let the five visible IDs, in chronological order, be `2 4 6 8 1`. The possible first IDs are 3, 5 and 7. The bit separates 7 from the pair 3 and 5. In the latter pair the correct withdrawal answer is 6 in both cases, even though the exact audit remains ambiguous.

## Checks declared before the extension

1. The unmodified decoder at zero bits will reproduce the original certified withdrawal and audit counts at all seven budgets.
2. With five reads and one bit, all 20,160 withdrawals will be certified. Exactly $3{,}960+3{,}600+4{,}200=11{,}760$ histories will retain both options. No one-bit code can do better on both-option coverage.
3. Two bits will be necessary and sufficient for all 20,160 histories at five reads. A three-symbol alphabet would already suffice.
4. Before reading, the public maximum alone will certify the five-read promise on only 720 histories at zero bits. With our one-bit code, the maximum and message will certify it on 11,760. The latter count is specific to the code. A different labeling can preserve the same branches and change which promises the reader can recognize early.
5. The maximum group sizes for $b=0,\ldots,6$ will be $15{,}120, 2{,}520, 360, 60, 12, 3, 1$. At zero reads the largest group has maximum 8. For $b\ge1$, a suffix containing 8 leaves the most completions, $(8-b)!/2!$. The minimum message lengths are therefore **14, 12, 9, 6, 4, 2, 0** bits.
6. Across all 105 pairs of budgets $b=0,\ldots,6$ and message sizes $s=0,\ldots,14$, the constructive decoder will attain the bound. It may use a different encoding at each pair. We claim optimal joint coverage, with no general claim about optimal withdrawal coverage or advance recognition.

At five reads the first bit should rescue 7,800 histories and the second 8,400. This is a small counterexample to a universal claim of diminishing returns from additional information under a guarantee requirement.
