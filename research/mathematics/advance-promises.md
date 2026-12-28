# The Promise Before the Read

[Mathematics](README.md) · [Formalism §4](../../FORMALISM.md#4-information-and-choice) · [Future freedom](future-freedom.md#three-questions-about-the-same-preparation) · [Conclusion 02](../conclusions/02-future-freedom.md)

> **An agent can already know that it will be able to answer a question without knowing the answer to that question.**

You can ask a reader to reconstruct a log or to name the next leader if the current one withdraws. You want to choose later. Can the reader promise now to answer either question?

Change one bit on just **four of 20,160 histories**. Every history still permits exactly the same certified answers after five reads. Even the frequencies of the signals at handoff stay the same. Yet the reader loses the right to make that promise on **6,720 histories**.

[Explore the choices](promise/index.html#choices) · [Change four histories](promise/index.html#changes) · [Move the moment of commitment](promise/index.html#timing)

## What the reader knows

Six distinct revision IDs from 1 through 8 arrive in order. Each of the $N=8!/2!=20{,}160$ histories has equal weight. The public record gives the count and maximum $m$. A writer who knows the history and the read limit $b$ sends a fixed $s$-bit label before learning the request. The reader knows the deterministic code and may read up to $b$ IDs, newest first. In the examples below the newest ID is on the right.

Only one request arrives. An **audit** requires the exact chronological order. A **withdrawal** requires the second-largest ID. The same preparation and one rule must serve either request. The reader answers whenever all histories compatible with its evidence agree. Otherwise it refuses and earns zero. Observations are exact. Coding, storage of the rule and inference are free. Message bits and reads have separate limits. There is no other channel.

For a fixed code, let $W$ and $D$ count histories certifying withdrawal and audit respectively within budget. An audit determines the runner-up. Thus the [three scores](future-freedom.md#three-questions-about-the-same-preparation) reduce to

- **Average success** $A=(W+D)/(2N)$ for a request sampled independently of the history, with equal weight on each question.
- **Preserved choice** $P=D/N$ because either request can be answered on precisely the histories permitting an audit.
- **Advance promise** $Q$ equal to the fraction of histories whose public maximum and label alone establish that **every** compatible history permits either answer within budget.

For this reader $Q\le P\le A$. The difference $P-Q$ is exactly the share of histories that permit either answer but share their handoff evidence with at least one history that does not.

## The sharp bound

Fix $b$ and $K=2^s$. For each maximum $m$, group histories by the ordered suffix of length $b$. Write $c_{mi}$ for the size of group $i$ and $N_m=\sum_i c_{mi}$. Stars denote the best score over codes chosen before the request. A different code is allowed for each budget pair.

**Coding connection.** Reconstructing every history after $b$ reads is the shared-information case of [Witsenhausen’s zero-error coding problem](https://doi.org/10.1109/TIT.1976.1055607). The writer knows the public maximum and the suffix the reader can inspect. At handoff the reader has only the public facts and the label. When universal reconstruction is impossible, the bounds below count which histories still permit an exact audit and which justify a promise in advance.

**After inspection.** An exact audit requires a label unique within its group. When the group exceeds $K$, at least one label must repeat. At most $K-1$ histories can then be unique. This gives the [original bound](../../experiments/future-freedom/two-bits-at-handoff/evidence/DERIVATION.md#an-exact-bound).

```math
NP^*=\sum_{m,i} f_K(c_{mi}),\qquad
f_K(c)=
\begin{cases}
c & c\le K,\\
K-1 & c>K.
\end{cases}
```

**Before inspection.** If a label repeats inside even one group, two histories with that label cannot be distinguished by the final read. At handoff the reader cannot yet see the group. That label therefore rules out a promise **everywhere under the same maximum**. At most $K-1$ safe labels remain, each usable at most once per group. Sum over groups within each maximum, then over maxima, before dividing by $N$. When every group fits, all histories can be promised.

```math
NQ^*=\sum_m
\begin{cases}
N_m & \max_i c_{mi}\le K,\\
\sum_i\min(c_{mi},K-1) & \max_i c_{mi}>K.
\end{cases}
```

**One code attains both bounds.** In each group rank the unread prefixes in descending lexicographic order, starting at zero. Give rank $r$ the label $\min(r,K-1)$. Only the last label can repeat. Where any group exceeds capacity, all collisions use the same label. Every other label certifies the promise. The writer ranks the actual prefix. The reader enumerates compatible prefixes using the public facts, label and observed suffix. At handoff it can test the label across every possible suffix.

**Exactly when do the optima differ?** Under a maximum with an oversized group, smaller groups of size below $K$ contribute equally to both counts. Groups above $K$ contribute $K-1$ to both. A group of size **exactly** $K$ loses one advance promise.

```math
N(P^*-Q^*)=
\sum_{m:\,\max_i c_{mi}>K}
\left|\{i:c_{mi}=K\}\right|.
```

The bound matches the rank code’s [recorded counts](../../experiments/future-freedom/two-bits-at-handoff/evidence/results.json) at all 105 pairs of 0–6 reads and 0–14 bits. Only two pairs have a strict gap. Explore the read and bit limits under [What remains possible?](promise/index.html#choices).

| Reads | Bits | $NP^*$ | $NQ^*$ | Groups responsible |
| ---: | ---: | ---: | ---: | --- |
| 4 | 2 | 8,640 | 8,280 | 360 groups of four at maximum 7, alongside groups of six |
| 5 | 0 | 3,960 | 720 | 720 singletons at maximum 7 and 2,520 at maximum 8 |

At five reads the largest group has three histories. Two fixed bits are necessary and sufficient for a universal promise. One bit already achieves $`P^*=Q^*=11{,}760/20{,}160`$. Equality of the optima still leaves room for a different code to attain only the first.

## Four changes

At five reads the original one-bit code assigns 0 to the largest possible oldest ID and 1 to the others. With maximum 8 and suffix `23458`, the oldest ID could be 1, 6 or 7. The three withdrawals require 5, 6 and 7 respectively. This is why the [original prediction of universal withdrawal failed](../../experiments/future-freedom/two-bits-at-handoff/evidence/RESULTS.md#the-prediction-that-failed). There are 600 such suffixes, each forcing at least two failures. The rank code certifies 18,960 withdrawals, 1,200 short of the forecast.

The [parity comparison](future-freedom.md#what-can-the-reader-promise-before-the-first-read) reverses the bit whenever the newest ID is even. The first read undoes the change. The ambiguous pair gets opposite labels for suffixes `23458` and `23485`. At handoff, either label at maximum 8 can now conceal a failure. This also changes the signal frequencies. Can we hold those frequencies fixed?

| History | Original label | Revised label | Audit after five reads | Withdrawal after five reads |
| --- | ---: | ---: | --- | --- |
| `123458` | 1 | 0 | Refuse | Refuse |
| `623458` | 1 | 0 | Refuse | Refuse |
| `723458` | 0 | 1 | Certify | Certify |
| `812345` | 0 | 1 | Certify | Certify |

The first three histories exhaust one group. The last is alone in its group at maximum 8. Reversing entire groups preserves every final verdict. Two flips in each direction preserve the frequency of every maximum and label pair.

At maximum 8, label 0 now permits both answers on **6,718 of 6,720** histories, exactly $3359/3360$ or about 99.9702%. Label 1 permits both on **2 of 8,400**. A 99.9% conditional success threshold would admit label 0 under these weights. A guarantee excludes both labels. Only maxima 6 and 7 remain safe, with 720 and 4,320 histories. No code preserving all final verdicts can lose those promises.

Across the original, parity and four-change codes, $A=16/21$ and $P=7/12$. The advance promise falls from $7/12$ to $1/4$, a loss of **one third of the population**.

**Why four is minimal.** Fix the binary alphabet and every handoff signal count. Preserve each history’s certified answers after five reads. Even if we allow withdrawal verdicts to change, lowering $Q$ under these constraints takes at least four flips. To lower $Q$, a failure must move to label 0 at maximum 8. Only a triple contains failures. Keeping the same unique history forces the pair and the unique history to exchange labels. Three flips change the count of zeros by one. At least one more flip is needed, and the singleton supplies it.

**Where two suffice.** Keep only the signal counts and aggregate final success counts. Flip `123458` and `812345`. The unique member of the triple changes from `723458` to `623458`. Withdrawal and audit totals stay fixed and the same promises disappear, but the successful histories change. A single flip cannot preserve the signal counts.

## When can the reader commit?

Spend $t$ of the $b$ reads before the request, leaving $b-t$ for the chosen branch. Keep the code and total limit fixed. Let $H_t(h)$ contain histories sharing the maximum, label and first $t$ observations of history $h$. Let $J_b(h)$ indicate that both requests are certifiable by the final read. Then

```math
Q_t=\frac1N\sum_h\min_{h'\in H_t(h)} J_b(h'),
\qquad Q=Q_0\le Q_1\le\cdots\le Q_b=P.
```

The histories counted by $Q_t$ form [Pawlak’s lower approximation](../../FORMALISM.md#promising-a-choice-before-inspection) of the histories on which both answers will be certifiable. Each read can only shrink the compatible set or leave it unchanged. At the last read the verdict is constant across that set. The reader may know **that an answer will be available** long before it can give that answer.

**A stronger control.** The four changes above affect some intermediate answers. After one read, certified withdrawals fall from 4,320 to 3,480. Instead, starting again from the rank code, flip `182345`, `682345`, `782345` and `812345`. All four now share the newest four IDs, `2345`. Two flips each way preserve every observation frequency through read four.

At that fourth read, label 0 admits runner-ups 5, 6 and 7 under either code. Label 1 admits 5 and 6 originally, then 5 and 7. Both labels remain ambiguous for both requests. Every affected earlier observation contains one of those ambiguous groups. At read five the flips again exchange labels on whole groups. **Every history keeps its answer or refusal for each request at every depth.** The advance promise still falls by 6,720.

| Histories with a promise by read five, $NQ_t$ | $t=0$ | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original rank code | 11,760 | 11,760 | 11,760 | 11,760 | 11,760 | 11,760 |
| Parity | 5,040 | 11,760 | 11,760 | 11,760 | 11,760 | 11,760 |
| Four changes | 5,040 | 10,919 | 11,639 | 11,739 | 11,755 | 11,760 |
| Stronger control | 5,040 | 10,920 | 11,640 | 11,740 | 11,758 | 11,760 |
| **Both answers already certifiable** under each code | **0** | **0** | **0** | **0** | **360** | **11,760** |

If the user needs assurance before deferring a decision, the timing of that assurance determines whether the user can afford to wait. The stronger control moves that assurance in time without changing when any answer becomes available.

## Evidence and scope

The [original investigation](../../experiments/future-freedom/two-bits-at-handoff/evidence/SCOPE.md) established the joint bound and reported the rank code’s advance counts. The [earlier assessment](../../docs/attribution.md#research-provenance) (p. 2) supplied the parity comparison. The [referee report](../../docs/attribution.md#research-provenance) *CAPE and the value of keeping choices open*, p. 7, supplied the sharp advance bound and the four-change construction with its minimality argument. The exact gap identity, two-change boundary, stronger control and timing comparison are retrospective follow-ups.

The [independent check](../../scripts/advance_promises.py) recomputes these comparisons from the finite population. Run `python3 -B scripts/advance_promises.py` from the repository root. The results concern exact evidence, fixed-length messages and the specified reader. They establish no rates for deployed agents.
