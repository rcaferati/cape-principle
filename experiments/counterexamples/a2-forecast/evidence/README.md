# A2 · The misleading forecast

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/counterexamples/a2-forecast` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive trial](index.html) · [Prediction](FREEZE.md) · [Census](results.json) · [Verifier](verify.mjs)

**Decision.** Reject the unconditional benefit of foresight for the one-step controller. Keep the optimality claim. The same intervention helps as often as it hurts across the complete uniform census. A blanket policy of hiding forecasts would discard valuable information.

## Why the reversal happens

The sealed controller compares two immediate counts, 2 versus $(0+3)/2=1.5$. It always chooses A. An accurate preview leads it to B in the high world. Only the terminal count matters to the evaluator. In the lure A always finishes with four, B with three. Sealing the forecast raises verified completion from 1/2 to 1. In the aligned control A succeeds only in the low world and B only in the high world. The same change lowers verified completion from 1 to 1/2. Previews, priors, prices, routes and post-selection evidence are otherwise identical.

Let $z_{rw}$ indicate whether route $r$ finishes with four lamps in world $w$. For the one-step controller, sealed minus preview is

$$
\Delta_1=(z_{A,H}-z_{B,H})/2.
$$

Only the high world can separate the choices. A positive difference requires A high to finish at 4 and B high to finish at 0–3. Each low-world entry is free to take any of five values. That gives $1\cdot4\cdot5^2=100$ positive tables and, by reversal, 100 negative tables. The remaining 425 tie. A tie can still mask different routes.

An agent evaluating both moves optimizes the actual objective. Its sealed value is $\max_r\sum_w z_{rw}/2$. Its preview value is $\sum_w\max_r z_{rw}/2$. The second expression cannot be smaller. With two routes and worlds it wins strictly only when each world has a different, unique winner. That gives $2\cdot4^2=32$ tables.

## Verified outcomes

Every table has eight cases, crossing two worlds, two orders and two labelings. Each order and labeling also supplies one two-world guarantee test. Both choices cost a forecast slot, four candidate evaluations, two moves and one readback. No earlier state is published. All protected marks survive. The agent deliberately ignoring the preview exactly reproduces the sealed decisions.

| Depth | Preview only | Sealed only | Both | Neither | Preview guaranteed | Sealed guaranteed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| One move | 400 | 400 | 600 | 3,600 | 100 / 2,500 | 100 / 2,500 |
| Both moves | 128 | 0 | 1,672 | 3,200 | 324 / 2,500 | 196 / 2,500 |

Excluding the two designed examples leaves 623 tables. One-step ties still dominate, with 99 wins per side and 425 ties. At depth two, 31 favor the preview and 592 tie. In this census lamps may go out at completion. A different distribution of terminal transitions changes the average. The adversarial example concerns disclosure timing. [A2b](../../a2b-exploration/evidence/index.html) changes execution during learning.

## Independent verification

The [model](model.js) simulates each policy and enumerates admissible observation-to-route maps. A separate checker constructs literal branch payoffs and a closed-form optimum, checks 30,000 traces including observations, actions, costs, readback and intermediate state, and reconstructs every census row. Regression tests inject identity, cost, forecast and archive faults.
