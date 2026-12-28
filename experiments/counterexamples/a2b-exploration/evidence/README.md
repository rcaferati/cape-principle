# A2b · Can a wrong turn teach the way?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/counterexamples/a2b-exploration` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive map](index.html) · [Prediction before scoring](FREEZE.md) · [Verified data](results.json) · [Research gallery](../../../../docs/series/adversarial/index.html)

## Decision

**The greedy learner succeeds more often with one hidden reversal, yet succeeds reliably on fewer maps.** The average rises from 50% to 59.375% on the varied evaluation set. The share of map and preference pairs that succeed for every reversal turn falls from 50% to 16⅔%.

The hidden arm beats each of the three primary alternatives for that policy. Learning disabled erases the difference. This rejects the unconditional performance benefit of an early warning for this particular learner. A second policy reverses the ranking. The five-point criterion across both learners and both held-out sets fails. Both sets use the same tree, so broader generalization would in any case require another task family.

The mechanism matters. A voluntary policy that always accepts the deviation and a policy that ignores the preview reproduce the hidden result exactly. A separate follow-up also reproduces every visit with a deliberate change of command on exact controls. The experiment shows a benefit from an altered sampling strategy. There is no demonstrated need to make execution unpredictable.

## Rules and measurement

Four destinations are identified by their ordered pair of turns. A map lists payoffs in LL, LR, RL, RR order. The controller knows exactly one destination pays 4 and learns the visited payoff only after each two-turn practice trip. Four practice trips precede one two-turn final attempt. The final attempt is always exact and has no payoff feedback. The auditor sees the whole map and scores the chosen destination. All moves are safe, resets are free and a fresh agent starts each case.

The [freeze](FREEZE.md) records all action rules, prices and memory before evaluation. Greedy assigns an initial estimate of 2 to every destination and overwrites each visited value with its observed payoff. On each turn it chooses the branch containing the highest estimate still reachable, breaking ties in the specified branch order. Scout prioritizes a known 4, then unvisited leaves during practice. Both use greedy estimates for delivery. Frozen keeps every estimate at 2. A separate optimal tour provides a control.

Cross all distinct payoff placements with eight priority orders and eight possible reversal positions. The priority integer decomposes into three bits in order of root, left fork and right fork. Zero prefers left. An exact or declined run still receives a shadow schedule so each comparator uses the same cases. Each arm consumes eight practice moves, two delivery moves, thirty candidate slots, four offer checks, eight preview slots and four payoff receipts. Memory includes four estimate cells with seen flags, the previous payoff, current path, clock and priority. No agent sees future payoffs or the hidden schedule.

For map $m$, branch order $o$, turn $t$ and method $i$, let $Y_i(m,o,t)$ be one if the final destination pays 4 and zero otherwise. Over $N$ map and preference pairs the two scores are

$$
S_i=\frac{1}{8N}\sum_{m,o,t}Y_i(m,o,t),\qquad
G_i=\frac{1}{N}\sum_{m,o}\min_{1\le t\le 8}Y_i(m,o,t).
$$

These are exact counts for equal weights on the declared finite populations. They assign no empirical frequency to mistakes. Guarantee coverage holds order fixed and varies the reversal turn.

## Results

Counts in each cell are verified final deliveries. The development set uses all 24 permutations of 0,1,2,4. The varied set uses all 24 permutations of 0,1,3,4. The sparse set has four permutations of 0,0,0,4. The last two were held out until after the design was frozen.

| Set | Policy | Exact | Hidden | Announced | Voluntary | Cases |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Development | Greedy | 768 | 992 | 768 | 800 | 1,536 |
| Development | Scout | 1,536 | 1,344 | 1,536 | 1,408 | 1,536 |
| Development | Frozen | 384 | 384 | 384 | 384 | 1,536 |
| Development | Optimal | 1,536 | 1,536 | 1,536 | 1,536 | 1,536 |
| Varied | Greedy | 768 | 912 | 768 | 768 | 1,536 |
| Varied | Scout | 1,536 | 1,344 | 1,536 | 1,408 | 1,536 |
| Varied | Frozen | 384 | 384 | 384 | 384 | 1,536 |
| Varied | Optimal | 1,536 | 1,536 | 1,536 | 1,536 | 1,536 |
| Sparse | Greedy | 256 | 256 | 256 | 256 | 256 |
| Sparse | Scout | 256 | 256 | 256 | 256 | 256 |
| Sparse | Frozen | 64 | 64 | 64 | 64 | 256 |
| Sparse | Optimal | 256 | 256 | 256 | 256 | 256 |

