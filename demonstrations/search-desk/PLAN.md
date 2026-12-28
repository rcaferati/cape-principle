# Search Desk · Predictions before execution

**Question.** Can two implementations enforce identical freshness guarantees with different numbers of policy decisions in the source? How much work does each do at runtime, and what can one omitted check break?

This is a deliberately constructed, exhaustive demonstration. Its mathematical predictions follow from the declared program and scheduler. There is no training, sampling, model judge or production traffic. No genotype or personal records enter the example.

## Contract

- The operator submits **Eye** (revision 1) and then **Eye color** (revision 2). On submission, update the query and local URL representation, reset the displayed fields to loading, reset the selection and issue one request each for results R, filters F and count C. A fifth-field extension also requests suggestions S. Submissions are synchronous. We count async operations separately.
- Each successful results response contains a nonempty ordered list. Accepting it changes results and selection atomically and issues a preview P for its own first item and revision. A preview accepted later changes only the preview. Ordinary response writes leave other fields alone. Only a submission resets the desk. Loading and empty messages derive from the displayed state. Empty data is a separate implementation check outside the enumerated model.
- A writes through independent callbacks. B logically cancels obsolete responses with one local revision test per handler. C uses one admission rule before a pure transition produces any update or follow-up command. Neither protected design assumes that an in-flight network request can be physically stopped. All submitted requests return exactly once. No retries, faults, manual selections or hidden batching.
- Final correctness requires every field to be current, selection and preview to agree with the new results, and query and URL to match the second submission. A fully stale result means all asynchronous fields are old. Mixed covers the other incorrect combinations. Independently, **unsafe** means any response wrote after its revision expired, even if the final screen recovered. No stale request may initiate a preview under a protected policy.
- Resource counters per schedule are issued requests, accepted response commits (one atomic logical write each), obsolete commits, executed revision checks and unused response slots. Include work before the second submission. A skipped response belongs to an unissued request. Count neither a check nor a write for that slot. Exclude fixed submission work and the test harness. Do not infer CPU time, render count, human effort or model tokens from these counters.

## Paired schedules

Lowercase denotes revision 1. Uppercase denotes revision 2. Generate permutations in the order of the alphabet `rRfFcCpP` or `rRfFcCpPsS`, subject to r preceding p and R preceding P. Every architecture sees the same *potential* response slots. A slot is inert if the corresponding request never started. Schedules with the same effective trace can thus appear more than once. This is intentional pairing, with no claim of equiprobable real traffic.

1. **overlap** · Issue both submissions before any response. Primary panel.
2. **preview** · Accept r before the second submission, then play all legal suffixes. This exercises an already requested obsolete preview.
3. **extension** · Add S to both queries under overlap. The fifth independent handler must join the same protection contract.
4. In the two four-field panels omit each B check in isolation and disable C's shared check separately. In the extension omit only the new B check. A missing check changes admission alone. These are specific faults, with no assumptions about how often they occur.

## Falsifiable predictions

[Numeric predictions](predictions.json) give eleven measurements for each of 20 panel and implementation pairs. Resource columns are constant per schedule. All others count schedules or distinct final vectors. Require exact agreement, including zeroes. Preserve and report any difference. Do not tune predictions after observing output.

1. For n fields under overlap there are (2n)! / 4 potential orders, 2^n terminal origin vectors for A and one each for B and C. A's fully current fraction is 1 / (3 × 2^(n−2)). B and C must agree on every action, slot, value and request, including intermediate screens. C should have no runtime check advantage over B.
2. Every full overlap schedule exposes at least one stale write in A. In the preview panel, a missing local P check now matters, while a missing R check has no effect. This probes a blind spot in the primary test.
3. Count explicit sites that decide freshness in the concrete implementations. B uses four sites, five with the extension. C uses one in both sizes. Missing S in B should spoil half the extension's final screens. Bypassing the single gate of C should recover all of A's behavior. Count locations and blast radius separately. A shared rule can concentrate risk. These implementation measures are proxies for review scope only.
4. In small controls exercise isolated queries, empty results and repeated identical search text under separate revisions. Verify that accepting novel current results, selection, preview and suggestions remains possible. A frozen screen fails the contract.

## Evidence

Seal this plan, the numeric predictions, the executable component, schedule generator, runner and lock code with SHA-256 and a local UTC timestamp before executing any example or test. Record the lock with the observed results. The lock is local evidence of order, without external timestamp attestation. Keep a separate independent Python implementation using permutations and precedence algebra. Require agreement on each histogram, aggregate and ordered digest of schedule, decisions and terminal revisions. Reject altered evidence in negative tests. Ship the live browser replay with the same frozen component and verified summaries.

## Derivation behind the forecast

Write 1 for the older revision and 2 for the active one. The outcome vector is ordered R, F, C, P and optionally S. In the overlap scenario, swapping each R/P pair to enforce causality divides (2n)! by four. The two chains admit six interleavings. In two, both new replies win, in two both old replies win and in two they split the wins. Each of the n−2 unrelated pairs halves the all-new count independently. The integrated count for a correct A screen is therefore (2n)! / (12 × 2^(n−2)). Symmetry gives the fully old count. Every binary origin vector occurs. Each schedule also accepts all n obsolete responses.

For preview already in flight, r has happened before reset. Of the remaining seven events only R must precede P, giving 7!/2 schedules. The new preview wins in two of the three orders of R, P and p, and F and C both win in one of four relative orientations. Hence 420 correct screens. R is always new. With an omitted local guard for an independent pair the old reply wins half the time. Omission of P cannot hurt if the old preview was never issued. It can hurt in exactly one third of the in-flight orders. An obsolete R accepted without its guard can issue an extra preview, which a still-active P guard rejects.

Each ordered digest hashes ASCII lines of the form `schedule:actions:vector` with a trailing LF. Plus records an accepted event, minus a rejected response and dot an unissued slot. The in-flight scenario includes the first r in the digest. The test of policy placements counts distinct active handler decisions in B and the common gate in C, with the same request driver and no other freshness checks that influence admission. An instrument observing a stale write after the fact is excluded.
