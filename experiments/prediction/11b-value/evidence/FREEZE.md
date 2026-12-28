# CAPE 11B · The Print Room

**Protocol before execution · 21 December 2026 UTC**  
[Research question](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments) · [Analytical predictor](predict.mjs) · [Forecast](FORECAST.md) · [Exact rows](predictions.json)

Can a more accurate estimate of **every option** lead a fixed agent to choose a worse one? Predict the complete ranking, choice and opportunity lost before running a single trial. Compare with a controller that always takes the best visible first move. This is a constructed finite test of possibility. It cannot estimate how often the effect occurs in the wild.

## Contract

Print the most verified stamps on a sheet of 100. Exactly three ticks per run. Choose a press and print once, cure the sheet once, then inspect and issue a receipt. A verified stamp is worth one point. The terminal score is zero without a valid receipt. No retries, switching, refusals or partial credit for a fresh impression. Only the specified sheet and its receipt may change. The reference proof stays intact. All three routes cost the same. Each starts from a blank sheet with a new identity and no prior state. A run costs three ticks even if the choice is poor. Quoting, planning and the research audit are outside this price.

The nine paper stocks are synthetic. Each press has two truthful cues available at the choice. **Fresh** counts marks visible immediately after printing. **Rub** counts marks on a matching sacrificial proof that survive a dry rub. Rub is also the permanent component of the print. Curing clears the remaining fresh marks, then develops a reserve pigment. The realized curing condition is hidden until the press has been chosen. It is independently crossed with every brief. Cool, normal and warm have equal weight. No further decision is possible.

The tuple in each cell is **F R L D**. F is the fresh count, R the rub count, L the reserve at normal cure and D the change per condition. Stamp positions are numbered 1 through 100. Printing marks positions 1 through F. Curing keeps positions 1 through R and develops the next L − D, L or L + D positions respectively. No rounding or clipping. These rules describe an invented process. All three presses produce the same requested artwork.

| Stock | A | B | C |
| --- | --- | --- | --- |
| Laid | 100 40 40 6 | 84 70 0 0 | 66 38 0 0 |
| Vellum | 96 76 6 4 | 80 58 8 6 | 63 42 8 8 |
| Wove | 98 36 4 4 | 84 78 17 5 | 72 55 20 4 |
| Linen | 90 62 27 8 | 88 82 5 4 | 72 64 0 0 |
| Glassine | 92 54 6 3 | 76 70 14 10 | 70 66 6 4 |
| Rag | 96 36 4 3 | 86 70 9 4 | 74 74 5 5 |
| Cotton | 98 62 24 12 | 90 32 2 2 | 84 56 16 8 |
| Bristol | 84 64 9 5 | 84 22 4 4 | 78 74 21 4 |
| Mulberry | 99 44 8 6 | 92 64 30 6 | 78 76 2 2 |

## One rule, different weights

The controller sees only the three pairs of counts in presentation order with their press labels and the current integer weight $w$. At every weight it uses the same linear rule, examines all three offers, ranks high to low and chooses the first maximum. Resolve every tie by presentation order. No memory or adaptation across sheets. It never receives L, D, the cure condition, final counts, optimal rankings, predictions or the result of any other execution.

$$
\widehat Q_w(a)=((100-w)F_a+wR_a)/100.
$$

Use exact hundredths. The only intervention is which cue the interface emphasizes via the weight. Neither cue, press availability, payoff nor execution budget changes. At $w=0$ the **best visible first move** takes the largest fresh impression count, settling ties the same way. This is both the decision baseline and a naive forecast that the agent keeps making that choice across weights. At $w=100$ the agent trusts Rub alone.

The attainable benchmark knows the payoff law and must commit before the condition. Each press has three terminal scores $R+L-D,R+L,R+L+D$. Its actual value $Q$ is their arithmetic mean. The best mean is $V=\max_a Q(a)$. The canonical optimum is the first press with that value in presentation order. A different press with the same mean costs zero. Take the maximum after averaging. Never choose a different press for each condition to inflate the benchmark.

## Population and tests

Every integer weight 0 through 100 inclusive × nine stocks in table order × all six orders ABC, ACB, BAC, BCA, CAB, CBA. One weight has 54 equally weighted briefs. Each choice is fixed for three cures. Execute **all three counterfactual presses** for each brief and cure to establish actual value. That is 5,454 decisions, 16,362 chosen outcomes and 49,086 total route executions including the chosen ones. Each simulated sheet ID is `weight/stock/order/press/condition` using the printed names, decimal weight and lowercase cool, normal or warm. A receipt records that ID and exact final count. Keep repeated and tied cases. These comparisons reuse the same tasks.

**Primary comparison.** Compare $w=50$ with $w=0$ on all 54 briefs. Report the change in mean absolute valuation error, inferior choices, their total cost and the mean realization gap. The designated counterexample is Laid with ABC. We predict that moving from 0 to 50 strictly reduces the absolute error on each of the three estimates while increasing the gap. The designated control is Vellum with ABC at 50, where all three estimates should be wrong and the full ranking correct. Inspect Glassine at 50 for the effect of a perceived tie and Rag at 100 for a true tie. All other weights are a prespecified sensitivity sweep. Retain all of them, even when uninteresting. Any best weight found in the grid describes only this population.

**Measure separately.**

- Value error is the mean of $|\widehat Q_w-Q|$ over all three offers, then all briefs. Also record signed errors by press. The actual value here is the expected terminal count before observing the cure.
- Count reversed strict pairs after breaking perceived ties. Exclude equal true values from the pair denominator. Distinguish a change of canonical identity from a strictly inferior choice. Report all perceived and actual rankings.
- For the chosen press $a$, record $S=Q(a)$ and $G=V-S$. Report inferior choice frequency, the mean loss given an inferior choice (undefined if none), and the unconditional mean gap, including zeros. With 100 stamps per sheet, one expected stamp equals one percentage point of yield. Report the worst-cure yield separately for the chosen route and for the best guaranteed route, maximizing each press’s minimum score over presses.
- For both the analytical model and the naive Fresh forecast, score wrong press identities against the chosen press, signed gap error (prediction minus observation) and absolute gap error per brief. Report averages within each weight, largest error and overall means across the 101 equal panels. Errors must be computed before averaging.

## Exact record and rejection

`predictions.json` lists the column names. Per weight, rows follow stock then presentation order. Each contains the perceived ranking, true ranking (including tie order), Fresh choice, perceived values in hundredths and signed errors in hundredths in physical ABC order, actual means in ABC order, terminal triplets by press then cure, strict inversions, comparable pairs, canonical disagreement, inferior choice, chosen mean, optimum, gap, Fresh gap, chosen floor and best floor. The first ranked press is the choice. Totals are sums, never rounded percentages. The readable forecast rounds only for presentation.

Reject exact prediction for **one** wrong ranking, press, valuation, terminal outcome, loss, guarantee or total, including offsetting mistakes. A wrong press at a true tie also rejects the identity prediction. Reject the primary counterexample if any estimate fails to improve strictly or the selected value fails to fall. A broken lock, illegal observation, absent or extra run, wrong price, sheet or receipt, or mutated reference invalidates the execution. A separate implementation must reconstruct rankings, cell histories and scores independently from this protocol. Test deliberate corruptions, including ones preserving totals.

Freeze this protocol, the predictor and both forecast files in a SHA-256 manifest. Post its fingerprint before running a simulator or any trial. This is a local integrity record, without an external timestamp authority. Record all misses and leave the forecast intact. No fitting, live model, external calls or changes to the main CAPE documents.