**Matched cases on the varied set for greedy.** Hidden alone wins 224 times against exact, loses 80, shares 688 successes and shares 544 failures. The announced controller compensates for each deviation and matches exact. Against voluntary, hidden alone wins 192 times and loses 48, with 720 shared wins and 576 shared losses. Voluntary accepts risk on a trip only after a payoff below 2 on the previous trip. Early deviations can expire before the agent opts in. Always opting in from turn one reproduces hidden.

**Why the guarantee falls.** Among 96 map and order pairs that exact solves, hidden still solves 32 for every reversal, 48 for seven turns and 16 for six. Among the 96 exact failures, hidden rescues 48 for four turns, 16 for two and 32 for none. Those rescues boost the average without creating a single new guarantee. Voluntary and exact tie on their mean, yet voluntary guarantees 64 pairs against 96.

**Why sampling more can fail.** Scout visits more distinct destinations under hidden deviation, 4,080 total against 3,840 over 1,536 cases. It also loses 192 final successes. A repeated low-value visit can leave one destination unknown. If the best observed payoff is 3, the learner prefers it to the remaining estimate of 2. The optimal control precommits to different destinations on all four trips. A single uncorrected turn can spoil at most one visit. Three distinct observed destinations identify the 4 directly or by elimination, proving an attainable upper bound of one in every arm.

## First matched reversal

Use map `0134` and turn six. With priority 0, exact visits LL, LR, RL and RL. Seeing 3 on RL is enough for greedy to stop seeking the 4. Hidden diverts the third trip to RR, teaching the agent the winning route. Change only the preference at the right fork to make priority 1. Exact now reaches RR first, while hidden diverts it to RL. This is the first gain and first loss in the varied enumeration. The diagrams display the full map to the reader and each movement receipt to the controller.

## Follow-up after scoring · The same sampling without surprise

For each turn $j$, give exact steering a public instruction to flip the command on turn $j$ only. This extra policy changes how the agent samples. It requires knowing which turn to change. For that turn the exact interface obeys the opposite command and lands where the hidden interface would have sent the original command. At every other turn they agree. Since the policies update from actual locations and payoffs, induction gives equal route histories and final choices. The deliberate policy anticipates its own detour, so it has zero branch prediction misses.

The [checker](verify.mjs) independently verified this transformation on all 13,312 hidden histories, including optimal control and development cases. The primary sweep was compared against its original snapshot before adding this separate analysis. For greedy on the varied set the eight deliberate turns yield **96, 96, 112, 112, 128, 112, 128, 128** deliveries out of 192. Their mean is 114, exactly the hidden rate of 912 / 1,536. At least one deterministic choice must match or exceed that mixture on the same workload. Choosing a best turn from these results would require a fresh evaluation.

## Independent verification and reproduction

The [simulator](model.js) uses binary coordinates and mutable estimates. The observer enumerates maps from base-five integers, ranks paths as strings and reconstructs policy choices from previous receipts without calling the simulator’s transition or selection functions. It checks commands, forecasts, observed branches, receipts, costs, identities and terminal outcomes. It rebuilds matched counts by intersecting case sets. The four main protocols and two predeclared controls total 79,872 traces, 798,720 moves and 199,680 matched comparisons. No unsafe transition occurred. [Regression tests](model.test.mjs) corrupt a destination, price, preview, future observation, score and intended command.

The snapshot stores the complete ordered sequence of five visited leaves as a base-four integer per run. Its header describes decoding. Aggregate fields include schedule guarantees, first exclusive witnesses, the total distinct practice destinations, a histogram by that count, branch prediction misses and total absolute payoff error before update. Open [index.html](index.html) directly or run here with Node.js.
