# CAPE 07 · Do the gains multiply?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/budgets/07-interaction` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive experiment](index.html) · [Model](model.js) · [Tests](model.test.mjs) · [CAPE 06](../../06-upgrades/evidence/README.md)

**At a fixed task size, inspection savings add exactly. At a fixed budget, the number of objectives the agent can guarantee can fall below, match or exceed the additive and multiplicative predictions.** In the continuous version of this particular model, the improvements reinforce each other enough to exceed both predictions whenever both improvements and the budget are positive.

## Try the comparison

Open [index.html](index.html) locally. Keep the sibling [06-upgrades](../../06-upgrades/README.md) directory beside this one. CAPE 07 reuses its agent, interface, inspection counter and page styles. No server or installation is required.

1. **High preservation · 99%** starts with 50 budget units and a 60% reduction in worst-case search work. The original system covers 17 packet sizes. The agent alone reaches 20, the interface alone reaches 47, and the two together reach **100**.
2. Choose **Equal cuts · 60%** to reproduce the default settings from CAPE 06. The counts become 17, 20, 25 and 30. The interaction is much smaller but still positive.
3. Try the four buttons in **One change, four outcomes**. The budget stays at 29 and the agent improvement stays at 60%. Only the percentage of settings preserved changes.
4. Switch to **Continuous** to see the theoretical capacity without the restrictions to whole packets and at most 120 sizes. The cost bars and packet strip below the chart always show the discrete experiment.

## Four runs with the same budget

For each title, return the narrowest of ten widths that fits, or report that none fits. A title that fits at one width also fits at every wider width. Preserve every setting in the document. There is one independent setting per ordered pair of titles, including self-pairs. The agent must read and return every setting the interface does not preserve automatically.

One width check or setting read costs one inspection. Each packet size $n$ from 1 to 120 gets a fresh budget $T=10b$ inspections. Local arithmetic, submission and work performed by the interface are free to the agent. Each size counts once, and only if the agent succeeds on **every** input of that size.

The original search proceeds in order. The seven choices on the agent slider range from linear to binary search, with intermediate strategies switching to binary search partway through. Their worst cases range from ten to four checks per title. A packet in which none of the titles fits forces the worst case for all seven strategies. For an agent improvement of $a$ percent, write $r=10-a/10$. At preservation percentage $p$, the interface automatically keeps $\lfloor pn^2/100\rfloor$ settings.

| Run | Worst-case inspections for size $n$ | Covered at $b=50$, $a=60$, $p=99$ | Gain |
| --- | ---: | ---: | ---: |
| Original $O$ | $10n+n^2$ | 17 | — |
| Agent only $A$ | $rn+n^2$ | 20 | +3 |
| Interface only $I$ | $10n+n^2-\lfloor pn^2/100\rfloor$ | 47 | +30 |
| Joint $J$ | $rn+n^2-\lfloor pn^2/100\rfloor$ | 100 | +83 |

