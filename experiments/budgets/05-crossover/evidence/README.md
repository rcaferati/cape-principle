# CAPE 05 · When the weaker agent wins

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/05-crossover` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Model](model.js) · [Tests](model.test.mjs) · [CAPE 04](../../04-scaling/evidence/README.md)

**Can an interface reverse the ranking of two agents at the same computational budget?** In this task, B can solve the underlying search problem with 60% fewer inspections in the worst case. Yet at 50 units, A can guarantee twice as many objectives as B when the interfaces differ.

## Reproduce the reversal

Open [index.html](index.html) locally with the other files in this directory. The experiment runs offline. Leave the budget at **50** and select each row under **Assign the interfaces**.

| Interface for A | Interface for B | A covers | B covers | Leader |
| --- | --- | ---: | ---: | --- |
| Constant | Constant | 40 | 100 | B |
| Constant | Quadratic | 40 | 20 | A |
| Quadratic | Constant | 17 | 100 | B |
| Quadratic | Quadratic | 17 | 20 | B |

Compare the first two rows. Only B’s interface changes. B falls from 100 to 20 objectives while A stays at 40. Compare the last and second rows to change only A’s interface. A rises from 17 to 40 while B stays at 20. Either change reverses the ranking.

With A on constant and B on quadratic, switch from **23** to **24**. Keep the lower chart at **14 titles**. It shows the precise cost of the first objective that A can guarantee before B. Switch to **0–1,560** to see B eventually catch up.

## Define the task and the unit

For each title, return the narrowest of ten ordered widths that fits, or report that none fits. Once a title fits, it fits at all larger widths. Each title has its own unknown boundary. Every answer must be correct, and all unrelated document settings must survive the submission.

- **A** tests consecutive widths starting with the narrowest. Its worst case is ten checks per title.
- **B** uses binary search. There are eleven possible answers. Three binary checks can distinguish at most eight answers. Four suffice, as the implementation verifies for every boundary.

On a title that never fits, A checks widths 1 through 10. B checks 5, 8, 9 and 10. A packet of such titles witnesses the worst case for both strategies at the same time. A can still be faster for a particular title that fits immediately. The ranking measures **worst-case search efficiency on this task**.

Each width check or setting read costs one inspection. Ten inspections cost one budget unit. Computation on observed bits and final submission are free. The agents solve titles independently. Neither gets the answer key.

The same packet of $D$ titles contains 100 header flags and one flag per ordered pair of titles, including self-pairs. The constant interface automatically preserves the pairs and asks the agent to copy the headers. The quadratic interface preserves the headers and asks for the pairs. Each required flag must be read to handle arbitrary settings. Otherwise two inputs differing only in that flag require different submissions after identical observations. The simulator uses reproducible flag values and verifies the final state.

## Derive the crossover

Write $W_A(D)$ and $W_B(D)$ for the two search costs and $H_A(D)$ and $H_B(D)$ for the assigned interface costs. Use inspections throughout. For a fixed objective, A costs less exactly when

$$
H_B(D)-H_A(D)>W_A(D)-W_B(D).
$$

In words, **the work A saves on the interface must exceed the extra work A needs for the objective.** For A on constant and B on quadratic,

$$
C_A(D)=10D+100,\qquad C_B(D)=4D+D^2.
$$

The condition becomes $D^2-100>6D$. The positive root of the equality is $3+\sqrt{109}\approx13.44$. At **14 titles**, B saves 84 width checks but must copy 96 extra settings. A needs 240 inspections and B needs 252.

To change what the agents can guarantee, the budget must also separate their costs. With $b$ budget units the condition for A alone to cover a particular size is $C_A(D)\le10b<C_B(D)$. For 14 titles the interval is $24\le b<25.2$.

## From one objective to effective intelligence

Each integer packet size from 1 through 120 is one equally weighted objective. Each gets a fresh budget. An agent covers that size only if it succeeds for every possible input of the size. Following the [CAPE coverage definition](../../../../research/mathematics/study-notes.md#connecting-realization-to-effective-intelligence),

$$
I_{\mathrm{eff}}(a,I,b)=
\frac{1}{120}\sum_{D=1}^{120}
\mathbf 1\!\left[W_a(D)+H_I(D)\le10b\right].
$$

Costs increase with packet size, so the largest size covered equals the number covered. For search rate $r$ of 10 or 4 checks per title, the continuous limits under the two interfaces are

$$
D_{\mathrm{constant}}=\frac{10b-100}{r},\qquad
D_{\mathrm{quadratic}}=\sqrt{10b+(r/2)^2}-r/2.
$$

Round down and clamp to the interval from 0 to 120. At $b=50$, A with constant overhead can handle 40 titles exactly. B with quadratic overhead needs 480 inspections for 20 titles and 525 for 21. Its guarantee stops at 20.

With either shared interface, B always matches or exceeds A. With A on constant and B on quadratic, B leads at integer budgets 1–21. They tie at 0, 22 and 23. A leads from **24 through 1,487**. Both cover all 120 at 1,488. Equal scores at the ceiling hide the difference in cost.

The opposite assignment also has a reversal. A on quadratic beats B on constant at budgets **2 through 12**. For fewer than ten titles, copying the pair flags is cheaper than copying the headers. Which interface is better depends on the size of the objective.

## Verify the implementation

The simulator executes 480 worst-case traces across two agents, two interfaces and 120 packet sizes. It reuses each trace at 1,561 integer budgets, yielding **749,280 deterministic comparisons** against the independent inverse formulas. The tests also run the strategies directly with exact and insufficient budgets, enumerate every pair of title boundaries and check both reversal intervals.

This is a constructive example with the constant and quadratic costs from CAPE 04. The task changes to make two strategies with different efficiencies possible. The coefficients and task distribution are illustrative. The result shows why an observed ranking can depend on the agent and interface together. It does not measure general intelligence, model tokens, Figma latency or creative quality.
