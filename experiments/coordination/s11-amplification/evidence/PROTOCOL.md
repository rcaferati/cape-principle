# S11 · The Amplification

## Pre-execution commitment

Does excess harm grow as two listeners share more destinations? Hold the number of requests per listener fixed within each sweep. Vary overlap separately from route size, delivery order and where duplicates are checked. This is a synthetic one-revision experiment. No production stores, real timing, model trials or paid calls. We know S08–S10 and the counting identities implied by the rules. Test exact deductions, including controls that should challenge a blanket claim of amplification.

### Contract and fixed work

One revision R arrives. There are 2n installed stores, numbered 1 through 2n, initially empty. A and B each request saves in n distinct stores, in ascending route position j from 1 through n. A uses store j. B uses store j for j ≤ k and store n+j otherwise. Thus k destinations are shared. Only the first k B destinations move. The inventory and 2n scheduled slots stay fixed as k changes at fixed n.

Before disabling listeners or cutting routes, require every store in the union of the two original routes to save R exactly once by the last slot. The union has 2n−k members. All other stores must stay untouched. This union changes across overlap levels. It never changes between the four arms, cuts, orders or policies for a given n and k.

A slot consumes its scheduled route position even if suppressed. Enabled, uncut requests are offered to the rule. A publication commits immediately. No retries, expiry, parallel races or feedback. There is one outcome per slot.

### Frozen grid

Loop in the following order, slowest to fastest.

1. Destinations per listener n in 1, 2, 3, 4, 8, 16, 32.
2. Overlap k from 0 through n inclusive, step one.
3. For n ≤ 4 take every 2n-letter word with n A and n B in lexicographic order, preserving each listener's internal route order. At 8, 16 and 32 take exactly A then B in batches, B then A in batches, (AB) repeated n times, (BA) repeated n times, in that order. Do not weight the four large schedules as if they represented all possible orders.
4. Cut code 0 intact, then 1 when k > 0, then 2 when k < n. Code 1 suppresses B's first request into shared store 1. Code 2 suppresses B's final request into its private store 2n. Keep A and every other slot unchanged. Never reclassify a removed destination as optional.
5. Rule IDs 0 through 4 below.
6. Listener mask 0 neither, 1 A only, 2 B only, 3 both. The low bit enables A and the next bit enables B. Check the mask before the cut.

Each line of cases.txt is `n k order cut policy mask`, separated by single spaces. The order is the literal word. Stop after the prescribed grid. All raw files end with LF.

### Five rules

| ID | Rule | Admission test |
| --- | --- | --- |
| 0 | Always | Publish every offered request. |
| 1 | One gap | Store 1 always publishes. Every other store checks its own receipt for R. This deliberately defective control tests a bounded excess. |
| 2 | Last receipt | Keep one receipt across both listeners. Refuse only if the last successful publication was for this same store and revision. A disabled, cut or refused slot leaves the receipt unchanged. |
| 3 | Per store | Each store accepts R only if it has no receipt for R. |
| 4 | Global | The first publication of R anywhere blocks every subsequent request. This deliberately overbroad control can hide missing saves. |

Clear storage and receipt state between histories. R is constant throughout a history. Each language emits one space-separated token per slot. A token is the letter D (disabled), C (cut), R (refused) or W (written) immediately followed by the decimal destination ID, including when nothing is written. The fixed order identifies the listener. The full trace determines every intermediate write count and the retained receipts under the rule.

### Outcomes and causal checks

Measure total writes, duplicates (each publication after a store's first for R), required stores with no publication at T = 2n and first duplicate tick (one-based, −1 if absent). Check every destination and retain per-slot records. A group contains the same n, k, order, cut and policy under the four masks. For each count except first duplicate tick publish [neither, A only, B only, both, I], with

$$
I=H(AB)-H(A)-H(B)+H(\varnothing).
$$

Primary outcome is duplicate-save interaction with intact routes. Zero duplicates is useful only alongside full required coverage. A missed-save contrast can be positive even when the joint run misses nothing, since either single listener can cover a shared obligation. Report absolute counts as well as contrasts.

Compare adjacent k levels at the same n and order. Separately inspect fixed k as n grows, and the full-overlap diagonal k=n. Distinguish a rising curve from a one-time step, a plateau or zero. A flat or negative result challenges growth for that rule on that interval. Exhaustive small orders get equal weight only within the specified size and overlap. Record the exact sum over orders for the last-receipt check at n=k=4. Check whether the two visits to a shared store are consecutive among offered requests.

For the cut comparisons, subtract cut duplicates from intact duplicates, and intact misses from cut misses, with both listeners enabled. Inspect the affected store IDs. In particular test whether one removed request can change a *different* store's fate under a shared receipt. A change after cutting a private request may be paid for with lost required work.

### Decisions and verification

Commit this document and predictions.json before writing the scored programs or running any S11 trial. Then pin the generator, three language implementations, compiler identifiers, scorer, independent checks and corruption tests before the first execution. Evaluate every forecast once as an exact integer equality, retain misses, document any technical correction and suspend conclusions if runtimes or the independent reconstruction disagree.

Use strict TypeScript, its erased JavaScript twin with equivalent normalized compiler output and a separate native Koka implementation. Reconstruct all inputs, admissions, writes, first errors, missed stores, contrasts, scores and visualization payload independently in Python. Require rejection of altered evidence, including common errors across the languages. The grid describes the stated synthetic mechanism. It cannot estimate production probabilities, agent performance, language quality or the outcome of other scheduling models.
