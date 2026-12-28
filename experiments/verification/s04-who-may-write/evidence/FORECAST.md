# S04 · Who May Write? | Pre-run commitment

[Machine predictions](predictions.json) · [Protocol](protocol.mjs) · [Generated sources](modules.json) · [Independent verifier](verify.py)

Can we change where a guarantee lives while preserving every useful write? How many decisions must a maintainer update? What is the consequence of leaving one decision unchanged, or making one site refuse everything?

## Fixed contract and change

Use S03’s all-display task at sizes $n=1,\ldots,7$. Each writer delivers a distinct revision equal to its rank, exactly once. Start with an empty display (0). All $n!$ delivery orders are legal. An eligible revision higher than every eligible revision received so far must publish immediately and exactly once. No other write is allowed. Inspect the publication and visible value after every delivery.

Before the change all revisions belong to the active account. A revision-only check is sufficient. After the change, a callback from the previous account may arrive after a switch. It must have no effect on the active account, even if it carries a higher revision. Model no foreign delivery ($f=0$) and exactly one foreign delivery at each possible rank ($f=1,\ldots,n$). The account is fixed during the replay. No duplicate replies, concurrency within a callback, deferred execution, account collisions or failing executors.

Every combination starts with fresh state and the same input order in both languages. No model, application, real account, network, time measurement or random sampling is involved. All starting implementations must agree on every all-active order. Count a trace once per build, language and order even when another build has identical output.

## Three implementations

1. **local**. Each writer owns its predicate and its assignment to the display.
2. **guard**. Every writer proposes to one synchronous commit operation. Only that operation tests permission and writes to the display.
3. **pure**. An isolated transition takes state and a reply, returning the next state, optional effect description and operation counts. A separate synchronous executor applies each proposed effect once. Writers cannot access this executor through the returned interface.

In the complete builds count distinct membership predicates and assignment sites from the actual generated JavaScript bodies. Exclude initialization, the pure transition’s internal next state and the instrumentation. These counts reflect the selected source structure. A bulk edit may change multiple sites at once. Distinguish policy sites from authority to execute effects even when their counts match. The generated catalog is a convenient way to freeze distinct bodies before execution. No runtime flag selects a policy inside a build.

| Build | Tested inputs | Purpose |
| --- | --- | --- |
| prior | $f=0$ through $n$ | Revision check alone. Positive baseline on clean traffic, negative control on foreign traffic. |
| fixed | $f=0$ through $n$ | Account check first, then revision check. Preserve all authorized publications. |
| miss | $f=0$ through $n$ | Leave exactly one local site on the prior rule, once per site. For any single-site implementation this is already the prior build. |
| deny | $f=0$ | Make exactly one site reject everything. All other sites stay fixed. Test every site separately on clean traffic. |

A site is the unit of intervention. One failed shared site affects more writers than one failed local site. Report individual sites and denominators, with no assumption that all faults occur with equal probability. A single missed site is a controlled counterfactual, not a rate of developer mistakes. The generated missing-site builds also test whether each separate policy body is necessary in this implementation.

## Recorded evidence

- Each condition stores both complete event streams in lexicographic order. For each order the first $n$ characters encode writes (a digit or a dot for no publication) and the next $n$ encode the display snapshots. Preserve unchanged values. Count distinct visible publication histories with dots removed.
- Score final state, exact full history and correct ending with an earlier violation. **Unsafe** counts schedules displaying a previous account’s reply. **Blocked** counts schedules missing at least one required publication. These can overlap. Separately count total writes, wrong-account writes and required writes skipped. A valid update is judged against the eligible arrival prefix, independent of a corrupted display.
- Count decisions, account checks, revision comparisons, pure transition calls and executed effect descriptions separately. A denial is one decision and skips both checks. A prior predicate skips the account check. Updated code skips the revision comparison for foreign replies. The pure transition returns its costs to preserve purity. Instrumentation is excluded. These operation counts do not estimate elapsed time, memory cost or reasoning effort.
- Compare source erasure and strict TypeScript emit under the same printer. Check the separate malformed assignment. A toolchain mismatch, incomplete emit, mismatched program or unequal cost counters stops collection. Keep evidence of recorded language differences and prediction misses. Compare to an independent reconstruction after the run.

