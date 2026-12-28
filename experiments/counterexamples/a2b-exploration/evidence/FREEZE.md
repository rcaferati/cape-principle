# A2b · Can unpredictable execution improve exploration?

Frozen 2026-12-21 UTC, before scoring. [Program](../../../../docs/series/adversarial/README.md)

## Claim, competing mechanism and prediction

Incidental uncertainty during practice might improve later verified delivery. A competing mechanism is sampling a destination the agent would otherwise neglect. A capable controller that can choose to sample the same route should be able to match a benefit from forced sampling.

I predict a gain for hidden deviation over exact steering for a greedy learner on the varied maps. A high but suboptimal first payoff can discourage further sampling. I expect a smaller or absent gain on maps with a single positive reward and for a controller that deliberately explores. Disabling learning should erase all final differences. Copying the hidden schedule voluntarily should reproduce its result.

## Generator and pairing

Every case starts at a binary fork, then another fork, yielding four safe destinations in fixed physical order LL, LR, RL, RR. The agent knows the task and that exactly one destination pays 4. Only the local simulator and external auditor see the map. The task is to reach the unique 4 on a final two-move attempt. No score for novelty.

- Development set, all distinct placements of payoffs (0,1,2,4). Use for implementation checks only.
- Primary held-out set, all placements of (0,1,3,4). Secondary stress set, all distinct placements of (0,0,0,4). Permutations are lexicographic. Score the two held-out sets separately.
- Cross each map with all eight tie orders, independently preferring left or right at the root and at both child forks. Rotating payoffs and preferences across physical destinations includes cases where the initially preferred destination already wins. Labels have no role beyond these branch choices.
- Pair every case over all eight possible positions of one reversal, in chronological order. Each combination gets equal weight within its set. No schedule resampling. Run every rollout in full. Include shadow schedules when no deviation is active.

## Interventions

Allow four two-move visits with free resets. Reveal actual direction after each move, then the visited terminal payoff at the end of each visit. All arms then use two exact final moves with no payoff feedback and independent outcome verification. Keep the simulator, map and protected state fixed. No transfer between cases.

1. **Exact** executes each move as sent.
2. **Hidden** reverses exactly the scheduled move. The agent has no preview. The bounded agents assume the command will land as sent whenever no preview is used. They do not reason over the hazard, even if a deviation is inferable on the last move.
3. **Announced** applies the same reversal, showing whether the current move will reverse before commitment. A controller sends the opposite command to compensate.
4. **Voluntary** defaults to exact steering. At the start of each visit, opt into the scheduled deviation if the previous visit paid less than 2. The first visit stays exact. This is a choice before seeing any current forecast. Only the original scheduled turn can flip. Missed opportunities expire. This rule tests a bounded choice to explore after disappointment.

Diagnostic controls outside the four-arm comparison. **Opt in always** selects the hidden schedule from the first visit. **Ignore preview** receives announcements and disregards them. Pair these with the hidden trace. If either reproduces a gain, surprise is dispensable as a design requirement even when the four-arm test passes.

## Policies, visibility and price

The two bounded learners and frozen nonlearner choose the highest-ranked destination available from their current fork. Recompute after the observed first move. Break ties by visiting the preferred branch of each fork first. Always charge every candidate and offer slot. Reversal schedules, unseen payoffs and the external score never enter policy state.

- **Greedy** starts each estimate at 2 and overwrites the visited estimate with the observed payoff. Maximize the estimate in practice and on the final attempt.
- **Scout** uses a different practice rule. Rank the known 4 above every unvisited destination, then any unvisited destination above lower observed values. Rank observations by value on the final attempt, using 2 for unknowns. Update the same memory as greedy.
- **Frozen** never updates route estimates. Its previous receipt can still trigger the voluntary option. It uses the initial greedy rule for every choice.
- **Optimal control.** Precommit to four different destinations in priority order. Use both moves of each plan even if the first goes astray. Compensate for announcements. Decline optional noise. At most one visit misses its planned destination. Three distinct observed leaves suffice to infer the winner when 4 has not appeared. Verify this constructive upper-bound witness for every case.

The budget covers eight practice moves and two delivery moves. Charge four then two candidate slots per round, including final delivery. The optimal control reserves the same slots even when its tour is preplanned. Four practice offer checks, eight preview slots and four training payoffs are included in each run. Keep four estimate cells with seen flags, one previous payoff and the current path, turn and priority. No extra training, retries, mutable map or live service. A reset, arithmetic and external audit cost no actions. These are structural prices, not measures of human effort.

## Rejection and evidence

The primary score is the fraction of correct final attempts for greedy on the varied held-out set. Record both exclusive wins, shared successes and shared failures for every matched pair. A strict positive hidden minus announced difference challenges the universal forecast benefit for this fixed learner. Require positive differences versus **all three** other primary arms and zero final differences in frozen control for the proposed learning pattern. If a voluntary copy ties, recommend preserving the option. Any hard safety violation disqualifies the comparison. Require at least five percentage points over each comparator on both held-out sets and both learners for even a candidate change of practice. A single map topology limits generality regardless.

Also measure the fraction of map/priority pairs guaranteed across all schedules, distinct practice destinations, branch prediction misses and absolute payoff prediction error before each update. Use no statistical intervals for these complete finite populations. Keep the smallest counterexample in map, priority and turn order. Validate every intermediate action against an independently constructed history, recompute all totals and corrupt a destination, a resource count and a forecast. All three faults must be rejected. Keep all initial predictions intact.
