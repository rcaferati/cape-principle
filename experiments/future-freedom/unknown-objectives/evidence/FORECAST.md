# Predictions before the objectives were revealed

[Contract and proof](DESIGN.md) · [Scored criteria](predictions.json) · [Architecture ceilings](bounds.json)

**Primary call.** Retaining L solely for departure saves at most eight future calls. Under deterministic minimax regret over the interval from zero to eight, buy below four, either decision at four, skip above four. The scored policy skips ties. We expect the ceiling to hold and the purchase rule to lose to a family-specific rule at some prices.

| ID | Claim | Frozen acceptance |
| --- | --- | --- |
| P1 | Held-out comparisons outside the applicable per-length interval | 0 of 1,296 |
| P2 | Departure savings above 8 for L, 5 for G or 4 for I | 0 of 432 |
| P3 | Constructed controls pass | 4 of 4 |
| P4 | Briefs strictly helped by L at departure, before the purchase fee | 36–80 of 144 |
| P5 | Briefs saving all eight calls at L departure | 4–24 of 144 |
| P6 | Families with both zero and eight among their L departure savings | 2–3 of 4 |
| P7 | Briefs exceeding four saved calls when I may be used once at any time | 12–48 of 144 |
| P8 | Briefs where repeated access exceeds the one-use ceiling at any of the three sites | 10–48 of 144 |
| P9 | Strict price errors across the four families at L departure | 2–10 of 52 |
| P10 | Site and permission pairs reaching their ten-leg ceiling on at least one brief | 4–6 of 9 |

Ranges are inclusive. P1 and P2 are mathematical checks. P3 checks tightness and intentional failures of using the wrong rule. The other seven ranges are judgments made before seeing the families. They carry no statistical confidence level. The counts overlap. P4–P6 concern the primary permission. P7 and P8 test how often its assumptions matter. P9 tests investment decisions directly. P10 asks whether a bound computed for general sequences can be reached on a constrained collection.

**Control predictions.** Going straight to L saves 8 with L at departure. Staying at A saves zero everywhere. Scanning D before delivery at I saves zero at I departure and 9 with one later use. Scanning I and then D before filing at I saves 9 with one use and 13 with repeated use. These four known constructions are excluded from forecasts about the hidden briefs.

**Why these ranges?** L lies far from the initial station. A single mandatory visit there can realize the full ceiling, but an alternative nearer the start or a mandatory first visit elsewhere may erase it. I is cheap to reach from A and expensive to regain from D. Repeated use needs several profitable returns in one brief. The strictest family-level question is whether every family spans the same extremes. An upper bound can be correct and the buying decision too expensive for a narrower family.

**Falsification.** Reject the corresponding bound for this implementation if any legal optimal route violates it. Report a strict pricing error even if the bound holds and whether the forecast of such errors passes or misses. A constructed counterexample to extending the opening bound to a new permission cannot falsify its original scoped version. Do not adjust the ranges after reveal.
