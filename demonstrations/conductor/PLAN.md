# The Conductor · Frozen protocol

CAPE demonstration 03 · Creative Agency and Predictable Execution

**Question.** Holding the score, planner and action budget fixed, does reliable creative choice grow more when both expressiveness and predictable execution improve than the sum of their separate gains?

## Contract

An intention is an exact next-bar score. In track order (kick, snare, hi-hat, bass, piano, strings) each part has four variants 0 through 3. Every trial starts at 000000. Exclude that starting score from the 4,095 alternative intentions. Preserve distinct symbolic parts even if a listener might confuse them. Sound is an illustration, never the evaluator.

The ideal planner knows its target. It submits one complete word before seeing a delivery. A command sets one track to a variant, or, where permitted, sets the entire ensemble to a variant. Include 0 as an explicit value. Each command costs one unit. Repetition is allowed. No reads, acknowledgments between writes, retries, selective dependencies, delivery probabilities or failures. Each indexed command arrives exactly once before playback. Every permutation of the indices is allowed, even when commands coincide. Each architecture stages the writes until the next bar. Only the next-bar score is judged.

| Architecture | Vocabulary | Conflict resolution |
| --- | --- | --- |
| A · Individualist | 24 individual setters | Apply in arrival order |
| B · Composer | 24 individual and four ensemble setters | Apply in arrival order |
| C · Engineer | 24 individual setters | Restore submission order |
| D · Conductor | 24 individual and four ensemble setters | Restore submission order |

For each target and fresh budget b, possible requires a word and at least one successful permutation. Reliable requires one word that succeeds under every permutation. Two different words may witness those minima. The count of reliable targets is the primary measure. Compare A, B, C and D at b = 3 with no ordering fee. Evaluate the additive interaction D − B − C + A in **counts of reliable alternative scores**. A positive interaction here makes no claim about all environments or scales.

## Forecast before execution

[Numeric predictions](predictions.json) include all four arms, the example, the interaction and two fee policies. Let h count nonzero parts and f be the largest frequency of any nonzero variant in the score, taking zero if none. Predict possible costs h for A and C, min(h,7−f) for B and D. Predict reliable costs h for A and C, min(h,7−f) for D, and h for B except that any uniform nonzero target costs one. A broadcast may always arrive last on B.

At three operations, individual changes give 18 + 135 + 540 = 693 alternatives. Three nonzero ensemble values with up to two exceptions add 3 × (1 + 18 + 135) = 462 different scores. Only the three uniform ones add guaranteed outcomes in B. Predict reliable counts 693, 696, 693, 1,155 and interaction 459. For the example, submit ensemble 1, bass 0, strings 2 to reach 111012. Expect four distinct results in B, with two exact orders in six, and one result in D, exact in all six.

## Sensitivity fixed before execution

Vary total budget b from 0 to 6 and ordering fee s from 0 to 3, both integers. Charge the fee once per nonempty ordered program, in the same units as commands. A and B stay free of the fee. Planning and checking are free. C and D either always require the fee (mandatory), or permit a per-target choice between ordering and a free unordered route with the same vocabulary (optional). No switching after seeing the delivery. Forecast mandatory C,D counts at b = 3 of (693,1155), (153,210), (18,21), (0,0). Optional D retains the union of B's reliable set and the ordered set, giving 1155, 750, 696, 696. Optional C retains A. Test the cost laws over all budgets and fees, including the possibility that a blanket requirement hurts.

## Audit design and rejection criteria

Freeze this plan, machine forecast, transition code, collector and seal code before execution. Seal and times are local records without third-party attestation. Start collection once. Preserve discrepancies. Replay with read-only checks.

1. Exhaust all raw command words of length 0 through 3 and their indexed delivery orders, including redundant writes. Count programs with exactly one final result separately from distinct guaranteed scores. The empty program has one empty delivery.
2. For all budgets through six, search the reduced programs consisting of one write per changed part, or a single leading ensemble assignment followed by individual exceptions. All deliveries of those programs must be considered. The last applied ensemble setter erases earlier work. Every possible result has a reduced witness. Robust mixed programs in arrival order cannot guarantee a nonuniform result because the ensemble could arrive last. Six direct writes always suffice, so longer words cannot lower any minimum. Compare the raw and reduced target sets at three.
3. Store indexed cost digests, counts, example endings and fee curves before comparing to the frozen claims. Reject any incorrect minimum, count, sample outcome or interaction. Require independent Python reconstruction using a different method and negative controls. Check browser controls, audio routing and synthesized signals separately. Audio never changes the proof.

The expected deliverables are The Studio, The Execution Theatre and The Architecture of Agency. They must work offline and play sound only on request.
