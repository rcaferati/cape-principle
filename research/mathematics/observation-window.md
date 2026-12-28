# The Two Clocks of a Promise

[Mathematics](README.md) · [Original X05](../../experiments/information/x05-observation/README.md) · [The Promise Before the Read](advance-promises.md) · [Explore the comparison](observation/index.html)

When two observers have each looked once, have they spent the same amount to get there?

An editor requests a title change from “Studies” to “Research”. The user wants to decide later whether to check the entire edit or just the title and accent color. A reader can inspect fields one at a time. A trusted receipt can report several facts at once, provided someone set up the log before editing.

**Which observer can promise more depends on when the user needs an answer about that future choice.**

## The eight documents

The title either changes as requested or stays put. Accent and Layout can each change or stay intact. The eight combinations have equal weight. A correct “no” counts just as much as a correct “yes”. The promise concerns the ability to give a verdict. It says nothing about whether the edit was successful.

Allow three calls and charge one for setup. Targeted reads spend one call on the write, then inspect title and Accent. The receipt spends one on setup, one on the write and one to learn whether the title changed and how many neighbors changed.

| When the promise is due | Targeted reads | Trusted receipt |
|---|---:|---:|
| Before spending anything | 0/8 | 0/8 |
| After one observation each | 4/8 at call 2 | 6/8 at call 3 |
| After two calls each | 4/8 | 0/8 |
| After three calls each | 6/8 | 6/8 |

At two calls, readers who saw an unchanged title can already say that both checks fail. The receipt has yet to arrive. At three calls both schedules can decide either question in six cases, and answer 14 of 16 possible document–request pairs. **They lose different choices.**

- Reads leave the full check open on documents 1 and 5. The title is correct and Accent is intact, but Layout is unknown.
- The receipt leaves the Accent check open on documents 3 and 5. The title is correct and one neighbor changed, but which one? Document 3 changed Accent. Document 5 changed Layout.

