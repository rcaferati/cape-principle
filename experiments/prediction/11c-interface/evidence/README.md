# CAPE 11C · The Seventh Call

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/prediction/11c-interface` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive study](index.html) · [Protocol](FREEZE.md) · [Forecast](FORECAST.md) · [Commitment](freeze.sha256) · [Observed record](results.json) · [Independent verifier](verify.mjs)

**What can we predict about a change to an interface if the agent keeps making exactly the same choices?** We gave Sprint seven calls to finish each job. We changed how many extra calls it takes to convert an extended draft to plain, holding the required work and publication checks fixed.

Saving the first call rescued **90 books and zero clocks**. Saving the second rescued **another 72 books and 117 clocks**. Every forecast matched, including the identity of every job that switched outcome. The difference comes from which jobs need conversion and how close those jobs already are to completion.

## Try the replay

Open [index.html](index.html) locally with JavaScript enabled. No server or network is required. Select any of the three interfaces to move the cutoff on the chart. Select a bar to replay a request. Every charged step can be inspected. The display numbers jobs starting at 1. Row indices in the files start at 0.

- **Books, job 220.** The settled book needs no repair. Its address is stale. With separate conversion, rejection and audit consume calls five and six. The remaining call cannot cover a retry and its audit. Combining conversion lets the job finish in seven. Including conversion inside settlement brings it down to six.
- **Clocks, job 3.** One linked turn and a stale address bring the total to nine. At eight the job still fails. Only the included version fits. The simulator pays seven, six and seven calls respectively. A blocked pair leaves an unused call.
- **Clocks, job 220.** This job needs eight calls under all three interfaces. A tie sends Sprint to V, which skips conversion. A count of all eight-call jobs would forecast a gain here and would be wrong.
- **Clocks, job 440.** Only X can supply the requested extended format. All three prices require **nine calls**. Staging and settlement cost two, turning the dials costs five, and submission and audit cost two. Sprint spent seven and stopped before submission. The job remains in the denominator. The [original walkthrough](source/README.md.frozen) said eight. See the [worked correction](../../../../research/conclusions/evidence.md#clock-job-440).

## Matched intervention

At **two** extra calls the host flattens a private draft, then reseals it. At **one** it does both atomically. At **zero** it does both during the final paid repair or settlement. The observation budget, private format checks, archival seal, routing guard, submission and readback audit remain in force. A zero price for conversion never makes publication free.

Sprint uses a cached address and chooses the best initial draft by alignment plus format match. Scores and tie order stay fixed across prices. Books require adjacent page swaps to reach 123456. Clocks require linked quarter turns to reach 000000. The original A4 book baseline was known. The [earlier forecasts](../../../../research/mathematics/study-notes.md#two-forecasts-before-testing) for the cheaper book configurations were 22/45 and 2/3. The clock family was designed to test whether the first reduction could produce a plateau. The predictor had the task tables and policy before execution. It did not see new outcomes.

For a compatible route let $r$ be repairs, $P$ indicate that a plain request uses X, $Z$ indicate a stale cached address, and $c$ be the extra conversion calls. The complete path costs

$$
C(c)=4+r+cP+2Z.
$$

The four fixed calls stage, settle, publish and audit. A stale address requires rejection and audit before a fresh attempt. At budget $B=7$, for a reduction from two calls to $2-k$,

$$
S(2-k)-S(2)=\Pr\big(P=1,\ B<C(2)\le B+k\big).
$$

This follows by subtracting the two delivery indicators for the same job. The distribution uses the original workload weights. The identity assumes a fixed route, unchanged checks and a reduction only in the eligible operation. It need not hold if a cheaper interface also changes the policy. Here the attainable optimum $V$ stayed fixed within each family, so the realization gap $G=V-S$ fell by exactly the delivery gain.

### Jobs using conversion at the original price

These counts are unweighted. Each entry is a distinct case in the enumeration. Delivery changes use the weighted denominator below.

| Family | 6 calls | 7 | 8 | 9 | 10 | 11 | 12 | 13 | Eligible |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Books | 36 | 18 | 90 | 72 | 36 | 72 | 0 | 0 | 324 |
| Clocks | 0 | 45 | 0 | 117 | 0 | 63 | 0 | 18 | 243 |

Every eligible clock path has an odd number of turns because the final dial starts odd and every turn advances it. Its other baseline costs are even. All 27 eight-call clock jobs are outside this table because their route skips conversion. For books, 90 eligible eight-call jobs each have weight four, so the first gain is $360/1620=22.22$ percentage points. No previously successful job failed at a lower price.

## Results

Each family has 648 cases repeated at each price. The 324 plain requests have weight four and the 324 extended requests weight one, giving 1,620 units per panel. Each of 108 briefs is tested against three shifts and two batches. Guaranteed coverage counts only briefs delivered under all six disturbances and uses 270 weighted units. Families are reported separately.

| Task | Extra calls | Frozen Sprint | Observed Sprint | Best cached W | Optimal V | Gap in points | Guaranteed | Charged per job |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Books | 2 | 432/1620 | 26.67% | 75.56% | 100% | 73.33 | 6.67% | 6.43 |
| Books | 1 | 792/1620 | 48.89% | 75.56% | 100% | 51.11 | 6.67% | 6.26 |
| Books | 0 | 1080/1620 | 66.67% | 84.44% | 100% | 33.33 | 33.33% | 6.17 |
| Clocks | 2 | 522/1620 | 32.22% | 56.67% | 96.67% | 64.44 | 6.67% | 6.69 |
| Clocks | 1 | 522/1620 | 32.22% | 56.67% | 96.67% | 64.44 | 6.67% | 6.16 |
| Clocks | 0 | 990/1620 | 61.11% | 74.44% | 96.67% | 35.56 | 33.33% | 6.47 |

W keeps the cached address and optimizes the route given the visible batch. V also makes a private address inspection under the separate inspection allowance. An inspection costs no action calls and eliminates a stale retry. The opportunity lost at the cache is $V-W$, and at route selection it is $W-S$. The exact pairs in weighted units at prices 2, 1, 0 are (396, 792), (396, 432), (252, 288) for books and (648, 396), (648, 396), (360, 216) for clocks. The optimal clock ceiling is $29/30$ because extended, profile-three, disrupted requests have mass $(1/5)(1/3)(1/2)$ and are impossible.

**Average delivery, guaranteed coverage and charged work can move differently.** The first saving improved book delivery without guaranteeing any more briefs. It reduced weighted clock calls from 10,836 to 9,972 without increasing delivery. With conversion included, the weighted clock count rose again to 10,476. More submissions and retries could now run to completion. None of these call counts measure elapsed time or model computation.

### Prediction errors

All six panel-level delivery and gap forecasts have signed and absolute error zero. The following changes are observed in percentage points. Errors are predicted minus observed. The absolute errors for delivery and gap coincide because the ceiling is unchanged. The four primary contrasts compare against two calls. The adjacent one-to-zero gains were 17.78 points for books and 28.89 for clocks, both predicted exactly.

| Change | Delivery Δ | Gap Δ | Frozen signed / absolute error, both | No-change delivery error | No-change gap error | No-change absolute | Copy books delivery error | Copy books gap error | Copy books absolute |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Books 2 → 1 | +22.22 | −22.22 | 0 / 0 | −22.22 | +22.22 | 22.22 | — | — | — |
| Books 2 → 0 | +40.00 | −40.00 | 0 / 0 | −40.00 | +40.00 | 40.00 | — | — | — |
| Clocks 2 → 1 | 0 | 0 | 0 / 0 | 0 | 0 | 0 | +22.22 | −22.22 | 22.22 |
| Clocks 2 → 0 | +28.89 | −28.89 | 0 / 0 | −28.89 | +28.89 | 28.89 | +11.11 | −11.11 | 11.11 |

| Predictor and subset | Contrasts | Delivery bias | Gap bias | Mean absolute error | Maximum absolute error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Frozen calculation, both tasks | 4 | 0 | 0 | 0 | 0 |
| No change, both tasks | 4 | −22.78 | +22.78 | 22.78 | 40.00 |
| Copy book gains, clocks only | 2 | +16.67 | −16.67 | 16.67 | 22.22 |
| No change, clocks only | 2 | −14.44 | +14.44 | 14.44 | 28.89 |

**Transfer the calculation and recompute the eligible jobs.** Carrying the numerical gains from one task to the next did worse on mean absolute error here than assuming no change, though it had a smaller maximum error. This is an exhaustive test under known rules, including a deliberately constructed second family. Predicting unfamiliar behavior, measuring creative quality and estimating effects in production remain open.

## Reproduce and verify

Use the [portable verification command](../README.md) from the repository root.

The [local manifest](freeze.sha256) was frozen before execution and its SHA-256 fingerprint was posted in the conversation before the first trial. The fingerprint is `18c5c648654415883c0459fad458155d62d6a29ac9bd1c5945e21e8562cb9811`. The fingerprint binds these files locally. It has no external timestamp authority.

1. [lock.mjs](lock.mjs) checks the pinned manifest and all four files. [predict.mjs](predict.mjs) reconstructs the [frozen rows](predictions.json) and [written forecast](FORECAST.md) using inversion counts and modular dial differences.
2. [model.js](model.js) executes fresh private states and charges every action. It applies repairs, conversion, guarded submission, rejection, audit and retry. [compare.js](compare.js) pairs histories, compares every outcome field and evaluates the baselines in integer units before conversion to points.
3. [verify.mjs](verify.mjs) parses the two tables from the frozen protocol. Reverse breadth-first searches cover all 720 page permutations and 4,096 dial states. It independently reconstructs the decision, cheapest repair path, private state, public entries, seal, operation prefix and call bill. It checks all **3,888 job runs, 11,664 controller histories and 72,315 charged calls**. These are raw counts across all three controllers. The performance tables use weighted Sprint results.
4. [experiment.mjs](experiment.mjs) checks the historical [A4 model and record](../../../counterexamples/a4-combined/README.md) against their digests, all 648 original Sprint histories, individual mask bits and ledger totals. It normalizes the family name and the older generic budget stop label. All other history fields must match.
5. [Verifier tests](verify.test.mjs) and [experiment tests](experiment.test.mjs) include damaged seals, unearned information, altered clocks, swapped outcome identities, corrupted predictions and unaffordable audits. The browser replays the simulator against the packaged forecast. Its displayed independent audit counts come from the Node run.
