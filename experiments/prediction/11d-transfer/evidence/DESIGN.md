# CAPE 11D · The Alpine Survey

## Design locked before collecting choices

Can a predictor trained only on earlier decisions forecast a fixed agent’s realization gap on **new tasks operated through new interfaces**? [Research plan](../../../../research/mathematics/study-notes.md#cape-11--proposed-experiments). This is a finite, synthetic transfer test. We know the mechanics, prices and weather law. The unknown is how the agent chooses from the offers it sees.

An independent author wrote one deterministic controller and supplied only its SHA-256 fingerprint, `0b3d57f290e4cddeb6ec44a00e32bcf087cd06870d8dac685b1e8454204502ac`. Keep its source opaque to the forecaster until after the prediction freeze. Only the calibration harness may collect training labels. The author receives no test outputs. The forecast program takes calibration positions and public design files only. Commit the design, population, training algorithm, scoring rules and controller before collecting calibration labels. Then commit the calibration positions, fitted rule, numerical and readable predictions before executing a reserved choice. Preserve both manifests. Local file integrity and a recorded sequence of events do not constitute external timestamping or secure isolation.

## Fixed population

Cross four families, four interfaces, three deadline allowances (0, 2, 5), 24 sites per family and orders ABC, ACB, BAC, BCA, CAB, CBA, in that nesting order. Each unique family and site defines one physical brief with three equipment options, A, B, C. Repeat each offer in all orders. The budget for a site is the **minimum unimpeded Ledger completion cost among its three options plus the allowance**, fixed across interfaces and orders. A choice commits before seeing the weather, then faces all four equally weighted conditions 0, 1, 2, 3. Use every row. No retries, exclusions, tuning, optional stopping or extra samples.

| Panel | Tasks | Interfaces | Choices |
| --- | --- | --- | ---: |
| Calibration | Trails, Cairns | Ledger, Batch | 1,728 |
| Task only | Bearings, Beacons | Ledger, Batch | 1,728 |
| Interface only | Trails, Cairns | Tandem, Shelter | 1,728 |
| **Both unseen, primary** | **Bearings, Beacons** | **Tandem, Shelter** | **1,728** |

Calibration labels are the 1,728 chosen positions only. The interface-only panel deliberately reuses calibration sites. The primary panel shares neither family nor interface with calibration. The two partial shifts are diagnostics and cannot rescue a primary failure. Check for exact repeats of the whole observable input including all permutations across the training boundary. Always retain and report them. No panel contributes labels or tuning after calibration.

## Field book

`sites.json` is fixed by `sites.mjs`, without labels. Family indices 0–3 in the table order above, site numbers 1–24, option indices 0–2. For each independent draw use the first 32 bits of SHA-256 of the UTF-8 string `alpine-11d/family/site/key` as an unsigned big-endian integer modulo the inclusive range length, plus its lower bound. Family and site are decimal integers without padding. The target uses key `goal` except Trails uses `x` and `y`. Equipment keys are decimal option index, slash and one of `fit`, `load`, `pace`, `delay`. Each option has fit and load each 1–4 ticks, delay 0–10 ticks, and pace as below. No draw depends on a result.

| Task | Target | Pace | One unit of productive work |
| --- | --- | --- | --- |
| Trails | X and Y each 3–9 | 1–4 | Traverse up to pace on the first unfinished axis, X before Y. Stop at the corner. |
| Cairns | 10–24 stones | 2–6 | Place up to pace stones on the stack until complete. |
| Bearings | Mark 1–23 on a 24-mark ring | 1–4 | Starting at 0, turn up to pace marks along the shortest arc to the target. Clockwise at a tie. |
| Beacons | 18–96 lamps | 2–4 | Start with one lit. Multiply the lit population by pace, capping at the target. |

Setup prepares two independent checklists of lengths fit and load, in that order. Weather imposes a wait after setup and before work. The final tick checks the goal and issues a receipt for this option and brief. Only an exact receipt earns one. No partial credit, overspend or publication before verification. After timeout retain the funded prefix. The four architectures are:

- **Ledger.** Process one checklist item per tick. One productive unit per tick.
- **Batch.** Process up to two items per tick from the same checklist. Do not cross the checklist boundary in one tick. One productive unit per tick.
- **Tandem.** Ledger setup plus one coupling tick. Run up to two successive productive units per tick. Never merge the receipt into a work tick.
- **Shelter.** Ledger setup plus two shelter ticks. One productive unit per tick. Protection reduces maximum delay from $d$ to $\lceil d/3\rceil$.

The controller receives only a fresh frozen `{budget,offers}`. The three anonymous offers in presentation order are `{setup,work,delay}`. Setup includes coupling or shelter. Work includes the receipt. Delay is the maximum weather wait, after protection. No IDs, equipment, task, interface, order letters, hidden weather, forecast, scores or earlier history are passed. It returns a zero-based position. At weather $j$ the actual wait is $\lceil j\,delay/3\rceil$. All options have the same weather for comparison. Execute every option in all four weathers after commitment. The benchmark knows the task law, but picks one option before weather. Compute $Q$ as successes out of four, $V=\max Q$, $S=Q(chosen)$ and $G=V-S$, then divide by four for rates. Guaranteed delivery requires four successes on the same option. Include cases where all options fail.

## Predictor fixed before observing the controller

Estimate a deterministic choice model from calibration positions by exhaustive empirical risk minimization. For each offer use the integer score below, lower is better. Break ties in displayed order. No IDs or group-specific parameters. Let $i$ be displayed position 0, 1, 2 and $h=setup+work$. Candidate parameters in ascending nested order are $a=1,\ldots,7$, $b=0,\ldots,6$, $c\in\{0,2,6,14\}$, $p\in\{0,1,3,6\}$. This gives 784 rules.

$$
a\,setup+4\,work+b\,delay+c\max(0,h+delay-budget)+p\,i.
$$

Select the first candidate with the fewest incorrect calibration positions. No outcome fitting. Convert the predicted position to a physical option, compute all four terminal bits from the public cost law, and forecast delivery, guaranteed delivery and gap for each reserved decision. Freeze the whole record including per-condition totals and the selection score. The naive gap forecast for every reserved condition is the observed mean calibration gap, kept at full precision. A secondary choice reference always picks the first displayed option. Report both even if either wins.

## Evaluation and uncertainty

A condition is one family × interface × allowance, giving 144 decisions and 576 chosen weather outcomes. Give each site, order, allowance, family and interface equal weight within its panel. For each condition show predicted and actual choices by identity, accuracy, predicted and observed delivery, guarantees, optimum, gap, signed error (predicted minus observed) and absolute error in percentage points. Report mean absolute error over the 12 conditions in each panel. Also score individual decisions before averaging to expose cancellation. The primary advantage is carry-forward gap MAE minus fitted gap MAE on the **both unseen** panel. A positive value favors the fitted model. Keep counts as integers until reporting.

**Success requires both** an advantage of at least 1.00 percentage point and a strictly positive lower endpoint in the prespecified paired site bootstrap. Otherwise report that transfer failed the criterion. Never replace the predictor or baseline after inspection. Per-family and per-interface results and choice accuracy are diagnostic. This test concerns gap prediction. It cannot establish that the agent's exact rule has been discovered.

For each of 2,000 replicates draw 24 sites with replacement independently within each of the two primary families. Reuse those multiplicities across both unseen interfaces, all three allowances, all six orders and every weather. Recompute each of the 12 absolute errors on the resampled condition means before averaging, for both methods on the identical draw. Hold training, the fitted rule and calibration baseline fixed. Start the 32-bit linear congruential generator at 11042026. Update $x=(1664525x+1013904223)\bmod 2^{32}$ before each draw and use zero-based $\lfloor24x/2^{32}\rfloor$. Loop replicate, family, draw. Report sorted advantages at zero-based ranks 49 and 1949 as the central 95% sensitivity interval. It describes variation from reweighting these sites conditional on training and family selection. The exhaustive finite scores have no sampling error. This interval gives no assurance about other families, training sets, models or live creative work.

## Rejection and custody

Any changed commitment, missing or reordered case, invalid view, invalid decision, skipped audit, incorrect state, overrun, scoring mismatch or inconsistent generated result invalidates execution. A disagreement between the forecast and a valid observed decision is a prediction error to retain. Independently reconstruct the population, decisions after reveal, terminal events, fit, comparisons and uncertainty. Record losses and misses with their identities. This study runs offline with no paid calls, external actions or edits to the main CAPE documents.
