# E03 · The Cost of Forgetting

**Pre-run protocol.** Freeze this file, [the bounds](predictions.json), implementation, scorer, entry point and separate Python verifier. Announce the SHA-256 of their manifest before enumerating or measuring any E03 prefixes. Retain misses and report amendments. One exhaustive pass, no sampling, no retries for a better score, no paid calls. The [case study](../README.md#e03--the-cost-of-forgetting) gives the historical pair (5,2) and (5,3). Treat it as a control.

## One history, three possible futures

Build every ordered prefix of length $n=2,\ldots,6$ without replacement from revision IDs 1 through 8. Use ascending length and lexicographic order. Process the pair 52 and 53 as the first check before the sweep. Every revision is legitimate. The display starts blank and must show the largest ID seen so far after each arrival. At a handoff the next controller receives only the public length $n$, the visible leader $m$, the rules of this finite domain and the chosen recovery channel. It has no earlier display trace, source, address, clock, preparation bill, enumeration rank or private scratch from the builder. The earlier sender cannot be contacted.

After the handoff reveal **one** operation. Each branch starts from the same prefix and terminates after a reply or a refusal. There is no transfer between branches.

| Operation | Required exact reply |
| --- | --- |
| arrive | Deliver revision 4. Repeating an ID here is idempotent. Return the greater of 4 and $m$. |
| withdraw | Withdraw $m$ and return the largest remaining ID. |
| audit | Return the original IDs in their exact arrival order, including arrivals that made no visible change. |

All rows have equal weight within a length. A response must be uniquely justified for all histories consistent with what has been observed. A lucky guess is a separate outcome. Silent failure and an extra illegal write are invalid even if the final value matches.

## Three representations

| Channel | Retained beyond the public facts | Permitted reads |
| --- | --- | --- |
| Maximum | Nothing | None |
| Log | $n$ IDs in arrival order | Read the most recent unread entry, one at a time. No seeking, skipping, extra metadata or index. |
| Index | $n$ active IDs sorted from highest to lowest, with no timestamps | Read a chosen rank directly. |

Use exactly the same original prefix in all three cases. Prices measure **extra IDs retrieved** after the handoff. Every ID read costs one. The budget $b$ ranges from 0 through 6 inclusive. Inference using observed facts and public constraints is free. Each fresh branch gets its own allowance. This measures access to information, with no assumption about the relative speed of sorting, storage or inference on physical hardware.

Track preparation separately. The public display and count are common. Maximum writes no extra slots, Log appends one per arrival, Index inserts into a descending compact array and writes the new slot plus each shifted slot. Record every display snapshot, the ordered log, the descending array and its total changed slots. Retention and preparation never leak to the controller. Do not add slots, writes and reads into a single cost. Count neither logical erasures nor joules.

## Which facts suffice?

For each request, partition prefixes by controller observations. For the log at depth $d$ this is $(n,m,\text{last }d\text{ IDs})$. For Maximum it is $(n,m)$. For Index with no read use $(n,m)$, and with one read add the selected value. The complete descending set is also an upper bound on what any sequence of index reads could reveal.

Let $Y$ be the required reply. The first depth $d^*$ at which the possible $Y$ values form a singleton is the minimum certifying depth. Use infinity if even complete access is ambiguous. A log's observations are nested, making all its shorter reads insufficient by construction. With Index a paid read of rank two suffices for a withdrawal whenever inference alone does not suffice. A complete set still admits every permutation. The public length matters. If $n=m$, all IDs up to $m$ must have appeared and no read is necessary to identify the runner-up.

Use the following disjoint outcomes for the controller that stops at the first certificate.

- **Delivered** when $d^*\le b$. Return that sole reply.
- **Lost** when $d^*=\infty$. Refuse safely. This is an information boundary under the declared representation and recovery channels.
- **Priced out** when $b<d^*<\infty$. Refuse safely. The evidence exists.

For a finite depth charge $\min(d^*,b)$ reads, including partial work before refusing. Impossible branches are known to be impossible from the request and channel, and spend zero. A selective log controller evaluates after every read. Its behavior must depend only on the current observation. It cannot inspect the hidden prefix to decide whether to begin.

**Bulk controller.** The same public inferences are allowed at depth zero. Otherwise require the entire log before answering. If $b<n$, refuse without starting. If affordable, read all $n$ entries. For Maximum and Index leave the controller unchanged. A bulk refusal when $d^*\le b$ is a **missed affordable recovery**. Keep this separate from wrong replies. The two controllers share the same evidence, access rules and prices.

**Unguarded controller.** With just the public facts, always answer. For arrivals use the required maximum rule. For withdrawal return $m-1$. For audit return the lexicographically smallest compatible order, $1,2,\ldots,n-1,m$. Classify each response as guaranteed, correct by luck or wrong. Do not credit an ambiguous reply merely because the true history agrees with it.

**History controls.** Check the running display after every initial arrival. A correct implementation emits the exact trace, a silent one emits nothing and a faulty one emits an extra zero before the correct trace. Record correct final displays and complete traces separately. An independent verifier must reconstruct each prefix answer and price, all delivery and refusal counts, the controls, verdicts and browser evidence.

## Frozen criteria

P1–P4 are controls. P5 is a combinatorial prediction. P6–P12 are estimates. The [machine-readable ranges](predictions.json) are inclusive. Use exact integers and score every criterion. The counts are related and supply no statistical confidence level.

| ID | Observation | Expected |
| --- | --- | ---: |
| P1 | Among 52 and 53, count cases with display 55, descending IDs equal to input, log withdrawal and audit both certifiable in one read | 2 |
| P2 | Controls matching the expected number of correct endings and traces, respectively all/all, zero/zero and all/zero | 3 |
| P3 | Views violating the outcome partition, delivering less than bulk, missing an ordinary arrival or failing with a fully affordable log | 0 |
| P4 | Prefixes where a withdrawal is free exactly when $n=m$ fails, or an ordered audit needs fewer than $n-1$ log reads | 0 |
| P5 | Lost Maximum withdrawals at $n=6$ | 19,440 |
| P6 | Log withdrawals delivered at $n=6,b=2$ | 4,900–6,400 |
| P7 | Log reads actually spent for P6, including safe refusals | 35,600–37,500 |
| P8 | Log audits delivered at $n=6,b=5$ | 3,400–4,400 |
| P9 | Lucky Maximum withdrawal guesses at $n=6$ | 13,300–14,900 |
| P10 | Length and budget pairs where Log strictly beats Index on combined withdrawal and audit deliveries, out of 35 | 16–18 |
| P11 | Unordered pairs of distinct length-six prefixes with identical full display traces and identical active IDs but different affordability of log withdrawal at $b=2$ | 50,000–110,000 |
| P12 | Affordable log withdrawals missed by bulk at $n=6,b=3$ | 6,500–8,050 |

For P10 use one withdrawal and one audit per prefix on separate branches. There is no pooling of budgets. For P11 group by display and descending array and count each affordable–unaffordable pair once.

**Rationale before the run.** At six arrivals, only a completely filled lower range should force the previous leader from Maximum alone. That leaves $8! / 2! - 6!$ impossible withdrawals. A high neighboring ID in the tail should often certify withdrawal early. Full chronological audits usually need the last unread item, though sometimes the visible maximum supplies it. A plausible runner-up guess could therefore look much stronger than its assurance. We expect order to let Log overtake Index near full access. We also expect a substantial number of pairs where the display and active set agree and the location of evidence alone changes affordable recovery. Partial reads may cost work even when the controller eventually refuses.

## Interpretation

These are finite guarantees relative to declared observations. Changing the alphabet, uniqueness rule, public count, retained metadata, available sources or retrieval order changes the question. Never infer irrecoverability just from a policy refusing. Never infer safety from matching endpoints. Compare [E01](../../../information/e01-entropy-of-consequences/evidence/README.md) for decision sufficiency, [E02](../../../information/e02-cost-of-remembering/evidence/README.md) for maintenance costs and [F09](../../f09-canon/README.md) for the future choices an earlier decision preserves.
