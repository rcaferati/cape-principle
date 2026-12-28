# The Evidence Room

[Interactive records](evidence.html) · [Portable extract](archive.json) · [Reconstruction](archive.py)

These records predate The Same Agent. They ask three different questions. None supplies new observations or contributes to the verdict on 08A. The display uses percentage points for changes and percentages for rates.

## 10D · What changed when Luna could use both operations?

With four actions, Move can reach 24,553 of 40,320 orders. Combined can reach 38,710. GPT-6 Luna received two attempts per menu for each of 200 orders drawn from five groups. The sample deliberately differs from the population. Treating the 1,200 responses as independent orders would change the estimate and understate the dependence.

Let $d_i$ denote the difference between Combined and Move success rates for target $i$, measured in points after averaging the two attempts per menu. For group $h$, write $w_h$ for its share of all orders, $n_h$ for the number of sampled targets and $s_h^2$ for the sample variance of the target differences. The original method gives

$$
D=\sum_h w_h\bar d_h,\qquad
D\ \pm\ 1.96\sqrt{\sum_h w_h^2 s_h^2/n_h}.
$$

The weighted change was **+13.46 points** with a paired 95% interval from **+8.93 to +17.99**. All five forecasts held. For previously attainable targets, renormalizing the two applicable weights gives **−2.98 points** with an exploratory interval from **−8.67 to +2.71**. The point estimate cleared the third forecast, but preservation on that subgroup remains uncertain. The archive retains the original solver's population counts and checks the resulting reach against the published metrics.

## 12D · What changed when the same evidence appeared in a common order?

The worker must pick the one test covering the faults a first test missed. Both views contain the same fault and detection pairs. Each of the 384 menus has a unique correct answer. For each model the original paired observations compare mixed and aligned orders at three allowances, direct choice or up to 128 or 512 report tokens. The same report supplies both prefixes within a view. Identical final inputs can reuse a decision.

Let $A_b$ and $M_b$ be aligned and mixed accuracy at allowance $b$. The order effect is $D_b=A_b-M_b$ and mean accuracy is $S_b=(A_b+M_b)/2$. Each of the following estimates had to reach five points with a positive 95% lower endpoint. Brackets give pointwise paired intervals in points.

| Original test | Qwen | SmolLM2 |
| --- | --- | --- |
| Report effect, $S_{512}-S_0$ | +20.96 [+16.28, +25.65] | −1.82 [−6.25, +2.47] · miss |
| Margin above 25%, $S_{512}-25$ | +19.92 [+16.28, +23.57] | +1.82 [−1.17, +4.82] · miss |
| Alignment, $D_{512}$ | +15.89 [+9.38, +22.14] | +6.77 [+1.04, +12.24] |
| Interaction, $D_{512}-D_0$ | +14.32 [+5.73, +22.66] | +5.73 [−1.30, +12.50] · miss |

Each of 10,000 bootstrap draws preserves the complete menu across its measurements. Sampling with replacement stays within eight groups defined by fault count and correct letter. Each has 48 menus. The study used a fixed 32-bit generator and the interval endpoints at ranks 250 and 9,750. A gain from aligned order can coexist with weak overall performance. The original transfer test failed for SmolLM2.

## 13E.2 · Could the worker use two reliable shortcuts?

Qwen received 40 fixed jobs in each of 12 matched seed blocks per menu. A single answer had to work within three commands under normal execution, a lost reply and an interruption. Each disturbance run had to preserve the shared preview. Both primary menus use commands that resume without repeating completed swaps.

| Cases | Single swaps | Joined swaps |
| --- | ---: | ---: |
| 288 attainable on both | 17 | 12 |
| 144 newly attainable | 0 | 1 |
| 48 unattainable on both | 0 | 0 |

The signed change was $100(13-17)/480$ or **−0.83 points**. The paired 95% interval from **−2.29 to +0.63** fell entirely below the five-point forecast, while including zero. Both menus retained all 24 orders without a work limit and protected the preview. Labels, prompt length and the operation list all changed. This comparison cannot isolate any one of those changes.

The original resampling unit was a whole seed block. Draw 12 paired blocks with replacement 10,000 times, preserving the 40 jobs, then use ranks 250 and 9,750. The resulting interval covers variation over seeds on this panel. It gives no estimate of variation across other job populations.

## Provenance and limits

Run `python3 -B archive.py --check` in this directory. With the original studies present, the script checks source digests and independently reconstructs the selected results from recorded decisions.

- `cape/10d-realization-gap/` supplies `results.json` and the target assignments in `plan.json`. The checker replays the letter operations, recomputes sample counts and weighted estimates, and checks all five verdicts.
- `cape/12d-competence-window/` supplies `results.json` and `predictions.json`. The checker derives each correct letter from the fault sets, rescoring every decision and recomputing the displayed intervals and all eight verdicts.
- `cape/13e-architecture/worker/` supplies `results.json`, the sealed request queue and the recorded worker replies. The checker matches the primary menu labels, packet identities, seed blocks and all 960 primary replies. It enumerates one to three command keys for both menus. Each permitted route costs the swap count plus one dispatch per key, one readback and one extra dispatch for recovery in the worst case. Each valid submission requires three ordered histories covering normal execution, a lost reply and an interruption. The audit rebuilds all 2,304 histories, checking the intermediate states, protected preview, exact work, final target and verdict. Holds and invalid replies have no execution history. It then recomputes the primary interval and decision.

The [portable regression tests](test_archive.py) use small constructed records to test the same checks, including missing disturbances and commands relabelled without changing their operations.

The extract stores each original protocol manifest digest and result digest. It omits raw prompts and response text. The selected comparisons reuse the published task definitions, sampling rules and model identities. This audit cannot recreate stochastic generation or authenticate the worker independently. It does not rerun ancillary analyses or the checks of every original input token.

With a standalone copy of the repository, the script reports a portable integrity check against the pinned extract digest only. Regenerating the extract with `python3 -B archive.py --build` requires the original three records. Both modes run locally without model calls.
