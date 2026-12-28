# E01 · The Entropy of Consequences

**Pre-run protocol.** Freeze the specification, generator, scorer, implementation and independent verifier before generating any schedule, distribution or prediction verdict. Announce the SHA-256 of the manifest before execution. Retain misses. If a correction is necessary, preserve the original commitment and explain exactly what changed.

## The question

How much information about an event order must an observer retain to reproduce a specified answer? If two histories answer the same way now, can they require different actions next?

[Case Study 3](../README.md) already reports a retrospective uniform seven-revision calculation from [S03](../../../coordination/s03-growing-repository/evidence/README.md). Its 64 publication sequences, 429 snapshot histories and entropy figures are calibration examples. S03 already gives the publication-count formula. We use those facts as controls only. The new workloads introduce closure, mirrored probability distributions, eight events and tests of future decisions. All numerical forecasts concern eight events.

## Fixed trials

Use every permutation in increasing digit order for each size $n=3,\ldots,8$. No sampling, adaptive stopping, model calls or external data. For each size:

- **Open.** Deliver revisions 1 through $n$ exactly once each.
- **Closing.** Replace revision $n$ by a single close event, encoded as 0. Revisions 1 through $n-1$ and the close each arrive once. A close as the first event is legal. Subsequent arrivals remain in the audit record but have no effect on the display.

The display starts at 0, meaning blank. While open, publish an arriving revision immediately if and only if it exceeds the displayed value. Ignore all other arrivals. The required answer for a given order is deterministic. A recorded row contains the $n$ order digits, then the published digits without placeholders, then the $n$ display values after each event. Zero means close in the input and blank in snapshots. The four views of the same run are:

1. **Final.** Last display value.
2. **Publications.** Sequence of displayed revisions when the display changed, possibly empty.
3. **Snapshots.** Display after every event, including steps without a change.
4. **Audit.** Exact event order. The above views can all be recovered from it.

As negative controls, a silent implementation never publishes. A second publishes every revision before closure, even if that makes the display regress. Count matching endpoints and matching entire display histories over unweighted orders for both. Check the valid implementation against an independent rule for every step.

## Probability and information

The marked event is the highest revision in Open and the close in Closing. Let $j$ be its zero-based position. Give each order integer mass $1$ (uniform), $2^{n-1-j}$ (early), or $2^j$ (late), normalized separately. All orders have positive mass. The early and late distributions are reversals of one another. The two modes assign the same mass to corresponding orders under relabeling. Use both as controlled contrasts. No claim about frequencies in an actual application.

For order $x$ of weight $w_x$, total weight $M$ and deterministic answer $y=f(x)$ with total weight $m_y$, compute entropy in bits. Compute residual uncertainty by summing within the groups independently of the entropy subtraction.

$$
H(Y)=\sum_y\frac{m_y}{M}\log_2\frac M{m_y},\qquad
H(X\mid Y)=\sum_x\frac{w_x}{M}\log_2\frac{m_{f(x)}}{w_x}.
$$

Use double precision without rounding to score. Require absolute agreement within $10^{-9}$ bits with the independent audit, exact counts, exactly matching rows and witnesses. Count distinct answers separately. The Shannon entropies describe the specified distribution. They give neither a live-memory requirement nor energy usage.

## One more event

Visit each distinct prefix once, including empty and complete. Both observers know prefix length. Try each unused event, including a close where available. Also, on a separate branch, allow exactly one withdrawal of the displayed revision when still open and nonempty. In this branch the newest remaining delivered revision becomes visible, or blank when none remains. The branch ends there. The new request is common to both compared prefixes. No probabilities apply to these probes.

For each branch, compare five summaries of a prefix. Keep just its current value, publication history, snapshot history, the pair (closed flag, current value), or the complete prefix. Group by length, summary and next event. A group is ambiguous if different prefixes require different next display values. Report the number of probes, groups and ambiguous groups. Reject a summary for this branch as soon as a counterexample exists, then finish enumeration to count all ambiguities. For reproducibility select the first witness in order of (prefix length, smaller prefix, larger prefix, next symbol) using digit order and `?` for withdrawal. A successful probe set certifies this bounded next-step contract only.

## What we predict

P1–P5 check identities, implementation controls and consequences of the rules. They include familiar cases. P6–P12 are estimates for the reserved size, including the possibility of misses. Evaluate the entire conjunction of each criterion. All bounds are inclusive.

| ID | Criterion |
| --- | --- |
| P1 | Every view preserves or increases entropy as the observation becomes more detailed. Entropy plus nonnegative residual recovers input entropy within $10^{-9}$ bits in every cell. |
| P2 | Every early and late pair has equal input entropy to within $10^{-9}$ bits. All three distributions have the same distinct answer count for each view. |
| P3 | At eight events Open has 1, 128, 1,430 and 40,320 groups in view order. Closing has 8 endings, 128 publication histories and 40,320 audit orders. |
| P4 | At eight events Open, silence passes no endpoint or history. Publishing everything passes 5,040 endpoints and one history. In Closing, silence passes 5,040 endpoints and histories. Regressing passes more endpoints than histories there. |
| P5 | At sizes 4–8, the guarded pair handles all ordinary arrivals. The full prefix handles both branches. In Closing the shortest snapshot collision for an ordinary arrival needs two events. With either mode the shortest withdrawal collision for the guarded pair also needs two. |
| P6 | Open under uniform weights has 5.05–5.40 bits of publication entropy. |
| P7 | Closing increases uniform publication entropy over Open by 0.15–1.10 bits. |
| P8 | Closing produces 500–1,250 distinct snapshot histories. |
| P9 | In Open, late publication entropy exceeds early by 1.60–3.40 bits. |
| P10 | In Closing, early final entropy exceeds late by at least 0.65 bits. |
| P11 | In Closing under uniform weights, snapshots add 0.65–2.20 bits over publications. |
| P12 | In Closing under uniform weights, publications leave 55–70% of the original order entropy unspecified. |

**Why these bets?** A late maximum leaves time for several records. An early close makes a range of lower endings possible, while a late close often admits the highest revision. Closure might spread mass more evenly among publication histories even with the same number of distinct answers. A negative or small difference challenges that last prediction. The hypotheses are related, so a count of passes carries no statistical confidence level.

Check every stored result with a Python program independent of the JavaScript implementation. Freeze inputs locally, write outputs once, rerun in comparison mode, test corruptions, and verify that the interactive edition uses the same evidence. Keep experimental results, retrospective observations and proposed physical measurements separate.
