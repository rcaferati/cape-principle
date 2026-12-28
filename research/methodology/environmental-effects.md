# Environmental effects

[Research protocols](README.md) · [H1 and its population test](../../FORMALISM.md#10-testing-claims) · [Architectural decisions](architectural-decisions.md)

**How often does a specified change to the environment materially alter what an agent delivers?**

**Proposed protocol.** Complete the [study record](README.md#before-collecting-outcomes) before collection. The threshold for a large effect and the frequency that would justify “strongly shaped” depend on the application. Give both a practical justification before looking at the evaluation data.

## The comparison

1. **Draw comparisons.** Define the population of agents, independent tasks or workloads, resource regimes and directed interface edits. Specify how to sample each factor and how much each combination counts. Include edits expected to make little difference. A panel chosen for dramatic contrasts can establish sensitivity in those cases only.
2. **Match the conditions.** For each comparison, fix the agent, objective, authority, resource limits, disturbances and scoring rule. Change one feature. Randomize presentation order and pair equivalent initial states in fresh contexts. Record changes in instructions or tool descriptions. If two things must change together, name the combined intervention.
3. **Verify delivery.** Apply the same acceptance test to both histories, including intermediate protections and the final receipt. Score failed delivery as zero and retain the reason. Record forbidden attempts, actual violations and lost capabilities separately. Where a reachability check is available, distinguish goals reachable in both designs, newly reachable, lost and unreachable in either. Keep all groups in the primary denominator.
4. **Price the work.** Count observation, testing, commitment, repair and verification. Hold prices fixed for the primary contrast. Freeze alternative prices, workload weights and budgets separately. Replay a fixed sequence under a new price only if the policy cannot adapt to it before cutoff. Otherwise choose again under the changed budget.

## What counts as large?

For a sampled comparison $c$, define $\Delta_c$ as the change in expected verified score under the two environments. Use identical within-case weights in both. Estimate the population share $p$ with $|\Delta_c|\ge\delta$. The hypothesis under test is $p\ge q$. Report beneficial and adverse shares separately, the signed mean and the distribution of effects.

**Decide where the absolute value belongs.** If the unit is a job, average over its presentations and repeats before taking the absolute change. Two equally weighted presentations with effects $+1$ and $-1$ give a job effect of zero. Both presentations have absolute effect one. The two analyses answer different questions. Keep repeated jobs, shared workloads and menus together when estimating uncertainty.

A panel range compares the most and least successful alternatives. A one-feature comparison asks what changes when that feature is added to a given starting design. Report both if useful. A range selected on noisy outcomes can exaggerate the contrast. If it informs a recommendation, select on development data and evaluate the fixed pair on fresh cases.

## A conservative test for noisy scores

A complete finite census with exact scores needs only the declared weights. With sampled cases and repeated stochastic trials there are two uncertainties. A case may be classified incorrectly, and the sampled cases may differ from the population.

One reproducible option assumes $n$ independent cases drawn from the target distribution and, within each case, $m_i$ independent paired differences in $[-1,1]$ with common conditional mean $\Delta_i$. Fix both sample sizes before evaluation. Split the total error allowance into positive parts $\alpha_1+\alpha_2=\alpha<1$.

1. Around each paired mean form an interval of radius $h_i=\sqrt{2\log(2n/\alpha_1)/m_i}$, intersected with $[-1,1]$. [Hoeffding’s inequality (Theorem 2)](https://doi.org/10.1080/01621459.1963.10500830) and a union bound cover all case effects together with probability at least $1-\alpha_1$. For exact case scores use point intervals and allocate all error to sampling.
2. Count a case as definitely large if its interval lies entirely at or above $\delta$ or entirely at or below $-\delta$. Count it as possibly large if the interval includes any value with magnitude at least $\delta$. Let $L$ and $H$ be the respective fractions. Retain all unresolved cases.
3. For independent population draws, use $a=\sqrt{\log(2/\alpha_2)/(2n)}$. A conservative interval for $p$ is

```math
[\max(0,L-a),\ \min(1,H+a)].
```

On simultaneous coverage, the sample fraction of truly large effects lies between $L$ and $H$. The second bounded-mean inequality covers its difference from $p$ except with probability at most $\alpha_2$. Adding the two failure probabilities gives the stated coverage. For a fixed finite census with noisy scores, allocate the full error allowance to the case intervals and use weighted bounds without the sampling term. Do not apply the independent-draw formula to clustered or unequally sampled data. Specify a design-appropriate procedure before collection.

A lower bound at least $q$ supports this population claim. An upper bound below $q$ challenges it. Otherwise the comparison remains unresolved. Simulate the proposed design before committing, since conservative intervals can be wide even with many repeats.

### Can the proposed test resolve the question?

**Check precision before collecting outcomes.** In the [adversarial review’s example](../../docs/attribution.md#research-provenance) (p. 19), take 100 independent cases, 20 paired repeats per case and a ten-point threshold $\delta=0.10$. Allocate $\alpha_1=0.025$ to all case intervals together. With another $\alpha_2=0.025$ for population sampling, the two radii are

```math
h=\sqrt{2\log(8000)/20}\approx 0.948,\qquad
a=\sqrt{\log(80)/200}\approx 0.148.
```

Even a mean of $+1$ leaves a lower endpoint near $+0.052$. A mean of zero still admits effects as large as $0.948$ in either direction. For any observed mean $x$ in $[-1,1]$, the clipped interval is definitely large exactly when $|x|-h\ge\delta$, and possibly large exactly when $|x|+h\ge\delta$. Here $1-h\lt\delta$ and $h\ge\delta$. Every case remains unresolved. Consequently $L=0$, $H=1$ and **every possible dataset gives the prevalence interval [0, 1]**. This procedure can neither support nor challenge any allowed prevalence threshold at this design.

Two boundary checks show how much precision this particular bound demands. Keep the 100 cases and the same error allocation.

| Observation | Condition for a definite classification | Minimum paired repeats per case |
| --- | --- | ---: |
| All differences equal +1 or all equal −1 | $h\le 0.90$ to certify a large effect | 23 |
| Mean difference exactly zero | $h\lt 0.10$ to exclude a large effect | 1,798 |

Equality counts as large. These are the first counts at which the indicated observation can settle **one case** under this bound. Other procedures can have different requirements. Neither count guarantees useful power for the population claim.

Before fixing the design, check the most favorable possible data in each direction. Even with perfect case classification, the lower endpoint cannot exceed $\max(0,1-a)$ and the upper endpoint cannot fall below $\min(1,a)$. Then simulate plausible effects, noise and dependence under the proposed sampling design. Record how often the interval supports, challenges or leaves the claim unresolved. If the procedure cannot distinguish the outcomes of interest, revise it before collecting the evaluation sample.

### Can more cases settle the question?

**With a fixed number of repeats, two populations can yield identical score distributions and opposite answers to the same prevalence question.** A follow-up to the [adversarial review](../../docs/attribution.md#research-provenance) reported the percentages below. Here is an independent construction.

Draw each case independently. It has 21 hidden switches. In one population, draw uniformly from settings with an even number of active switches. In the other, draw uniformly from settings with an odd number. Keep the setting fixed within the case. The baseline always scores zero. On each repeat, draw one of 105 positions uniformly with replacement. The first 21 correspond to the switches. The remaining 84 always score zero. The new environment scores one if the draw hits an active switch and zero otherwise.

With $K$ active switches, the effect is $K/105$. At $\delta=0.10$ the effect counts as large exactly when $K\ge 11$. Each population has $2^{20}$ equally likely settings. Counting those with at least 11 active switches gives

```math
p_{\mathrm{even}}=\frac{431910}{2^{20}}\approx 41.19\%,\qquad
p_{\mathrm{odd}}=\frac{616666}{2^{20}}\approx 58.81\%.
```

Twenty draws touch at most 20 switches. For any fixed draws, flipping the first untouched switch pairs every even setting with an odd setting that yields the same sequence of scores. Thus the entire score distribution agrees for any number of independent cases with at most 20 repeats each. Scores alone cannot distinguish these populations, even though only one meets $q=0.50$.

Before adding cases, check whether the scores can distinguish the populations of interest. Consider deeper sampling within cases, informative observations or justified assumptions about how effects vary. Otherwise report bounds and leave unresolved thresholds open. The [exact check](../../scripts/environmental_effects.py) finds a difference at 21 repeats for this pair. That gives no general sample size or guarantee of useful power.

## Retrospective checks

[10D](../../experiments/agents/10d-realization-gap/evidence/SCOPE.md) prespecified a split between targets already reachable with Move and newly reachable targets. The [earlier assessment](../../docs/attribution.md#research-provenance) (p. 5) examined that split and counted A4’s 144 one-feature changes at the original weights. The [referee report](../../docs/attribution.md#research-provenance) (pp. 8–9) revisited both comparisons, varied the prices in The Same Agent and gave the two A4 formats equal weight. CAPE then counted gains and losses by job and traced which feature changes switched sign.

### The Same Agent

[Scan](../../demonstrations/same-agent/README.md) faced 72 jobs with 12 paired presentations each. At eight units, 39 presentations succeeded in both orders, 150 only interleaved, 26 only grouped and 649 in neither. The interleaved advantage was 124 of 864, or 14.35 points. Averaging first within each job gives 31 improvements, 41 ties and no declines. The 26 adverse presentations still matter. At 40 units both orders delivered the same 552 cases.

Scan follows the same sequence until cutoff. At eight units the net deliveries per 288 paired presentations in each family change with the price of each operation.

| Prices | Museum | Ensemble | Atlas | Families gaining at least 10 points |
| --- | ---: | ---: | ---: | ---: |
| Recorded | 31 | 42 | 51 | 3 of 3 |
| Double each test | 24 | 31 | 46 | 2 of 3 |
| Double commitment | 20 | 28 | 40 | 1 of 3 |
| Double each read | 9 | 10 | 16 | 0 of 3 |

### A4

All twelve [scripted panels](../../experiments/counterexamples/a4-combined/evidence/README.md) span at least five points across eight interfaces. Each panel also contains twelve directed one-feature additions. These comparisons share jobs.

| Plain to extended weight | Help | Harm | Tie | Absolute change ≥ 5 points | Absolute change ≥ 10 points |
| --- | ---: | ---: | ---: | ---: | ---: |
| 4 to 1 | 56 | 42 | 46 | 86 | 60 |
| 1 to 1 | 77 | 21 | 46 | 83 | 60 |

Nineteen additions changed from harmful to beneficial, two from harmful to neutral and two from neutral to beneficial. All involved the transformation feature. The same number of large effects at ten points coexists with substantially different practical advice.

### 10D

[Adding Swap to Move](../../experiments/agents/10d-realization-gap/evidence/SCOPE.md) changed the menu and its description. Average both attempts within each of 200 targets. Weight the five strata by their population shares, renormalizing within a subgroup. The approximate 95% intervals use 1.96 standard errors, with the variance of each stratum mean multiplied by its squared weight.

| Targets | Delivery change in points | Interval |
| --- | ---: | ---: |
| Entire weighted workload | +13.46 | +8.93 to +17.99 |
| Already reachable with Move in four actions | −2.98 | −8.67 to +2.71 |
| Newly reachable in four actions | +43.50 | +35.19 to +51.81 |

The subgroup intervals are exploratory. The previously reachable estimate leaves a five-point loss plausible. Reported mean reasoning rose from about 539 to 904 tokens. Deliveries per thousand reported reasoning tokens fell from 0.972 to 0.728. This ratio of weighted means excludes input, execution and other costs. It answers a different question from delivery at a fixed allowance.

Run `python3 -B scripts/environmental_effects.py` for the [reconstruction](../../scripts/environmental_effects.py). None of these populations estimates the prevalence of large effects in ordinary use.