Each result is the number of sizes whose cost fits the budget. Dividing each by 120 gives the [CAPE measure of effective intelligence](../../../../research/mathematics/study-notes.md#connecting-realization-to-effective-intelligence). Both comparison rules give the same conclusions on either scale.

## Why the work adds

For any fixed packet the agent upgrade changes only width checks. The interface upgrade changes only setting reads. The total number of inspections saved is the sum of those two savings.

$$
C_O(n)-C_J(n)=\underbrace{(10-r)n}_{\text{search saved}}+
\underbrace{\lfloor pn^2/100\rfloor}_{\text{setting reads saved}}.
$$

At the opening settings, a packet of 100 titles originally costs 11,000 inspections. The agent saves 600 checks. The interface saves 9,900 reads. Together they leave exactly 500 inspections to perform. Either upgrade alone leaves too much work. At 101 titles the combined system needs 404 checks and 103 reads, exceeding the budget.

## Why coverage can do more than multiply

**Addition** assumes an upgrade adds the same number of objectives with or without the other upgrade. **Multiplication** assumes it gives the same relative factor. The latter comparison requires a positive baseline.

$$
J_{\mathrm{add}}=O+(A-O)+(I-O)=A+I-O,
\qquad J_{\mathrm{mult}}=O\frac{A}{O}\frac{I}{O}=\frac{AI}{O}.
$$

At the opening settings addition predicts 50 and multiplication predicts $940/17\approx55.29$. The measured count is 100. The same agent upgrade adds three objectives on the original interface and 53 on the improved one. Relative to the additive prediction the difference is

$$
\Delta=J-A-I+O=(J-I)-(A-O)=53-3=50.
$$

The strip of 120 packet sizes gives this difference a concrete meaning. Both individual upgrades can unlock sizes 18–20. Adding the gains counts those three twice. Sizes 48–100 require both improvements, so adding the gains misses all 53. For this model the cost increases with packet size and upgrades never remove coverage. Consequently,

$$
\Delta=
\underbrace{J-\max(A,I)}_{\text{require both}}
-\underbrace{(\min(A,I)-O)}_{\text{either one suffices}}.
$$

A positive $\Delta$ means the gains exceed addition. Exceeding multiplication is a stronger condition. For $O>0$, it requires $JO>AI$, equivalently $\Delta>(A-O)(I-O)/O$. The simulator compares integer products before rounding any displayed numbers.

## Four outcomes from one control

At 29 budget units and 60% less search work, $O=12$ and $A=15$. All four outcomes occur well below the ceiling.

| Settings preserved | Interface alone | Additive prediction | Multiplicative prediction | Both | Result |
| ---: | ---: | ---: | ---: | ---: | --- |
| 10% | 13 | 16 | 16.25 | 15 | Below both |
| 40% | 15 | 18 | 18.75 | 18 | Exactly additive |
| 50% | 16 | 19 | 20 | 20 | Exactly multiplicative |
| 60% | 17 | 20 | 21.25 | 22 | Above both |

The result can also fall between the two predictions. At 14 units with both upgrades at 60%, it reaches 14 against predictions of 13 and $100/7\approx14.29$.

When $O=0$, no baseline ratio exists. Near the ceiling, a raw prediction can exceed 120. For instance, at 696 units with both upgrades at 60%, the interface alone already covers all 120 sizes. Adding another three objectives would be impossible. We leave both predictions uncapped so that limitation is visible.

## A stronger result for the continuous model

Allow fractional sizes and remove the 120-objective ceiling. Write $q=1-p/100$ for the share of settings still read manually. The largest feasible size $x$ solves $rx+qx^2=T$. For $T>0$, $r>0$ and $q\ge0$,

$$
x(r,q)=\frac{2T}{r+\sqrt{r^2+4qT}}.
$$

For whole sizes, the actual cost is $\lceil rn+qn^2\rceil$. With an integer inspection budget this fits precisely when the unrounded cost fits. Taking $\min(120,\lfloor x\rfloor)$ therefore recovers the exact discrete count.

The continuous model lets us ask how the **relative** benefit of search efficiency depends on the interface. Differentiating implicitly gives

$$
\frac{\partial\log x}{\partial r}
=-\frac{1}{\sqrt{r^2+4qT}},\qquad
\frac{\partial^2\log x}{\partial q\,\partial r}
=\frac{2T}{(r^2+4qT)^{3/2}}>0.
$$

Let $r_1<r_0$ and $q_1<q_0$ be the improved and original costs. Integrate the positive mixed derivative over $[r_1,r_0]\times[q_1,q_0]$.

$$
\log x(r_1,q_1)+\log x(r_0,q_0)
>\log x(r_1,q_0)+\log x(r_0,q_1).
$$

Exponentiating gives $JO>AI$ for these **continuous capacities**. Lowering the share of settings the agent must read increases the relative value of every reduction in search cost. The same argument runs in reverse for improvements to the interface. Rounding and saturation explain why that strict inequality need not survive in the discrete scores.

## Verification and scope

The opening comparison executes 480 worst-case packets and checks those traces at 1,561 whole budgets, giving 749,280 deterministic comparisons. An independent forward enumeration checks all **1,103,627 combinations** of 1,561 budgets, seven search strategies and 101 preservation percentages. The tests also check the four examples, all two-title inputs at 75% preservation, exact and insufficient budgets, and the continuous inequality.

The experiment measures task-specific efficiency at a fixed operating budget. The shape of the interaction follows from linear search work, quadratic setting work and the objective distribution. Real interfaces can change the task itself, add new costs or alter the agent’s strategy. A result about model intelligence, financial returns or creative quality would require separate evidence.
