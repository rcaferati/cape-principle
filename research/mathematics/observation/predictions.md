# X05 follow-up · Predictions for a delayed verdict

[Original X05](../../../experiments/information/x05-observation/README.md) · [Definitions of A, P and Q](../future-freedom.md#three-questions-about-the-same-preparation)

This is a retrospective extension of the original X05 model. The eight-world comparison below was calculated during design. The new predictions are analytical consequences proposed before running the wider enumeration. This local record and its digest document the declared comparison. They do not independently establish chronology or provide a reserved sample.

## Fixed model

- Enumerate every combination of 1–8 neighboring fields, setup fee 0–4 calls and total budget 1–10 calls. For each size, all binary documents after the edit have equal weight. The title either changed as intended or stayed unchanged. Every neighbor, starting with Accent, independently stayed intact or changed. The result is immutable. There are no other signals.
- Exactly one of two equally likely, independent-of-document requests arrives. Decide whether the title changed as intended **and** (a) every neighbor stayed intact or (b) Accent stayed intact. At one neighbor these coincide. Give either a positive or a negative verdict only if the evidence forces it. Refusal earns zero. Both verdicts are evaluated from the same preparation. The choice concerns what to check, not whether the edit succeeded.
- Fix the schedule before the request, without early exits. **Reads** writes for one call, then reads title, Accent and remaining neighbors in order, one call each until complete or capped. **Receipt** first pays the setup fee, writes for one call, then buys one accurate observation of title success and total number of changed neighbors. Exclude this schedule if those calls do not fit. If another call fits, read Accent. Stop there. Budget is an upper bound. No observation arrives at setup or write. Computation, retention, request selection and communication of a verdict are free.
- At the checkpoint the observer has to decide whether to promise an answer to whichever single request comes later. The remaining scheduled calls are guaranteed, and the request does not alter the schedule. Count A as the fraction of all document/request pairs certifiable at the end. P is the fraction of documents permitting either request at the end. Q is the fraction of documents whose **entire current evidence class** permits either request at the end. Weight documents, not distinct signals.
- Compare every checkpoint after 0 through n+1 observations and separately after 0 through B total calls. Include setup and write only on the second clock. If a schedule ends early, use its terminal signal for later checkpoints. Compare schedules only where both are feasible. Use exact counts and strict inequalities, including ties separately.

## Known comparison

At n = 2, fee = 1 and B = 3, both schedules have A = 7/8 and P = 3/4. Just after their respective first observations, Q is 1/2 for reads and 3/4 for the receipt. The second targeted observation closes that gap. A fee of two excludes the receipt at this budget. These cases motivated the comparison.

## Predictions for the sweep

1. At the known setting, after **two calls spent** reads will lead 1/2 to 0. After three calls both will reach 3/4. The first-observation ordering depends on the clock.
2. Among feasible pairs, a strict P lead will reverse after one observation exactly for n ≥ 3, 1 ≤ fee < n and B = fee + 2. In those cases reads lead on A and P, yet the receipt leads on Q by 1/2ⁿ. This predicts 21 such settings.
3. At equal calls spent there will be **no** reversal of a strict P lead at any checkpoint. An equal P permits different intermediate Q values.
4. The receipt will have Q = 1 even before any observation whenever n = 1 or B ≥ fee + 3, if feasible. Reads will have this property exactly when B ≥ n + 2. With n ≥ 2 and B = fee + 2 the receipt will have P = 1/2 + 1/2ⁿ.
5. Each schedule will have nondecreasing Q on both clocks, bounded by P and ending at P. P cannot exceed A. A strict change in an earlier Q need not change either terminal score.

## Failure and verification

One counterexample in the stated grid refutes a universal prediction. Report the setting and both counts, including counterexamples to exclusivity. Keep these predictions unchanged. Compare closed counts with an independent enumeration of terminal verdicts and current evidence classes for every feasible row and every checkpoint. A disagreement between implementations is a verification failure requiring investigation before scoring. No sampling, model calls or claims about typical users.