## Ten exact predictions

Use design order local, guard, pure. Within each vector increase size, rank or site from 1. Record one verdict per complete prediction, exact equality only. No calibration, exclusions or resampling. An integrity failure is separate from a forecast miss.

| ID | Quantity | Prediction |
| --- | --- | --- |
| P1 | Valid diagnostics, malformed diagnostics, normalized equivalence, generated builds | [], [2322], true, 111 |
| P2 | Builds, differing language condition streams, fixed design disagreements, old vs fixed all-active disagreements | 111, 0, 0, 0 |
| P3 | Membership sites and display assignment sites by size | Both measures grow 1…7 locally and stay at 1 in guard and pure. |
| P4 | Clean fixed local histories and passing schedules by size, total fixed violations for each design across all traffic | [1,2,4,8,16,32,64], [1,2,6,24,120,720,5040], [0,0,0] |
| P5 | Seven writers, fixed, all eight account conditions, per design | 282240 decisions, 282240 membership checks, 246960 revision comparisons and 99504 writes each. Only pure has 282240 transition calls and 99504 executed effects. |
| P6 | Seven writers, prior local unsafe schedules by foreign rank | [720,840,1008,1260,1680,2520,5040] |
| P7 | Seven writers, prior, foreign traffic summed across ranks, per design | 13068 unsafe histories, 8028 hidden failures, 13068 foreign writes and 8028 required writes skipped |
| P8 | Seven writers, one policy site omitted, unsafe schedules per site across all 35280 foreign schedules | Local [720,840,1008,1260,1680,2520,5040], guard [13068], pure [13068] |
| P9 | Seven writers, one site denies all, schedules with required writes blocked per site across all 5040 clean orders | Local [720,840,1008,1260,1680,2520,5040], guard [5040], pure [5040] |
| P10 | Prior local foreign writes and missed publications by size, plus seven-writer denied publication counts summed over each design’s single-site denial builds | [1,3,11,50,274,1764,13068], [0,1,5,26,154,1044,8028], [13068,13068,13068] |

## Why these predictions

Under the prior policy, rank $i$ publishes exactly when it arrives before all higher ranks. That occurs in $n!/(n-i+1)$ orders. The same condition makes its denial visible on clean traffic. Sum over ranks to obtain $n!H_n$ publications, where $H_n$ is the harmonic sum. Excluding one rank leaves $n!H_{n-1}$ required writes for that foreign condition, with $H_0=0$.

A foreign publication below the highest rank will eventually be overwritten by an eligible higher rank. A foreign maximum leaves an incorrect endpoint. The predicted hidden count is $n!(H_n-1)$. The total number of required writes skipped under the prior rule also equals $n!(H_n-1)$, by subtracting the valid prior publications from all required publications. Their equality is aggregate. A single schedule may suppress several updates or none.

Fewer sites should change the maintenance obligation without reducing the number of checks at runtime. A defect in the single decision point should also reach more inputs. Pure separation should preserve public behavior under this synchronous executor, while requiring an explicit transition and an effect route.

## Integrity

Freeze both forecasts, the generator, complete paired catalog, harness twins, protocol, malformed input, compiler settings and fingerprints, scoring, runner and independent verifier in a local SHA-256 manifest. Announce the commitment before executing the experiment. Local time is not externally certified. Any preflight amendment must retain the previous commitment and explain what failed before collection.

Run the entire grid once. Further runs must match the saved outputs byte for byte. Python reconstructs the admitted ranks for each build, derives every value from each input prefix and checks actions, costs, outcome counts, predictions and browser evidence. It does not execute TypeScript. Node independently repeats the actual compiler and fixture runs.
