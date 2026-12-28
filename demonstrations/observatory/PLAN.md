# The Observatory · Frozen protocol

CAPE demonstration 04 · Eight exposures before dawn

Can a fixed decision rule resolve more targets when an interface returns useful evidence in time and leaves the remaining schedule open? Can we separate the value of a better opportunity from the value of using it better?

## World and contract

Treat a night as a deterministic scheduling problem. Four labelled sky fields have hidden positive integer exposure thresholds. In the paired sky use every distinct permutation of (1,1,3,3). In the mixed sky use every permutation of (1,3,5,7). Give the six or 24 states equal weight. Start fresh each night, with no learning between nights. The distributions and all prices are public. The evaluator can see the thresholds. A scheduler sees only the declared evidence. Art is illustrative and cannot serve as a sensor.

Every schedule starts with one required exposure per field, in order. Each tick buys one exposure of one field. A field counts once at dawn if exposures meet or exceed its threshold. Extra exposures on a completed field are wasted. Partial exposures on an unfinished field are counted separately from waste. Spend the remaining available exposure ticks. Idling can never improve the score. A free, independent dawn check scores all four, including unfinished fields. Processing outside the priced actions is free. No intervention, observation or early stopping during the follow-up exposures.

There is one survey report, immediately after the four initial exposures or at dawn. Binding commitments are made before the report and specify unconditional follow-up targets. Open schedules may be chosen after the survey. A conditional program on a locked instrument would change this contract.

| Architecture | Report | Schedule |
| --- | --- | --- |
| A · Blind | Dawn | Locked |
| B · Informed | After survey | Locked |
| C · Flexible | Dawn | Open |
| D · Adaptive | After survey | Open |

For a scheduling decision, A, B and C all induce one group of indistinguishable skies. Only D can partition skies by the chosen report. The display may show a report to B after commitments. An independent observer may watch a replay with extra information.

## Primary comparison

Use eight ticks, the paired sky, free identities and the cycle worker. Compare total resolved over all skies, means and the interaction D − B − C + A on the mean scale. Compute the optimal expected value within the evidence constraint separately. The allocation gap equals optimal mean minus worker mean. Include the exact number of feasible allocations and the score histogram for the blind allocation (2,2,0,0) after the sweep. See [predictions](predictions.json) for prespecified numbers. Expect a two-object gain, one from attainable value and one from closing the gap.

## A · Price of feedback

At eight ticks, charge a mandatory fee of 0 through 4 ticks once for an immediate identity report. Deduct it on B and D, including when the schedule is already locked. A and C have no fee. Compare the attainable mean to declining feedback and retaining the full blind budget. Optional feedback is chosen before seeing the sky. Compare means, then the minimum score on ties. An equal mean can hide different worst cases. At a one-tick fee predict a tie in the best mean with different floors. At three predict mandatory feedback hurts.

## B · Sufficient evidence

At zero fee, compare no report, total count complete, identities of completed fields, exact remaining thresholds and full survey history. History contains each indexed first exposure with its completion flag and remaining work. No measurement noise. Test paired and mixed skies for all k = 0 through 12 follow-up ticks. Count and none should tie. Exact and history should tie. Identities should match exact on the paired sky. At two follow-ups on the mixed sky, identities leave three unknown fields and exact information can identify the one that needs just two more exposures.

## C · Reasoning sufficiency

In D on the mixed sky, receive free identities. An analysis tick processes the stored observation of one unresolved field to reveal its exact remaining threshold. Each analysis consumes one tick of the shared deadline and one of a separate allowance of 0, 1 or 2 analyses. No additional exposure during diagnosis. Test every k from 0 through 12. Before committing the follow-up schedule, stop or examine the lowest indexed as yet unexamined unfinished field. These fields are exchangeable given the evidence. A third reading cannot further distinguish the remaining permutations. Allow decisions to depend on earlier results. Once stopped, choose the best exposure allocation within the remaining ticks.

For each cap report sums of scores and scans for the best optional rule over all 24 skies. Maximize score, then minimize total scans on ties. Also force exactly the specified number of readings, or mark infeasible if k is smaller. At k = 2 predict no reading, at 3 one, at 4 a conditional second reading, at 12 no reading again. This prices one specific inference operation. It does not estimate model reasoning tokens.

## D · Five agents

Run each rule for both skies, all five reports, all four architectures and k = 0 through 12 at zero fee. The agents share the same information partitions. For a group of possible skies, use these rules on the four additional exposure counts, initially zero. Break ties by lowest field index unless specified. Knowing that all skies in the group are complete on a field allows skipping it. If all fields are certainly complete, fill remaining slots on field 1. Handles for the five rules follow.

1. **Cycle** visits fields in cyclic order from field 1, skipping fields certainly complete. Continue from the successor of the last selected field.
2. **Finish** selects the first field still incomplete in any consistent sky and stays until it is certainly complete.
3. **Greedy** considers every single-field investment of 1 through the remaining ticks. Maximize the number of newly resolved field occurrences across consistent skies per tick. Break ties by shorter investment, then field index, and commit the whole investment. With no positive gain, take one tick on the first field still possibly incomplete.
4. **Lookahead** chooses one tick at a time. Evaluate the best total score after this tick and at most one more, subject to the remaining budget. Maximize that short-horizon score, then prefer the field with fewer follow-ups so far, then lowest index. Exclude certainly completed first choices when any other choice remains.
5. **Optimal** enumerates follow-up allocations summing to k and maximizes total resolved over the entire group. Among maximizers first minimize total wasted exposures, then prefer lexicographically larger exposure vectors. Schedule in field order.

Optimality concerns the declared evidence and a uniform mean. For a fixed schedule report its histogram across feasible skies. Per-night clairvoyance is excluded. All agents can use counts and logical implications of the public prior. Compare the simple adaptive worker with the best blind allocator. Expect the ranking to depend on the sky and evidence.

## Records and rejection

Store the 130 unique (sky, actionable report, k) rows once. Reuse them by the architecture and price rules above. Each row has a partition count, and five summaries giving total resolved, total redundant exposures and a five-bin histogram indexed by 0 through 4 resolved. Each of the 13 diagnostic rows has three optional and three forced pairs [resolved sum, scan sum] or null if infeasible. Results also store the primary, price, information, reasoning and agent comparisons for testing the numeric forecast. Save raw records before comparing them to forecasts.

Freeze this plan, numeric predictions, engine, collector and seal utility before running. Record local times, digests and any discrepancy. Local seals provide a reproducibility record without external attestation. Reject any conflicting numeric prediction or partition law. Independently reconstruct the values using another implementation and check the frozen records, chronology, evidence constraints and negative controls. Check the three offline pages against the records. No inference calls, external data, claims about real telescopes or human intelligence.
