# E03 · The Cost of Forgetting

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/future-freedom/e03-cost-of-forgetting` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html) · [Recovery budgets](index.html#coverage) · [Future choices](index.html#choice) · [Frozen protocol](FORECAST.md) · [Predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 3](../README.md)

**Two reads leave exactly 96 possible histories on each side. In one case all 96 agree on what to do next. In the other, they disagree.**

We tested what survives when an earlier controller hands off its work before it knows the next question. All four controls, one exact counting prediction and seven numerical estimates held. The independent verifier reproduced 28,952 histories and 162,400 display steps. The price in this study is the number of additional revision IDs read. We have yet to measure energy use or reasoning effort.

## Start with the opening pair

Select **02 · Where it sits**. Withdraw the highest revision, 7. Read at most two entries from the newest end of each log.

| | History A | History B |
| --- | --- | --- |
| Arrivals, oldest first | 7 3 2 1 6 4 | 7 6 1 2 3 4 |
| Every display snapshot | 7 7 7 7 7 7 | 7 7 7 7 7 7 |
| Active IDs in descending order | 7 6 4 3 2 1 | 7 6 4 3 2 1 |
| Log writes / sorted index writes | 6 / 12 | 6 / 12 |
| Two reads, newest first | 4, then 6 | 4, then 3 |
| Histories compatible with those reads | 96 | 96 |
| Required replies among them | 96 require 6 | 72 require 6 and 24 require 5 |
| Actual answer | 6 | 6 |
| Minimum reads for a guarantee | **2** | **5** |

The controller receives the length, the leader and the public domain rules. The reader sees the complete records for inspection. The controller cannot use the table’s hidden facts, including the fact that we deliberately paired two histories with the same active IDs.

Four positions are still hidden after the two reads. One must contain 7. The other three use three of the four unseen lower IDs. There are four ways to choose those three IDs and 24 ways to order the hidden positions. In A, seeing 6 settles the withdrawal immediately. In B, one of those four choices omits 6. For instance, `1 2 5 7 3 4` also fits the known length, leader and two reads, yet requires 5.

Under uniform weighting both observations leave $\log_2(96)$ bits of uncertainty about the past. A leaves **zero** uncertainty about the reply. B leaves $-0.75\log_2(0.75)-0.25\log_2(0.25)\approx0.811$ bits. This is a post-run calculation for these observations. In B, after four reads, only four histories remain and they split two against two. A particular read can reduce the number of candidate histories and make the answer less certain on that path. This does not imply an increase in average conditional entropy.

> **The value of a memory depends on which distinctions a future decision can recover within its budget.**

## Three ways to fail

In **01 · The missing fact**, both $(5,2)$ and $(5,3)$ display 5 twice. Withdrawing 5 requires 2 or 3. With only the maximum and length, no amount of additional reading can decide between them. With a log, one read suffices for each of these two histories. A policy that insists on buying the entire log refuses at that same one-read budget.

| Failure | Test | What can change it |
| --- | --- | --- |
| Lost | Even complete access permits conflicting replies | Preserve another distinction or add an independent source |
| Priced out | A sufficient observation exists beyond the budget | Change the access path or pay for more reads |
| Missed | A sufficient observation is affordable but the controller declines it | Change the reading policy |

The first two are limits of the selected representation and access contract. The third measures what the controller leaves unused. All three may end in a safe refusal. An unsupported guess can be correct by chance, and a wrong answer is recorded separately.

For prefix $x$, question $t$ and architecture $s$, let $C_s(x,d)$ contain the histories compatible with the facts observed by depth $d$. Write $f_t$ for the required reply. For the nested log,

$$
d_s^*(x,t)=\min\{d:\,|\{f_t(h):h\in C_s(x,d)\}|=1\}.
$$

Use infinity when the set of sufficient depths is empty. A guarantee is affordable at budget $b$ if $d_s^*\le b$. For the ranked index, a direct read of the second slot reaches the withdrawal answer in one step if public evidence alone does not suffice. Even revealing the entire sorted set cannot recover arrival order.

This extends [E01’s decision test](../../../information/e01-entropy-of-consequences/evidence/README.md), [E02’s distinction between holding information and reading it](../../../information/e02-cost-of-remembering/evidence/README.md) and [F09’s question about which actions an earlier choice leaves available](../../f09-canon/README.md).

## What was frozen

Enumerate every ordered selection of two through six distinct IDs from 1 through 8. Each history feeds the same three representations. On separate branches deliver revision 4, withdraw the leader or request an exact chronological audit. A repeated delivery of 4 is idempotent. Budgets run from zero to six additional IDs per request. There are 315 combinations of length, budget, request and representation. Summed over their histories, those views classify 1,823,976 cases. They reuse the same histories.

- **Maximum** preserves the public count and leader only. In **04 · A free answer**, six distinct arrivals with highest ID 6 imply all of 1 through 6. Withdrawing 6 is therefore free.
- **Log** preserves every arrival. The selective policy reads newest first and stops at the first sufficient observation or at the budget. The bulk policy handles free cases, then buys all entries or refuses before reading.
- **Index** keeps the active IDs in descending order without timestamps. In **03 · The lost order**, inspect two different orders of the same set. Even a complete index admits all $n!$ permutations.

The length, distinctness rule, known ID range and absence of other recovery sources are essential assumptions. The display trace and preparation costs remain outside the controller’s view. The log and index each store $n$ IDs beyond the public facts. At length six their preparation writes total 120,960 and 272,160 respectively across all histories. Writes, slots and reads are reported separately. Inference, output, discovery, verification and physical storage have no price in the read budget. This isolates evidence access and cannot establish the cheapest end-to-end implementation.

## Six arrivals, 20,160 histories

Every ordinary arrival is certified from public facts. Maximum certifies 720 withdrawals and zero ordered audits. Index certifies all withdrawals with one read and zero ordered audits at any budget. Log outcomes follow.

| Available reads | Selective withdrawals | Reads spent on withdrawals | Bulk withdrawals | Selective audits |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 720 | 0 | 720 | 0 |
| 1 | 3,120 | 19,440 | 720 | 0 |
| 2 | 5,520 | 36,480 | 720 | 0 |
| 3 | 7,920 | 51,120 | 720 | 0 |
| 4 | 10,320 | 63,360 | 720 | 0 |
| 5 | 13,560 | 73,200 | 720 | 3,960 |
| 6 | 20,160 | 79,800 | 20,160 | 20,160 |

**The controller matters.** At three reads, the bulk rule safely refuses 7,200 affordable withdrawals in addition to the 12,240 genuinely beyond budget. Selective reading delivers 7,920 versus 720 under the same cap. It also spends 51,120 reads against the bulk rule’s zero. At six reads they tie on coverage and selective reading spends 79,800 against 116,640 for bulk withdrawals.

**Accuracy can conceal ignorance.** Always guessing one below the leader hits 15,120 of 20,160 withdrawals, or 75%. Only 720 answers, **3.57% of all requests**, are logically guaranteed. Another 14,400 match by luck and 5,040 are wrong. These figures depend on the chosen distribution. The guarantee tests all compatible histories individually.

## Which future should remain available?

The [future-choice slider](index.html#choice) is an explicitly post-run analysis. With five reads, give each history equal weight and let $a$ be the fraction of requests that are audits. The remainder are withdrawals. Each request has its own allowance.

$$
F_{\rm log}(a)=\frac{13{,}560(1-a)+3{,}960a}{20{,}160},
\qquad F_{\rm index}(a)=1-a.
$$

At an equal mix, Index leads **50% to 43.45%**. The rates tie at **62.5% audits**. The log leads above that share. This calculation assumes that the request mix is independent of history.

Now require both options to be affordable on the same prefix before learning which one will be requested. Index preserves both for **zero** histories. Log preserves both for **3,960**. An ordered audit determines the runner-up, so every log that can certify the audit can also certify a withdrawal. This compares two separately budgeted possible futures. It makes no claim about executing both sequentially.

Average coverage and keeping every option available are different objectives. They can select different architectures.

## Frozen scorecard

| ID | Criterion | Frozen | Observed | Result |
| --- | --- | ---: | ---: | --- |
| P1 | Known withdrawal pair | 2 | 2 | Held |
| P2 | Controls matching endings and traces | 3 | 3 | Held |
| P3 | Outcome partition or coverage violations | 0 | 0 | Held |
| P4 | Minimum-depth contradictions | 0 | 0 | Held |
| P5 | Impossible Maximum withdrawals at length six | 19,440 | 19,440 | Held |
| P6 | Log withdrawals at two reads | 4,900–6,400 | 5,520 | Held |
| P7 | Reads spent in P6 | 35,600–37,500 | 36,480 | Held |
| P8 | Ordered audits at five reads | 3,400–4,400 | 3,960 | Held |
| P9 | Lucky withdrawal guesses | 13,300–14,900 | 14,400 | Held |
| P10 | Log strictly ahead of Index across 35 length and budget pairs | 16–18 | 16 | Held |
| P11 | Matched pairs with different two-read withdrawal affordability | 50,000–110,000 | 83,840 | Held |
| P12 | Affordable withdrawals missed by bulk at three reads | 6,500–8,050 | 7,200 | Held |

### Why the counts fit together

These observations are **post-run deductions**. Twelve passing criteria do not supply twelve independent confirmations.

- P5 and P9 explain much of P6, P7 and P12. There are $6!=720$ forced cases. In 14,400 other histories the leader’s immediate predecessor is present. Exactly 2,400 place it in any particular position. Through four reads, selective withdrawal coverage is therefore $720+2{,}400b$. At two reads the controller spends one on 19,440 histories and another on 17,040.
- P8 follows because the one unread entry is known if the set was forced or the missing entry must be the leader. That gives $720+19{,}440/6=3{,}960$.
- P10 includes 15 settings in which the whole log is affordable. The only partial-access Log win is at length two with one read, where 29 certified withdrawals plus 29 audits beat 56 withdrawals alone. Index wins 14 settings and five tie.
- P11 counts **unordered pairs**, with histories reused across pairs. Matching the full screen trace and active IDs leaves 83,840 pairs. Also matching Index preparation writes leaves 8,660. Matching the first log read as well leaves 1,360. The opening pair comes from this last subset. **Another matched pair** cycles through these examples.

## Independent verification and reproduction

The [six-file manifest](freeze.sha256) was pinned in [lock.mjs](lock.mjs) and its digest announced before the first trial. The local timestamp is 2026-12-21 22:51:31 UTC. There is no third-party timestamp certification.

- Manifest SHA-256 — `6ca13f36ce23560f9d9bc341207b541bb28090c8edbe5ae94e2b629f22aac4c6`
- Results SHA-256 — `1432b1de5da73db8b163c75be02c2732fcdb23aa8cd76d5cced1db9e0316a1d9`

[JavaScript](protocol.mjs) partitions legal histories by successive observations and stops when the possible replies agree. The [independent Python verifier](verify.py) derives minimum and maximum possible runners-up from unseen IDs and counts legal order completions combinatorially. It checks exact JSON fields and types, all display steps, retained state, changed slots, minimum depths, aggregate outcomes, scores and browser bytes. It imports no experiment code.

The silent control matched no traces. Inserting an illegal zero before the correct sequence passed all 28,952 endpoint checks and failed every complete trace. [Negative tests](audit.test.mjs) require rejection of 17 altered copies. [Post-run tests](experiment.test.mjs) and [replay tests](observations.test.mjs) cover observation consistency, matched pairs, refusal witnesses and the choice comparison.

Each entry of `rows` is `[order,display,descendingIDs,indexWrites,withdrawDepth,auditDepth]`. The first three fields are digit strings. Entries of `views` are `[length,budget,request,store,delivered,lost,priced,reads,bulkDelivered,bulkReads]`. Missed affordable deliveries equal `delivered - bulkDelivered`. The `guesses` rows split guaranteed, lucky and wrong replies.

Open [index.html](index.html) directly. For the optional [browser test](check-page.mjs), [set both `PLAYWRIGHT_ENTRY` and `CHROME_PATH`](../../../../CONTRIBUTING.md#optional-study-toolchains) and run `python3 -B scripts/extended.py E03 --browser` from the repository root. It covers the 315 views, 336 guided replay settings, 11 widths, custom inputs and the exact JSON download offline.
