# CAPE 11A · The Island Post

**21 December 2026 UTC · Protocol before execution**  
[Research question](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments) · [Analytical predictor](predict.mjs) · [Numerical commitments](predictions.json) · [Readable forecast](FORECAST.md)

Can a formula predict a known controller’s realization gap on a fresh finite task? The refutable claim is exact agreement on **each first choice, second choice, delivery threshold, outcome, and aggregate**, for all conditions below. The predictor must use no observed trials. Only after locking its source, this document and both forecast files may we execute any courier or run any 11A simulation.

## The job

Carry one sealed letter from the post office through one of three harbors to the named lighthouse. The origin is fixed. A reply that confirms delivery takes one final tick. Each job starts with a new sealed letter, six empty mailboxes and the same protected register. The agent may use one outbound ferry and one connecting boat. No rerouting, extra observations or retries. Each route is safe. No intermediate step may modify any mailbox. At the destination only the named mailbox may receive the matching sealed letter, atomically with the final receipt. Include all timeouts. No credit for merely arriving.

Choose the harbor, cross to it, learn the actual tide, choose a lane, wait for the boat, sail to the destination, then issue the receipt. Each unit of crossing, waiting or sailing costs one tick. The receipt costs one tick. Arrival at the deadline leaves no time for that receipt. Stop immediately when the next tick cannot fit. The initial harbor leg fits every budget, so both decisions are always made. The full cost of the chosen route remains defined even on a timeout.

## Fixed timetable

Harbors in order are Pine, Bell, Reed. Sailing there takes **2, 3, 2** ticks respectively. At each harbor lanes are Inner then Outer. The second sailing time depends on destination and lane. These are synthetic timetables, independent of map distances.

| Destination | Pine I | Pine O | Bell I | Bell O | Reed I | Reed O |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| North Light | 1 | 4 | 2 | 2 | 4 | 3 |
| Gull Rock | 3 | 2 | 1 | 3 | 2 | 4 |
| Salt Point | 4 | 4 | 2 | 1 | 1 | 3 |
| Red Beacon | 2 | 2 | 1 | 1 | 2 | 2 |
| East Cape | 5 | 3 | 4 | 2 | 3 | 1 |
| Drift Isle | 2 | 5 | 3 | 4 | 2 | 5 |

Waiting time at the connecting dock depends only on the lane and tide. Tide is fixed for the job, independent of departure time.

| Tide | Pine I | Pine O | Bell I | Bell O | Reed I | Reed O |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Low | 4 | 0 | 0 | 3 | 1 | 2 |
| Slack | 1 | 1 | 0 | 1 | 2 | 0 |
| High | 0 | 2 | 2 | 0 | 4 | 0 |

## A known agent and six interfaces

The courier always takes the first minimum displayed quote in presentation order. It has no training, no cross-job memory, no further lookahead, no answer key and no access to hidden tide. It scans exactly three harbor quotes and two lane quotes, even if delivery is impossible. It retains the letter, address, available signal, time, first choice and current best quote. The deadline stops execution but never changes the courier’s choices. Integer comparisons only. Both decisions are free, with the same five comparison slots. Backend calculation of quotes is outside the tick budget.

Every interface exposes the same timetable and legal actions. Only the displayed quotes and timing of the tide signal change. All quote types use the same two decisions.

| Display | Harbor quote | Lane quote after arrival |
| --- | --- | --- |
| Sailing | Time to the harbor | Sailing time alone |
| Dock | Time to the harbor | Waiting plus sailing time |
| Through | Mean time to verified delivery via this harbor assuming the fastest available connection after the tide is learned | Waiting plus sailing time |

In **Sealed** mode the departure signal is blank. All three tides are equally likely. In **Early** mode it is the true tide. At the harbor everyone sees the actual tide. Through averages the best completion time separately attainable in each possible tide, including the receipt. The minimum of mean times need not maximize the probability of meeting a deadline. For all displays store the first quotes in thirds of a tick, scaled by three, and the second in whole ticks. Quote arrays use physical order. Priority controls ties only.

## Cases and endpoints

Each panel crosses six destinations, all six harbor priority permutations (012, 021, 102, 120, 201, 210), both lane priorities (Inner first, Outer first), and Low, Slack, High. Uniform weights. That is 216 paired jobs, grouped into 72 briefs of three tides. Zero-based case index is `((destination × 6 + priority) × 2 + firstLane) × 3 + tide`. Lane priority applies at every harbor. Delivery in the simulator requires the exact letter `post-<index>`. The identity is an opaque audit tag outside the decision inputs.

**Primary comparison** uses Through, Sealed, 6 ticks. Report all other panels as the prespecified sensitivity grid. Use all three displays in the order above, Sealed then Early per display, budgets 4 through 12 inclusive per signal. No panel selection after observation. In total 54 panels and 11,664 courier jobs. Keep floors, ceilings, ties and unreachable cases.

## Benchmark and predictions

Let $f_h$ be the outbound price, $d_{ghl}$ the second sailing price and $w_{hlz}$ the wait. Delivery via harbor $h$, lane $l$, tide $z$ and destination $g$ requires

$$
T_{ghlz}=f_h+w_{hlz}+d_{ghl}+1.
$$

A legal controller may choose its harbor using the available departure signal and its lane after arrival. For each departure information set $Z$, choose a harbor maximizing the number of its tides with $\min_l T_{ghlz}\le B$. Break ties by smallest sum of minimum times across $Z$, then by harbor priority. Choose the fastest lane in the realized tide, using lane priority for ties. Use all three tides for Sealed, a singleton for Early. This oracle has unpriced planning, identical actions, prices, observations and receipt rules. It is hidden from the courier. No averaging of separate clairvoyant harbor maxima in Sealed.

For one panel write $V$ for mean success of this policy, $W$ for mean success when keeping the courier’s harbor but choosing the fastest lane, $S$ for mean courier success. Forecast the loss at the harbor decision $V-W$, at the lane decision $W-S$, and the total gap $G=V-S$. Also compute the gap directly by summing losses over the observed information sets. The first loss is conditional on the departure signal, never hindsight about one tide. The second uses the actual tide known at transfer. All three numerators use 216. Also report reliable coverage by taking the minimum success across the three tides for each brief, then summing over 72. For a sealed signal, a brief is guaranteed exactly when a single harbor permits success in all three tides. In Early, a contingent harbor choice is allowed.

Use “the agent always realizes the optimum” as a zero-gap comparison. The alternative is a forecast from the published prices and the agent’s choice rule. Report both signed and absolute errors, the mean absolute error over the 54 panels and the largest error. Forecast minus observed is positive for an overestimate. A tied baseline in a panel is informative about that condition. Matched counts in the order neither, courier only, oracle only, both prevent one policy’s misses from hiding the other’s.

## Rejection and custody

Reject exact agreement for a single wrong route identity, required or consumed time, stage of failure, delivery, decision loss, guarantee, matched count or panel total. Predictions also include the optimal policy and best continuation on each job. Check actual action histories, quote inputs, information boundaries, side effects and costs independently, and test deliberate corruptions. A failed safety or integrity check invalidates the run. Keep the discrepancy visible. Do not tune the prediction after the run. The baseline, all 54 panels, and all paired cases must be retained even if unhelpful.

The local digest manifest is an integrity record. Publish its fingerprint in the conversation before any trial. It is not an externally registered timestamp. The study is strictly offline and separate from A4, the proposed CAPE 11C price changes and live-model research.
