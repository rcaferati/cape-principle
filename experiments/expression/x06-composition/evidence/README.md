# 06 · The composability advantage

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/expression/x06-composition` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive study](index.html) · [Research board](../../../../docs/series/explorations/README.md)

## Prediction and competing explanation

**Claim under test.** More commands imply greater expressive power.

**Before measuring.** Four individual toggles should eventually reach all sixteen states. Six pair toggles should leave half unreachable because each action preserves parity. Adding one individual toggle should restore full reach. At short budgets the specialized catalog may still excel on pair requests. Charging per switched bit might erase that advantage. Keeping every original command along with every shortcut should preserve all earlier plans.

Compare each subset of the ten candidate commands under both prices. Sweep zero through eight units. Give each state equal weight, then focus exclusively on requests for one or two active switches. Check whether a failure to reach an order reflects lack of budget or a permanent constraint on composition.

**Additional question, before measuring.** How few commands can express every state, and how many can still exclude half? I expect that dependencies among commands matter more than a raw count. I will check whether an action saving for a fully expressive catalog reverses into a higher average price per switched bit.

## Model and costs

The four labeled lights start off. Each target specifies the exact final on-set, including the empty set. Attempt each request separately with a fresh budget. Every command toggles exactly one named switch or two named switches simultaneously. Every catalog is known. No extra discovery, observation, verification or planning charge applies. There are no disturbances. A compensating flip has the same price as any other flip.

Represent a configuration and the effect of command $i$ as four-bit vectors. Let $M$ be a subset of the ten available commands. The minimum price of reaching $g$ is

$$
d_M(g)=\min_{S\subseteq M}\left\{\sum_{i\in S}c_i:\bigoplus_{i\in S}v_i=g\right\}.
$$

The sum of effects is componentwise modulo two. Prices are either $c_i=1$ per command or $c_i=|v_i|$ per switch flipped. The minimum of the empty feasible family is infinity. Commands commute and applying a command twice cancels it, so no cheapest positive-price plan repeats one. More generally, any linearly dependent set contains a nonempty zero-sum subset that could be deleted. A cheapest plan thus uses at most four commands and costs at most eight flips. The sweep covers every integer budget from zero to eight. Its largest observed finite cost was four calls or seven flips.

For each workload $W$ use the exact count $|\{g\in W:d_M(g)\le b\}|$ and divide by $|W|$ for coverage. The denominators are 16 for all states, four for one switch on and six for two switches on. The empty state is already satisfied for free. Unreachable requests remain in the denominator. Average minimum prices are reported only for fully expressive catalogs.

## Findings

| Catalog | Reachable ever | Within 1 call | Within 2 calls | Within 2 flips | Mean calls | Mean flips |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Four singles | 16 | 5 | 11 | 11 | 2 | 2 |
| Six pairs | 8 | 7 | 8 | 7 | — | — |
| Six pairs + A | 16 | 8 | 15 | 8 | 1.5 | 2.5 |
| All ten | 16 | 11 | 16 | 11 | 1.25 | 2 |

- **The first separation goes both ways.** With one call, six pairs reach more uniformly weighted states than four singles. They win 6–0 on pair requests and lose 0–4 on single requests. Within two calls the four singles overtake the pairs, 11–8. Charging per flip removes the pair advantage for pair requests. Both cover zero at one flip and six at two.
- **A structural gap survives infinite budget.** Pair flips preserve parity. Every even state is a union of disjoint pairs, but even the target B alone is impossible. Add command A and B is reachable by A then AB, costing two calls or three flips. More generally, flipping A and then correcting an even difference reaches any odd state.
- **Equal eventual power, opposite rankings.** The two fully expressive catalogs of four singles and pairs + A reverse their order at a budget of two when the unit changes. Their mean prices also reverse. The pair commands combine work into fewer calls. For odd targets without A, the anchored catalog must turn A on and off again. This adds two flips on four of sixteen requests.
- **Optionality control.** Preserving every single alongside the pairs never raises any minimum price. With per-flip prices, every catalog faces the lower bound of one flip per required light. Singles attain it. The combined catalog therefore ties them at every flip budget.
- **Breadth alone becomes informative at an extreme.** Of 210 four-command catalogs, 125 reach every state. Five of 210 six-command catalogs still miss half. Every catalog of seven or more commands in this particular universe reaches all sixteen. Empty catalogs reach exactly one.

## A second way to see composability

If the command vectors have rank $r$ over the two-element field, they span $2^r$ states. There is a convenient graph check for these ten effects. Add a fifth dummy light. Represent singles by edges from their light to the dummy, and pairs by edges between the named lights. Each operation toggles two endpoints. Each connected component preserves even parity. Conversely, in a component any two vertices can be toggled by following a connecting path, since every interior vertex toggles twice. Pairing the desired vertices realizes every even assignment there.

With $c$ connected components this gives $2^{5-c}$ possible assignments. Dropping the dummy is injective on them because its value is fixed by total parity. So full reach is equivalent to connectivity. A disconnected simple graph on five vertices has at most six edges, attained only by choosing one isolated vertex and all six edges among the remaining four. This explains the five exceptional six-command catalogs and the threshold at seven.

This census concerns four binary switches and ten specific actions. It offers no universal threshold for command counts and places no cost on command discovery. State-dependent effects, irreversible writes or incomplete observations could change both the decomposition and the ranking. A follow-up could impose a cost for temporarily changing switches the target leaves off.

## Independent check and reproduction

[Model](model.js) · [Verifier](verify.mjs) · [Tests](model.test.mjs) · [Results](results.json)

The solver uses Dijkstra’s algorithm on sixteen states. The checker independently enumerates command subsets by counting occurrences of letters, replays every optimal witness with sets, checks component counts and parity and compares all reachable labels and prices. Each command can be absent, enabled but unused, or used, so there are $3^{10}=59{,}049$ plans across the 1,024 catalogs in the subset check. There are 55,296 catalog, price, workload and budget combinations, totaling 479,232 target decisions including repeated targets between workloads. Tests inject a false intermediate state and exchange prices between target labels. They also check monotonicity for every single-command addition.

In the snapshot, a row’s index is a ten-bit catalog mask in the listed command order with A at the least significant bit. The two arrays in each row give minimum calls and flips in the stated target order. A negative one denotes an impossible state. The size histogram has columns for 1, 2, 4, 8 and 16 reachable states. Coverage arrays in the four reference profiles run from budget zero to eight.
