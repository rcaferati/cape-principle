# 08A · Drawing a schedule for each job

[Research protocols](README.md) · [The Same Agent](../../demonstrations/same-agent/README.md) · [Independent calculation](../../scripts/job_schedules.py)

**How much of the layout effect depends on the order in which the cards arrived?** With eight planning units, interleaving wins under every balanced schedule assignment examined here. Whether the advantage reaches ten percentage points in all three families depends on the draw.

This retrospective calculation follows the independent schedule comparison in [*An adversarial review of CAPE*](../../docs/attribution.md#research-provenance), p. 6. It keeps the 72 jobs and the Scan policy. The frozen verdict stands.

## Three ways to assign the same cards

Each job contributes twelve matched presentations. Interleaved order shows one variant of each object before the next variant. Grouped order shows all three variants of each object together. Both layouts use the same starting matrix and the same rotations. A card visits every position once in each layout. Which cards arrive together can change.

The [recorded schedules](../../demonstrations/same-agent/README.md#08a--what-changed-across-the-population) used seeds related to job content. The [shared schedule check](../../demonstrations/same-agent/README.md#a-which-balanced-schedules-pass) assigned the same matrix to all jobs. Here we also draw a matrix uniformly and independently for each job. The twelve rotations within a job stay together.

At eight units the original criterion required an absolute difference of at least ten points in **at least two** families. Each family has 24 jobs and 288 pairs, so 29 net deliveries suffice. The stricter three-family comparison is retrospective. Differences below are interleaved minus grouped, reversing the sign convention in the original ledger.

| Schedule model | Overall difference at eight, percentage points | At least two families | All three families |
| --- | ---: | ---: | ---: |
| Recorded | +14.35 | Passed | Passed |
| One uniform draw for all jobs | +14.36 expected | 2,580 / 2,592 | 1,386 / 2,592 |
| Independent uniform draws | +14.36 expected | 99.9978% | 54.4155% |

**The expected difference stays the same across the two uniform models.** Each job has the same marginal distribution in both. Changing which jobs share a draw changes how often their gains align. Under independent draws, Atlas always clears ten points, Ensemble clears them 99.9951% of the time and Museum 54.4181%. Requiring all three makes the verdict particularly sensitive to Museum.

## When the lead reverses

At eight units a grouped catalogue first reveals a third object at read seven or later. Testing one plan and committing it require two more units. Grouped therefore misses every three-object job. All 13 feasible one-object jobs have a single acceptable card each. In both layouts that card arrives early enough to deliver in five of twelve rotations. The recorded totals are 189 versus 65 of 864. Under independent draws the interleaved advantage ranges from 62 to 211 net deliveries.

At 24 units, grouped won the recorded comparison by four deliveries, 487 against 483. Under independent draws, grouped leads by **0.56 percentage points in expectation**. Grouped wins in 83.6021% of assignments, interleaved in 11.4859% and the layouts tie in 4.9120%. No family clears ten points at 24. At 40 the original layouts both delivered 552 of 864.

These probabilities describe the schedule model on the fixed jobs. They give no estimate of how often a deployed agent would benefit from either layout.

## Exact count

The [specification](../../demonstrations/same-agent/SPEC.md) permits four object rows with three variants ordered separately in each row. The $4!(3!)^4=31{,}104$ matrices divide into 2,592 schedules of twelve rotations. Each schedule has exactly one representative with A first and A1 first in its row.

For each job $j$, let $h_j(d)$ count schedules giving a net difference of $d$ verified deliveries over the twelve pairs. For a set $J$ of independently scheduled jobs, the probability of net difference $k$ is

```math
\Pr(D_J=k)=\frac{[z^k]\prod_{j\in J}\left(\sum_{d=-12}^{12} h_j(d)z^d\right)}{2592^{|J|}}.
```

The coefficient counts assignments whose differences sum to $k$. The [checker](../../scripts/job_schedules.py) multiplies these counts with integers, first within families and then across families. For the two threshold comparisons it combines the passing and failing counts for each family. For the shared model it scores all jobs together on each schedule.

Run `python3 -B scripts/job_schedules.py` from the repository root. The check reconstructs all 2,592 recorded Scan verdicts and successful completion times, including the shuffled control. It then scores the two structured layouts on every starting matrix. A read, a test even on failure and a final verified commitment each cost one planning unit. The execution ceiling remains four. Catalogue setup, memory, sorting and assignment generation stay outside the planning allowance. Probabilities are exact before display rounding.
