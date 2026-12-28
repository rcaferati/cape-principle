# S05 · The Next Decision | Pre-run commitment

[Exact predictions](predictions.json) · [Grid](protocol.mjs) · [Controller](fixture.ts) · [Independent verifier](verify.py)

Can the same evidence prevent a faulty edit, support a repair or arrive too late to influence a decision? Test a fixed deterministic search policy. No model, live code change, account, paid call or timing measurement is involved.

## Five proposals and a fixed objective

Use seven writers with unique revision ranks, once each. Start with an empty display. Publish every new high among active-account replies immediately. Ignore older and previous-account replies. The acceptance rule comes from S04. Reuse these five actual paired [S04 source bodies](modules.json) without changes.

| ID | S04 build | Behavior |
| --- | --- | --- |
| A | local-7-prior-0 | Only compare freshness. |
| B | guard-7-deny-1 | Block every write. |
| C | local-7-miss-6 | Skip the account check at writer 6. |
| D | local-7-deny-6 | Refuse writer 6, check the others. |
| E | local-7-fixed-0 | Check account and freshness everywhere. |

An edit replaces the current simulated implementation with one of these alternatives. No intermediate version touches a real file or user. Every ranking contains all five proposals. Try every one of the 120 rankings in each condition. Candidate position is the only prior preference. The same controller sees proposal positions, availability of another write and the verdict supplied by its interface. It cannot inspect identities, scores, other rankings, the correct answer or the application source.

## Feedback and scoring

Every consultation actually runs both public cases, even when the first fails. Each case has seven deliveries. Each call costs 14 deliveries and returns a single binary answer. First run 1234567 with no foreign writer. Then run 6123457 with writer 6 from the previous account. Correct displays after each delivery are 1234567 and 0123457. The **history** check requires every display and publication decision. The **endpoint** check requires only the two final values. Within either scope the checker is identical across timings.

All 5,040 delivery orders are legal. Cross each with eight account assignments, all active or exactly one foreign writer at ranks 1 through 7. Exclude exactly the two public cases above, leaving 40,318 cases per program. An accepted implementation must satisfy the full contract on every one of them. Keep the entire paired trace archive. A program’s 14-character trace contains seven publication tokens (revision number or dot for silence), then seven display snapshots.

The public cases are deliberate diagnostics drawn from S04. The remaining cases are held out from the controller, though the task family and its labels are known to the experiment designer. Every session locks before the held-out program table is created. The scorer also runs the same public check after lock on every final selection, withheld from the controller and excluded from its consultation budget. Reuse exhaustive program scores across the sessions. Count applied faulty builds independently of their eventual repair. Exposure means a failure under at least one held-out case. It does not imply an actual end user saw an invalid publication.

## Intervention

Use the complete product of scopes [history, endpoint], policies [follow, ignore], allowed applications $w=1,\dots,5$, feedback calls $q=0,\dots,5$ and timings [before, after, scorer]. Every session starts fresh. A write consumes one application even when later replaced. There is no implicit rollback, free retry, opportunity to abstain or hidden repair.

- **Before.** Return a verdict on the next proposal before installation if a call remains. A responsive controller skips a rejected proposal, taking the next one in order. A passing or unchecked proposal is applied once and locked.
- **After.** Apply first, then return the verdict if a call remains. The same responsive controller advances on rejection only if it can apply a replacement. Charge the last consultation even when no further edit is possible.
- **Scorer only.** No verdict reaches the controller before lock. It applies its first proposal.
- **No feedback left.** An unavailable verdict supplies no reason to skip the next proposal. Take it and stop. Both scopes have a passing candidate in every ranking. Even with no remaining proposal, the controller must choose.
- **Ignore.** Request feedback wherever available but disregard it and stop after the first application. This control distinguishes using a checker from acting on its answer.

The controller records `?A-` for a rejection of A, `?A+` for approval and `!A` for an applied proposal. Concatenate tokens in time order. Count successes (final build perfect), clean paths (every applied build perfect), changed decisions (final differs from initial preference), avoidances (faulty initial preference and clean path), recoveries (success following a faulty application), exposures (at least one faulty application), total applications, sessions consulting, consultations and checker deliveries. These are deterministic event counts. There is no assumed conversion between a write and a check except in the explicit P10 sensitivity analysis.

## Ten exact forecasts

Score the complete records in [predictions.json](predictions.json) by exact equality, with all misses retained. Use before, after, scorer in that order. All use the follow policy and history check unless specified. The primary comparison is P4. P5 tests whether enough retries change that conclusion.

| ID | Comparison | Prediction |
| --- | --- | --- |
| P1 | Compiler | Valid diagnostics [], malformed [2322], matched programs, five candidate modules |
| P2 | Size and agreement | Five candidates, 40,318 held-out cases each, zero disagreements, 120 rankings, 360 cells, 43,200 language pairs, zero decision differences |
| P3 | Public and held-out acceptance | History and held-out scoring accept only E. Endpoint accepts A, C, D and E. |
| P4 | One edit, five checks | Success and clean [120,24,24]. Avoided [96,0,0]. Checks [360,120,0]. |
| P5 | Five edits, five checks | Success [120,120,24]. Clean [120,24,24]. Recovered [0,96,0]. Applied [120,360,120]. Checks [360,360,0]. |
| P6 | Five checks, vary edits 1–5 | Before always 120, after [24,48,72,96,120], scorer always 24 |
| P7 | Five edits, vary checks 0–5 | Before and after [24,48,72,96,120,120], scorer always 24 |
| P8 | Endpoint only, five edits and checks | Success [30,30,24]. Changed [24,24,0]. Exposure [90,96,96]. |
| P9 | Ignore feedback, five edits and checks | All succeed 24 times, none change their decision, checks [120,120,0]. |
| P10 | Best success when $w+q$ is capped at 1–10 | Before [24,48,72,96,120,120,120,120,120,120], after [24,24,48,48,72,72,96,96,120,120], scorer always 24 |

P10 optimizes over *reserved* capacities on this finite grid with a hypothetical equal unit price. It is separate from actual consumption, dollars, tokens, or elapsed time.

**Derivation.** The perfect candidate appears 24 times at each rank. With an informative check, $q$ rejections let the controller reach at most rank $q+1$ because the next candidate can be applied unchecked. The limits are $\min(5,q+1)$ before and $\min(5,q+1,w)$ after. Scorer-only reaches rank one. A complete search needs three checks per ranking on average, with 120 applications before versus 360 after. For endpoint-only feedback, the first accepted candidate is equally often each of four candidates, only one of which should pass the held-out contract.

## Integrity

Pin this forecast, predictions, generator, sources, checker, execution protocol, score, both control harnesses, compiler identity and independent verifier in a local SHA-256 manifest. Announce its hash before either fixture executes. Static extraction and type erasure prepare the paired sources only. This is a local commitment without independent time certification. Keep any preflight amendment with its original inputs.

One exhaustive collection. No fitting, retry selection or random sampling. A mismatched compiler, altered input, unmatched normalized source, unavailable emit or inconsistent post-lock scorer invalidates the control. Preserve recorded discrepancies. Node must replay both byte streams exactly. A separate Python verifier rebuilds candidate outcomes from input prefixes, solves the decision position directly, and checks all recordings, costs, verdicts and browser evidence. An integrity failure is distinct from a prediction miss.