These are the [original document IDs](../../experiments/information/x05-observation/evidence/README.md#smallest-example-and-independent-check). The individual verdicts depend on different information. An answer to either question alone need not determine the other.

## One preparation and two clocks

This is a retrospective extension. [X05](../../experiments/information/x05-observation/evidence/README.md) priced a guaranteed decision for a specified check. Here the user reserves a choice. We fix the observation schedule in advance, permit refusal and measure coverage at a fixed budget.

Take $n$ neighbors, including Accent. All $N=2^{n+1}$ immutable documents are equally likely. The two requests have equal weight independent of the document. Both require the requested title. One additionally requires all neighbors intact, the other only Accent. At $n=1$ the two requests coincide. Evidence is exact. The observer can answer only when all documents consistent with its final evidence agree on the requested verdict.

Both schedules include the write. Targeted reads inspect title, Accent, then the other neighbors in fixed order. The receipt requires $f$ setup calls before the write and one observation afterward. It reports title success and the total number of changed neighbors. With room for another observation, read Accent. The reader always has its remaining scheduled calls, even after the user chooses. There are no early exits. Retention, inference and communication are free.

Follow the [three coverage measures](future-freedom.md#three-questions-about-the-same-preparation). **A** counts certified verdicts among $2N$ document–request pairs. **P** counts documents for which either request can be answered at the end, divided by $N$. **Q** counts documents on which the current evidence guarantees that ability, divided by $N$.

For terminal indicators $X_g(h)$, write $J(h)=\min_g X_g(h)$. Let $H_t(h)$ contain every document sharing the current signal with $h$. Then

$$
Q_t=\frac{1}{N}\sum_h\min_{u\in H_t(h)} J(u).
$$

The **observation clock** advances only when evidence arrives. The **call clock** also charges for setup and the write. At zero we start before setup. A completed schedule keeps its final signal. With $c$ calls spent, the number of observations equals $\max(0,c-1)$ for reads or $\max(0,c-f-1)$ for the receipt, capped at the schedule’s last observation. Calls measure work here. They need not have equal elapsed time.

Each new signal refines the previous partition. A safe cell can only split into safe cells. Consequently $Q_t$ never falls. At the end $J$ is constant within each cell, giving $Q_{\rm end}=P\le A$.

## Derivation

### Targeted reads

With total budget $B\ge 1$, the reader gets $r=\min(B-1,n+1)$ observations. If all fields fit, it can promise a verdict on every document before beginning. Then $A=P=Q_t=1$.

Otherwise the all-neighbor question stays open exactly when none of the inspected fields violates its condition. An unseen field could still change the answer. This event has probability $2^{-r}$, including the case $r=0$ when the title is unseen. A wrong title or changed Accent settles both questions negatively. By the time a later neighbor reveals a violation, the Accent verdict is already known. At $r\ge 2$ the Accent question is always decidable.

$$
P_R=1-2^{-r},\qquad
A_R=\begin{cases}P_R & r<2,\\ (1+P_R)/2 & r\ge 2.\end{cases}
$$

After $i\le r$ observations, a prefix with no violation could still end in ambiguity. All other prefixes ensure both verdicts. Thus $Q_R(i)=1-2^{-i}$ for an incomplete schedule.

### Trusted receipt

The schedule is unavailable if $B<f+2$. With $B\ge f+3$ the receipt settles the full check and the extra Accent read settles the other. At one neighbor a count alone identifies Accent. Either condition gives universal coverage even before looking.

Otherwise $B=f+2$ and $n\ge 2$. A missing title settles both questions negatively on half the documents. With the right title, only zero or $n$ changes identify Accent. Those two additional documents give

$$
P_C=\frac12+2^{-n},\qquad A_C=\frac{1+P_C}{2},\qquad
Q_C(0)=0,\qquad Q_C(1)=P_C.
$$

Before the receipt, one possible ambiguous document prevents a universal guarantee. The receipt itself is the last observation.

## When the lead reverses

If either schedule is universal, it can already promise everything. A strict lead in preserved choice cannot reverse in that case. With both feasible and incomplete, $B=f+2$ and $r=f+1\le n$. After one observation the receipt leads by $2^{-n}$. Reads finish ahead exactly when

$$
1-2^{-(f+1)}>\frac12+2^{-n}.
$$

For $f=0$ reads lose. With $f\ge1$, reads reach at least $3/4$. The receipt reaches at most $3/4$, with equality only at $n=2$, where incomplete reads and a positive fee force $f=1$. Thus the strict reversal occurs exactly when $n\ge3$, $1\le f<n$ and $B=f+2$.

For example, add a third neighbor to the opening case. After one observation the receipt leads **62.5% to 50%**. At the deadline reads lead **75% to 62.5%** on preserved choice and **87.5% to 81.25%** on delivery.

**With equally weighted documents and equal calls spent, a strict lead in preserved choice never reverses.** When both schedules are incomplete and the fee is positive, the receipt guarantees nothing until the last call. Reads finish at least tied. When the fee is zero, both first observe on the last call. A tie at the deadline can still conceal an earlier difference, as the eight documents show.

An engineering decision follows. If the user needs assurance after two calls in the opening case, prefer targeted reads. If the interaction waits for each system’s first observation, the receipt covers more documents at that point but takes an extra call. If the user can wait for three calls, compare which failures matter. Increasing the fee to two makes the receipt unavailable at that budget. Keeping the original fee and adding a fourth call lets both schedules cover all eight documents.

### How document weights can reverse the lead

In a retrospective check outside the prediction grid, keep $n=2$, $f=1$ and $B=3$. Change only the probability $p$ that Accent stays intact, with $0<p<1$. Title success and Layout preservation each still have probability $1/2$, and the three fields remain independent. All eight documents remain possible. The same signals justify the same promises, now weighted by document probability.

At call two, a wrong title settles both checks. A correct title still allows an intact Accent, leaving Layout unresolved after the final read. The receipt has no signal yet and an ambiguous outcome remains possible. Hence $Q_R(2)=1/2$ and $Q_C(2)=0$ on the call clock.

At call three, reads leave the full check open exactly when the title is correct and Accent is intact. The receipt leaves the Accent check open exactly when the title is correct and one neighbor changed. For either state of Accent, exactly one of the two equally likely Layout states gives that count. Thus

$$
Q_R(3)=P_R=1-p/2,\qquad Q_C(3)=P_C=3/4,\qquad P_R-P_C=(1-2p)/4.
$$

Reads keep the lead below $p=1/2$, tie there and **lose the lead above it**. At $p=2/3$, reads lead $1/2$ to zero at call two, then trail $2/3$ to $3/4$ at call three. Each schedule always settles at least one of the two checks, so delivery $A=(1+P)/2$ has the same threshold. Neither observer loses an existing guarantee.

## Verification and limits

The [predictions](observation/predictions.md) distinguish the known example from the analytical forecasts recorded before the wider enumeration. All five checks held. The grid crosses eight sizes, five fees and ten budgets. Of 400 settings, 280 admit both schedules. The other 120 keep only reads. This gives 680 schedules and 9,220 individual checkpoints across both clocks.

| Test on feasible pairs | Checked | Strict reversals of the terminal P lead |
|---|---:|---:|
| First observation | 280 | 21 |
| Equal calls spent, including zero | 2,200 | 0 |

The [independent enumeration](../../scripts/observation_window.py) groups documents by actual transcripts, checks both verdicts in every final group and reconstructs which earlier groups justify a promise. It also reconciles receipt ambiguity with the original X05 results. The [comparison](../../scripts/observation-check.mjs) checks the prediction digest and compares every integer count with the [interactive calculation](observation/model.js).

For the retrospective check, the verifier classifies all eight documents together before counting the four with Accent intact and the four with Accent changed separately. Reads preserve choice on two and four respectively. The receipt preserves choice on three in each group. Weighting the two rates by $p$ and $1-p$ verifies the formulas throughout the open interval. The grid and interactive comparison retain equal weights.

Run from the repository root.

```sh
node scripts/observation-check.mjs
python3 -B scripts/observation_window.py --json
```

Each JSON row gives neighbors, fee, budget, schedule, delivered pairs, documents preserving choice, then promise counts by observation and by call starting at zero. Divide the first count by $2N$ and the others by $N$.

These frequencies describe the specified grid. The schedules are fixed, the receipt is accurate and future observations are guaranteed. Different field orders, adaptive strategies, unreliable logs, different document weights or real latency can change the comparison. No claim of optimality over all policies or performance on deployed agents follows.
