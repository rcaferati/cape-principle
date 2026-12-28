# CAPE 10A · Same goal, different tools

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/expression/10a-interfaces` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive experiment](index.html) · [Search engine](model.js) · [Measurements](results.js) · [Independent verification](verify.mjs) · [Tests](model.test.mjs)

**Can two interfaces express exactly the same objectives while making different strategies optimal?** We hold the starting cards, the target, the planner and the price per action fixed. The only change is which actions the interface exposes. No model, network connection, API key or external dependency is required.

## Try it

Open [index.html](index.html) directly in a browser. The three columns trace one shortest plan per interface. Lines track individual cards between actions. The highlighted cards are the ones the action explicitly picks up. Slot numbers in the display start at one.

1. Set **Cards** to **4**. From `ABCD`, **Rotate left** reaches `BCDA` with one move or three swaps. **Swap ends** reaches `DBCA` with one swap or two moves. Which single tool is cheaper depends on the objective.
2. Choose **5** and **Mixed win**. To reach `BEADC`, swap C with E to get `ABEDC`, then move A to slot three. Either operation alone requires at least three calls. Two calls suffice when a plan can use both.
3. Choose two target cards to exchange them, or browse the targets in alphabetical order with the arrows. Editing the goal is outside the measured plan. In the distribution below the paths, choose a count to load a target with that exact cost.
4. Inspect the eight-card results. The combined interface saves at least one action on 18,422 targets, even against a planner that already knows which single tool is cheaper for each target.

## What the interface changes

Every state is an ordering of distinct cards. Fixing the start to alphabetical order loses no generality. Relabeling the starting cards in order preserves every legal action and its cost. All three interfaces reach every ordering because each can exchange adjacent cards.

| Interface | One action |
| --- | --- |
| Swap only | Exchange any two distinct slots. |
| Move only | Remove one card and insert it at a different final slot. All other cards retain their relative order. |
| Swap + move | Choose either operation at every step. |

Each call costs one regardless of distance. That is the experimental assumption. The number of calls follows from the operation rules. No overhead curve, target-specific penalty or preferred strategy is specified.

For interface $I$ and target $g$, let $C_I(g)$ be the minimum number of legal actions taking the initial state to $g$. The model builds a separate breadth-first search tree for each interface. It explores states in increasing path length, saving the first predecessor for every arrangement. Adjacent moves and swaps sometimes describe the same transition. Keeping one representative preserves all shortest distances. A fixed iteration order makes the displayed example deterministic even when several optimal solutions exist.

## Choosing a tool versus combining tools

A planner that can pick the better single tool for each target pays

$$
C_{\mathrm{choice}}(g)=\min(C_{\mathrm{swap}}(g), C_{\mathrm{move}}(g)).
$$

Define the extra saving from mixing as

$$
\Delta(g)=C_{\mathrm{choice}}(g)-C_{\mathrm{both}}(g).
$$

Every single-tool plan remains legal in the combined interface, so $\Delta$ is always nonnegative. The interesting question is when it is **strictly positive**. On those targets every shortest plan requires both operations. An example path containing both operations is insufficient evidence by itself, since a single-tool plan might tie it.

| Cards | Targets | Mean swaps | Mean moves | Mean with per-target choice | Mean with mixing | Targets with a strict saving | Share |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 2 | 0.500 | 0.500 | 0.500 | 0.500 | 0 | 0.0% |
| 3 | 6 | 1.167 | 1.000 | 0.833 | 0.833 | 0 | 0.0% |
| 4 | 24 | 1.917 | 1.583 | 1.417 | 1.417 | 0 | 0.0% |
| 5 | 120 | 2.717 | 2.208 | 2.050 | 1.883 | 20 | 16.7% |
| 6 | 720 | 3.550 | 2.860 | 2.711 | 2.478 | 168 | 23.3% |
| 7 | 5,040 | 4.407 | 3.535 | 3.403 | 3.038 | 1,770 | 35.1% |
| 8 | 40,320 | 5.282 | 4.230 | 4.113 | 3.627 | 18,422 | 45.7% |

Each target has equal weight, including the unchanged order at zero cost. These are exhaustive counts for the listed sizes. At four cards, swaps win on four targets, moves win on ten and the single tools tie on ten. All the benefit of the combined interface at this size comes from choosing the right tool for each target. Five cards is the first size where mixing within a plan saves actions. Seven cards is the first size with a saving of two actions, for example `ABCDEFG → BGFAEDC` costs five swaps, five moves or three actions with both available.

## How we know the paths are shortest

The verifier consumes the reported distances and paths. It uses its own implementation of what a legal action does. It checks all $n!$ unique targets at each size and replays every action, checking the intermediate states, allowed operations and final arrangement.

- **Swap only.** Count permutation cycles, including fixed points. A swap changes the number of cycles by one. Splitting each nontrivial cycle into singletons attains the lower bound of $n$ minus the cycle count.
- **Move only.** Cards never picked up retain their relative order. At most a longest increasing subsequence of the target can stay untouched. Keep such a sequence and place all other cards in their target gaps, in order. The minimum is $n$ minus the length of that sequence.
- **Both.** Independently generate every neighboring state by exchanging endpoints or rotating an interval one slot left or right. The reported distance starts at zero and changes by at most one across each edge. Thus a path of length $k$ can only reach states labeled at most $k$. Every replayed witness reaches its target in exactly its reported distance. Together these bounds certify optimality without repeating the search.

Across sizes 2 through 8, the verifier checks **46,232 targets, 138,696 paths and 3,107,600 directed transitions**. One negative test substitutes a legal three-swap plan for the two-action mixed plan to `BEADC`. The verifier rejects its cost even though the final state is correct.

## Reproduce

Run the [portable verification command](../README.md) from the repository root. It verifies every path and compares the generated measurements with [results.js](results.js) without replacing the saved file. The page computes the selected size locally and uses the saved measurements for comparison across sizes.

## Scope

This establishes a difference in the shortest achievable **execution** cost under equal action prices. Search, tool selection, elapsed time, hidden implementation work and failure recovery are unpriced. A broader interface can also make finding a good plan harder. Whether an autonomous agent discovers the measured savings is an open empirical question.
