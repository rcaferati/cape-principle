# CAPE 11E · The Portrait Gallery

**Can a forecast guide an interface decision before a single reserved commission is scored?** A correct ranking, an accurate numerical estimate and a useful intervention are separate claims. This experiment concerns one deterministic controller on constructed work. It measures successful completion under a deadline. It makes no inference about live models, design taste or general intelligence.

## Before evaluation

1. Commit this protocol, [workload generator](gallery.mjs), [albums](albums.json), [metrics](metrics.mjs), [candidate rules](predict.mjs), [calibration](calibrate.mjs), [forecast procedure](forecast.mjs) and an independently authored controller in `design.sha256`. The controller author knows the view contract. The forecaster receives only its digest, then calibration labels. No reserved calls.
2. Publish the design digest. Query only the fit split. Fit once, check baseline headroom, calculate analytical route values and predict every reserved position. Commit the recommendation, expected gain, counts, choices and masks, including any ties, in `freeze.sha256`. Publish its digest and selection before executing reserved choices or opening the controller source.
3. Reveal once. Keep misses, impossible deliveries, adverse slices and all losing designs. An independent implementation must reconstruct the workload and verify the choices, state transitions, preservation and scores. No tuning after either lock. Local digests establish file integrity relative to the posted commitments. They are not a certified clock or a secure enclave.

## One decision, four interfaces

Update an album of **eleven customized portraits**. The three routes A (template), B (transfer), C (rebind) all issue the same revision. The shortest setup is A. One route is chosen irrevocably before one of four equally weighted press outcomes is revealed. The press index is shared across counterfactuals. Restoration can adapt to the reveal. Choosing the route cannot.

Every view discloses the deadline, each base price, a historical reset estimate and the four exact 11-bit reset masks. A set bit identifies a custom portrait that will be reset. The controller uses summaries and cannot count raw bits itself. A fully capable policy can count them. The optimum thus has the same information at choice time as the controller. No interface can announce which press will run.

There is room to ship **one** change. All three preserve display order and the same raw information.

| Arm | Only addition |
| --- | --- |
| Original | Reference. Manual repair costs one tick per reset portrait. |
| Default | A nonbinding recommendation on A, even when A has lower delivery value. It costs nothing to ignore. |
| Preview | Show the four exact counts alongside the raw masks. No execution change. |
| Recovery | After reveal, optionally restore every reset portrait from the archive for the album price of 3–5 ticks. Manual repair remains available. |

Spend base minus two ticks to stage privately. Restore the reset portraits in seat order, using the cheaper repair when Recovery is available (manual on ties). Publication requires the new revision and all original overrides intact. Publication and an independent read-back each cost one tick, both included in base. Reserve both before publishing. Expiration leaves the published original untouched and earns zero. A valid publication with receipt by the deadline earns one. No partial credit. An old manual strategy, including one that fails, must have identical observations after dropping the extra fields, costs, guards and results. All old successes must remain attainable per route and press. Any breach invalidates the design claim even if mean delivery goes up.

## Matched population

[The generator](gallery.mjs) fixes every draw by album ID and named field, using the first unsigned big-endian 32 bits of SHA-256 modulo the indicated range. Reprint has historically informative hints. Retouch varies independently of the hint. Recut deliberately understates resets on A. Report the subset where A strictly trails the best manual route. These strata are equally weighted stress cases without a population prevalence claim.

For each family use 16 fit albums and 32 disjoint test albums, then deadlines 6, 9 and 12, all six route orders and all four arms. Hold out albums, never individual permutations. Abort on a repeated fit view in test. In file order iterate album, deadline, lexicographic order, then Original, Default, Preview, Recovery. This gives 3,456 calibration and 6,912 reserved decisions, 1,728 reserved per arm. Motion through the four presses is exhaustive. Outcomes are three masks in ABC order, bit p representing success on press p. Choices are zero-based display positions. Retain the same exposure even when no route can succeed.

## Prediction rule

Fit one rule across all calibration arms by minimum wrong positions, first minimum in [enumeration order](predict.mjs). No access to reserved choices. For offer position i from zero, approximate work w by the hint, mixing in the mean preview with weight proof/4 if provided. With cap enabled, clip w to the archive price when offered. Choose the first minimum of

    base + (repair × w + late × max(0, base + w − deadline)
            + primacy × i − credit × recommended) / 4.

This includes deadline sensitivity after the 11D transfer miss. It can still misrepresent the agent. Prices, masks and deadline determine physical route values analytically. The uncertain prediction is the choice.

For each decision and route r calculate Q(r) as the fraction of presses where base plus repair fits. V = max_r Q(r), S = Q(chosen), G = V − S. Forecasts substitute the predicted choice. Guaranteed coverage counts chosen routes succeeding on all four presses. The gap uses a single pre-reveal route, never the best route separately on each press. Sum integer counts before division. Signed error in points is 100 × (forecast gap − observed gap). Publish signed and absolute errors by family × deadline × arm and unweighted cell MAE. Report mean delivery, guaranteed coverage, choice accuracy, impossibility, and paired deliveries won and lost. Delivery gain equals the increase in optimum plus the reduction in gap.

## Frozen decision rule and tests

Keep Original in contention. Exclude designs with any lost capability or predicted delivery below Original. Pick the **smallest predicted mean gap** across the entire reserved set. Break ties by higher predicted delivery, then file order. Never switch by family or deadline. Compare the chosen design with Original, with equal-weight uninformed choice among the three redesigns, and with both the best observed gap and the best observed delivery across all four structurally eligible arms. Report exact ranks, regret in points and the realized gain even on failure.

- **Primary test of guidance.** Headroom h is the observed Original gap on calibration in points. If h is zero, record inconclusive. Otherwise set the material gain to min(1, h/4) points. Require preservation, observed delivery gain at least that large, strictly smaller observed gap, no decrease in aggregate guaranteed coverage, a strictly positive lower paired resampling bound on delivery gain, and delivery regret at most 1.00 point from the best eligible arm. All conditions must hold. Report whether the selected design also beats the uninformed mean separately.
- **Numerical test.** Require absolute error at most 2.00 points on the predicted delivery gain over Original. Report separately from the primary result. Also disclose exact winner agreement for gap and delivery. One design decision cannot establish a general advantage over chance.
- **Sensitivity.** Compute a paired 95% percentile interval for selected minus Original delivery. Use 2,000 replicates, each drawing 32 albums with replacement within each family in generator order, keeping all matched cells intact. Start unsigned state 11005 once, then for each draw update x = (1664525 x + 1013904223) mod 2^32, index floor(x/2^27). Sort gains and take zero-based positions 49 and 1949. This describes sensitivity to the album mix. The finite census itself has no sampling error.
