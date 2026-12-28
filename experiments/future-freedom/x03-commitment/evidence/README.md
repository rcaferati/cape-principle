# 03 · The value of deferred commitment

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/future-freedom/x03-commitment` from the repository root. This uses the recorded inputs and checks the result offline.

## Prediction recorded before measurement

Two options can cost exactly the same to deliver on either interface when the brief is known. If it arrives after the first action in a two-slot deadline, a shared preparation should preserve both outcomes. A binding first choice should preserve one. Early disclosure should erase this advantage. A costly common step may reverse it.

The competing explanation is unequal preparation cost. Hold prices equal at first. Keep waiting available, count the time it uses, allow a change of branch at several prices, and add a third interface containing every option. If a single early action can still guarantee either brief under the binding rule, the first prediction fails.

[Choose a move](index.html) · [Full grid and four witnesses](results.json) · [All studies](../../../../docs/series/explorations/index.html)

## What stays fixed and what changes

Two equally weighted terminal briefs, A and B, start from an empty workspace. The deadline is 1–6 slots. The planner learns the brief before the first action or immediately after it. Every interface can wait for one slot. The early interface can prepare one branch for one slot, then finish it for one. Switching a prepared branch costs 0, 1 or 2 slots or is forbidden. The shared interface spends 1–4 consecutive preparation slots before either one-slot finish. The hybrid offers the union of first moves. Full information about the rules and costless planning, observation and terminal verification isolate the cost of commitment. No disturbances or time discounts.

## Model

Let $x_{ag}(b)$ indicate that first move $a$ followed by the cheapest legal continuation to brief $g$ costs at most $b$ slots. The two measurements are

$$
F_\text{known}=\tfrac12\sum_g\max_a x_{ag}(b),\qquad
F_\text{late}=\tfrac12\max_a\sum_g x_{ag}(b).
$$

The latter cannot exceed the former. Moving the maximum outside the sum forces a single first action for identical observations. A guarantee requires a score of one. The snapshot stores the numerator. [The solver](model.js) finds weighted shortest continuations, including zero-cost cycles. Its paths include the first step.

## Smallest example and independent check

One slot delivers nothing. At two slots with a locked branch and one shared step, either interface reaches either known goal in exactly two. With late disclosure, preparing A keeps A, preparing B keeps B, and waiting loses both on the early interface. Shared preparation keeps both. The difference appears even at identical preparation prices.

The [checker](verify.mjs) prices whole routes algebraically. A switch to the opposite branch costs $2+t$ including preparation and finish, shared preparation costs $k+1$, and waiting adds one to the known optimum. It enumerates the allowed pairs of first actions for A and B and replays every finite path, checking identities, prices and endpoints. The tests include a corrupted path.

## Results, ties and reversals

Across 192 settings shared wins **3**, early wins **48** and **141** tie. The counts depend on the selected grid. Shared wins only at two slots with late disclosure, one shared step and a positive or forbidden switch. A free switch removes the gap. Increase shared preparation to two and early wins at that deadline, preserving one brief against zero. The hybrid always attains the better count.

## What surprised us

A third slot buys the early interface a perfect wait-and-see policy. It can guarantee either brief even when a prepared branch is permanently locked. For this example the price of information is exactly the one slot lost to waiting.

## Limits and implications

The trap concerns the timing of information. It can disappear through earlier disclosure, cheap correction or slack. The examples use a single revelation and perfect planning. They give no frequency for changing briefs in practice. [Study 10](../../x10-exploration/evidence/index.html) places the decision after an entire review tour.

## How to reproduce

Use the [verification command](../README.md) for this study.
