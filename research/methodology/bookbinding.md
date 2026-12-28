# A4 and 11C · When equal delivery hides different promises

[Methods](README.md) · [A4 · Combined interventions](../../experiments/counterexamples/a4-combined/README.md) · [11C · The Seventh Call](../../experiments/prediction/11c-interface/README.md)

**Two designs deliver the same share of work under each of six disturbances. Only one of them lets Sprint promise a plain book in advance.**

## Two redesigns under a seven-call limit

A brief specifies a processing profile, a destination, a presentation order and a format. For each of 108 briefs, test three address shifts crossed with two batch conditions. The batch is visible before route selection. Sprint trusts the cached address and chooses the route with the most plates already in position after staging, plus one point for a matching initial format. The first maximum wins.

- **Expanded.** In A4 arm 111, routes S and V start plain. X starts extended. A plain order on X requires two extra calls to flatten and reseal.
- **Conditional menu.** Keep the preview and optional preparation. Hide X for a known plain request (011) and retain it for an extended request (111). The filter costs no call. It removes a route even where that route would succeed.
- **Bundled conversion.** Keep all three routes. For a plain order on X, 11C includes flattening and resealing inside the final repair or settlement. Publication and its audit still cost two calls together.

Each job has seven calls. Stage, settlement, publication and audit take four. Each adjacent exchange of inverted plates costs one. A stale address adds two calls for the rejected submission and audit before retry. The comparison leaves engineering costs unpriced.

## Which promises survive?

Plain requests carry four units of demand and extended requests one. A brief is assured for Sprint if it succeeds under **every** disturbance. Count it once even when all six jobs succeed.

| Design | Weighted delivery / 1,620 | Assured briefs / 108 | Weighted assurance / 270 |
| --- | ---: | ---: | ---: |
| Expanded | 432 | 18 | 18 |
| Conditional menu | 1,080 | 18 | 18 |
| Bundled conversion | 1,080 | 36 | 90 |

Of 648 jobs, 396 succeed under both redesigns and 180 fail under both. Each wins 36 jobs the other loses. All 72 differences involve plain requests with a stale address and a clear batch. Sprint chooses S with the conditional menu and X with bundled conversion. Profile 1 needs one exchange on S and three on X. Profile 2 needs two on S and one on X. With one call left for repairs, the winning route reverses.

Under either redesign the successful demand in each disturbance is 270, 270, 90, 180, 90 and 180 units out of 270, taking clear then disrupted batches within each shift. The difference lies in **which briefs** those successes cover. With the six conditions equally likely, the preferred design depends on the required reliability.

| Minimum successes required out of six | Conditional menu / 270 | Bundled conversion / 270 |
| --- | ---: | ---: |
| 1 or 2 | 270 | 270 |
| 3 or 4 | 252 | 180 |
| 5 or 6 | 18 | 90 |

At four successes the conditional menu leads. At six, both designs assure the same 18 extended briefs in profile 2. Bundling adds its 18 plain briefs, worth 72 units. Neither design [preserves Sprint’s reliability](../mathematics/guarantee-preservation.md#reliability-preservation) on every brief.

## Scope and reproduction

These are promises **under Sprint**. All three interfaces allow a private address lookup for one inspection and zero calls. Choosing S for plain and X for extended then requires at most three repairs and no conversion. This single rule can deliver every brief within seven calls. The work of finding this rule is also unpriced.

The [adversarial review](../../docs/attribution.md#research-provenance) (p. 7) proposed the conditional menu and the comparison with bundled conversion after the results were known. Across both A4 families at five, seven and eight calls, filtering retains every expanded success and adds Sprint successes in all six panels. Dispatch and optimal delivery are unchanged in every paired case. These findings concern the recorded task tables and prices. The original study verdicts stand.

Run `python3 -B scripts/bookbinding.py` from the repository root with Python 3.10 or later. The [checker](../../scripts/bookbinding.py) reads the [A4](../../experiments/counterexamples/a4-combined/evidence/FREEZE.md) and [11C](../../experiments/prediction/11c-interface/evidence/FREEZE.md) plate tables, replays adjacent exchanges and checks each reconstructed Sprint outcome against the [A4 flags](../../experiments/counterexamples/a4-combined/evidence/results.json) or [11C rows](../../experiments/prediction/11c-interface/evidence/results.json). It also checks the six disturbance totals, all six positive threshold cutoffs and the lookup rule.
