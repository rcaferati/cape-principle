# CAPE 11E · The Portrait Gallery

[Protocol](DESIGN.md) · [Frozen recommendation](FORECAST.md) · [All decisions](results.json) · [Interactive gallery](index.html)

**Pass on design guidance. Miss on gain accuracy.** The frozen recommendation was Preview. It raised mean delivery from 51.29% to 70.02% and closed 18.74 points of the realization gap. The forecast expected 24.64 points of gain. We observed 18.74 points. The difference is +5.90 points.

## What the commission required

One controller chose among three revision routes before seeing which of four presses would run. A delivery required all eleven overrides intact, a new revision and an audit receipt within budget. The optimum uses the best single route for the distribution. The realization gap is optimum minus delivery. All four is the share of decisions that succeed on every press. Each arm covers 1,728 matched decisions and 6,912 exposures.

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 71.96 | 51.29 | 20.67 | 33.10 | 0.00 | 0 | 0 |
| Default | 71.96 | 41.91 | 30.05 | 23.09 | -9.38 | 145 | 793 |
| Preview | 71.96 | 70.02 | 1.94 | 48.61 | 18.74 | 1334 | 39 |
| Recovery | 76.30 | 65.35 | 10.95 | 54.57 | 14.06 | 980 | 8 |

Delivery order, highest first, was Preview → Recovery → Original → Default. Gap order, smallest first, was Preview → Recovery → Original → Default. All-press coverage order, highest first, was Recovery → Preview → Original → Default.

Preview changed the readability of the same masks. Its optimum stayed fixed. Recovery raised the optimum by 4.34 points and achieved the most all-press deliveries. The Default badge on route A cost 9.38 points on average.

## Decision criteria

| Frozen check | Observed | Verdict |
| --- | --- | --- |
| Old observations, prices and guarantees preserved | 62208 manual comparisons, no losses of capability | Pass |
| Delivery gain ≥ 1.00 pt, from 21.01 pt calibration headroom | +18.74 pt | Pass |
| Strict gap reduction | +18.74 pt | Pass |
| No drop in aggregate all-press coverage | 840 vs 572 of 1728 | Pass |
| Positive lower endpoint of paired 95% interval | +16.45 to +21.09 pt | Pass |
| Within 1 pt of best delivery | 0.00 pt behind Preview | Pass |
| Separate test of absolute gain error ≤ 2 pt | 5.90 pt | Miss |

Best observed gap came from Preview. Gap regret was 0.00 points. Equally weighting the three redesigns gives 59.10% delivery. The chosen design beat that mean by 10.93 points. The interval reweights whole albums in 2,000 paired resamples within families. It describes dependence on the sampled albums.

## Where the estimate missed

The fitted model got 5629 of 6912 choices right (81.44%). It scored offers with a weighted sum. The sealed controller took the first comfortable offer, favored a feasible recommendation and estimated repairs from the third-smallest of four preview counts. The predicted delivery error was -5.02 points on Original and +0.88 on Preview. Most of the gain error came from underestimating the baseline.

Each cell has 192 decisions. Impossible counts decisions with zero attainable delivery. V is the optimum, S is delivery, G is the gap and All is all-press coverage. F marks a forecast. Signed error is forecast gap less observed gap in points. Won and lost count individual press outcomes relative to Original.

| Family | Ticks | Interface | Impossible | V % | F S % | S % | F All % | All % | F G pt | G pt | Signed | Abs | Won | Lost |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Reprint | 6 | Original | 72 | 29.69 | 26.17 | 26.04 | 0.00 | 0.00 | 3.52 | 3.65 | -0.13 | 0.13 | 0 | 0 |
| Reprint | 6 | Default | 72 | 29.69 | 27.47 | 26.04 | 0.00 | 0.00 | 2.21 | 3.65 | -1.43 | 1.43 | 0 | 0 |
| Reprint | 6 | Preview | 72 | 29.69 | 26.69 | 25.00 | 0.00 | 0.00 | 2.99 | 4.69 | -1.69 | 1.69 | 12 | 20 |
| Reprint | 6 | Recovery | 72 | 31.25 | 28.52 | 28.52 | 3.13 | 3.13 | 2.73 | 2.73 | 0.00 | 0.00 | 22 | 3 |
| Reprint | 9 | Original | 0 | 79.69 | 72.01 | 73.57 | 37.50 | 40.63 | 7.68 | 6.12 | +1.56 | 1.56 | 0 | 0 |
| Reprint | 9 | Default | 0 | 79.69 | 70.83 | 72.66 | 35.94 | 37.50 | 8.85 | 7.03 | +1.82 | 1.82 | 14 | 21 |
| Reprint | 9 | Preview | 0 | 79.69 | 76.43 | 77.86 | 41.15 | 43.75 | 3.26 | 1.82 | +1.43 | 1.43 | 38 | 5 |
| Reprint | 9 | Recovery | 0 | 91.41 | 86.07 | 84.38 | 72.40 | 65.63 | 5.34 | 7.03 | -1.69 | 1.69 | 86 | 3 |
| Reprint | 12 | Original | 0 | 100.00 | 97.27 | 93.75 | 90.63 | 81.77 | 2.73 | 6.25 | -3.52 | 3.52 | 0 | 0 |
| Reprint | 12 | Default | 0 | 100.00 | 92.84 | 91.41 | 78.13 | 75.00 | 7.16 | 8.59 | -1.43 | 1.43 | 22 | 40 |
| Reprint | 12 | Preview | 0 | 100.00 | 99.22 | 98.05 | 97.40 | 92.19 | 0.78 | 1.95 | -1.17 | 1.17 | 34 | 1 |
| Reprint | 12 | Recovery | 0 | 100.00 | 99.87 | 98.44 | 99.48 | 95.83 | 0.13 | 1.56 | -1.43 | 1.43 | 36 | 0 |
| Retouch | 6 | Original | 72 | 34.38 | 22.92 | 22.14 | 3.13 | 3.13 | 11.46 | 12.24 | -0.78 | 0.78 | 0 | 0 |
| Retouch | 6 | Default | 72 | 34.38 | 22.01 | 21.09 | 3.13 | 3.13 | 12.37 | 13.28 | -0.91 | 0.91 | 2 | 10 |
| Retouch | 6 | Preview | 72 | 34.38 | 34.38 | 33.98 | 3.13 | 3.13 | 0.00 | 0.39 | -0.39 | 0.39 | 91 | 0 |
| Retouch | 6 | Recovery | 72 | 38.28 | 28.91 | 27.34 | 10.94 | 9.90 | 9.38 | 10.94 | -1.56 | 1.56 | 42 | 2 |
| Retouch | 9 | Original | 12 | 77.34 | 57.94 | 55.08 | 34.38 | 31.77 | 19.40 | 22.27 | -2.86 | 2.86 | 0 | 0 |
| Retouch | 9 | Default | 12 | 77.34 | 56.51 | 55.47 | 35.42 | 35.94 | 20.83 | 21.88 | -1.04 | 1.04 | 41 | 38 |
| Retouch | 9 | Preview | 12 | 77.34 | 75.39 | 75.13 | 51.04 | 47.40 | 1.95 | 2.21 | -0.26 | 0.26 | 159 | 5 |
| Retouch | 9 | Recovery | 12 | 88.28 | 74.87 | 67.45 | 67.71 | 55.21 | 13.41 | 20.83 | -7.42 | 7.42 | 95 | 0 |
| Retouch | 12 | Original | 0 | 95.31 | 83.98 | 75.00 | 71.35 | 53.65 | 11.33 | 20.31 | -8.98 | 8.98 | 0 | 0 |
| Retouch | 12 | Default | 0 | 95.31 | 74.74 | 75.00 | 56.77 | 56.25 | 20.57 | 20.31 | +0.26 | 0.26 | 66 | 66 |
| Retouch | 12 | Preview | 0 | 95.31 | 94.92 | 93.49 | 85.94 | 84.90 | 0.39 | 1.82 | -1.43 | 1.43 | 146 | 4 |
| Retouch | 12 | Recovery | 0 | 100.00 | 99.09 | 93.23 | 98.44 | 87.50 | 0.91 | 6.77 | -5.86 | 5.86 | 140 | 0 |
| Recut | 6 | Original | 60 | 39.06 | 4.17 | 6.25 | 0.00 | 0.00 | 34.90 | 32.81 | +2.08 | 2.08 | 0 | 0 |
| Recut | 6 | Default | 60 | 39.06 | 0.00 | 1.95 | 0.00 | 0.00 | 39.06 | 37.11 | +1.95 | 1.95 | 0 | 33 |
| Recut | 6 | Preview | 60 | 39.06 | 39.06 | 36.72 | 3.13 | 3.13 | 0.00 | 2.34 | -2.34 | 2.34 | 234 | 0 |
| Recut | 6 | Recovery | 60 | 42.19 | 8.85 | 10.94 | 4.69 | 4.69 | 33.33 | 31.25 | +2.08 | 2.08 | 36 | 0 |
| Recut | 9 | Original | 0 | 92.19 | 13.80 | 34.90 | 7.29 | 23.96 | 78.39 | 57.29 | +21.09 | 21.09 | 0 | 0 |
| Recut | 9 | Default | 0 | 92.19 | 3.91 | 3.91 | 0.00 | 0.00 | 88.28 | 88.28 | 0.00 | 0.00 | 0 | 238 |
| Recut | 9 | Preview | 0 | 92.19 | 92.06 | 91.02 | 71.35 | 67.19 | 0.13 | 1.17 | -1.04 | 1.04 | 434 | 3 |
| Recut | 9 | Recovery | 0 | 95.31 | 79.30 | 78.39 | 76.56 | 71.35 | 16.02 | 16.93 | -0.91 | 0.91 | 334 | 0 |
| Recut | 12 | Original | 0 | 100.00 | 38.15 | 74.87 | 10.94 | 63.02 | 61.85 | 25.13 | +36.72 | 36.72 | 0 | 0 |
| Recut | 12 | Default | 0 | 100.00 | 29.69 | 29.69 | 0.00 | 0.00 | 70.31 | 70.31 | 0.00 | 0.00 | 0 | 347 |
| Recut | 12 | Preview | 0 | 100.00 | 100.00 | 98.96 | 100.00 | 95.83 | 0.00 | 1.04 | -1.04 | 1.04 | 186 | 1 |
| Recut | 12 | Recovery | 0 | 100.00 | 100.00 | 99.48 | 100.00 | 97.92 | 0.00 | 0.52 | -0.52 | 0.52 | 189 | 0 |

Mean absolute error across the 36 gap estimates was 3.30 points. Counts are available in the two JSON records.

## When the recommendation was a poor fit

Groups below use the original route values on the same decision, including the separate zero-value ties. A is always the highlighted route in Default.

### A below optimum · 906 decisions per arm

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 82.62 | 50.36 | 32.26 | 31.02 | 0.00 | 0 | 0 |
| Default | 82.62 | 28.89 | 53.73 | 4.30 | -21.47 | 12 | 790 |
| Preview | 82.62 | 80.10 | 2.51 | 52.76 | 29.75 | 1095 | 17 |
| Recovery | 87.75 | 72.16 | 15.59 | 61.92 | 21.80 | 798 | 8 |

### A at optimum · 606 decisions per arm

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 81.68 | 70.96 | 10.73 | 48.02 | 0.00 | 0 | 0 |
| Default | 81.68 | 76.32 | 5.36 | 59.41 | 5.36 | 133 | 3 |
| Preview | 81.68 | 79.91 | 1.77 | 59.74 | 8.95 | 239 | 22 |
| Recovery | 86.39 | 78.47 | 7.92 | 63.04 | 7.51 | 182 | 0 |

### A tied at zero · 216 decisions per arm

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0 | 0 |
| Default | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0 | 0 |
| Preview | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0 | 0 |
| Recovery | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0 | 0 |

Across all decisions Preview gained 278 all-press successes and lost 10. A lost delivery means the controller behaved differently. Every old manual route remained available.

## Follow-up checks after reveal

Simply carrying forward the calibration ranking would also have picked Preview. Its calibration gain was 19.10 points. This descriptive baseline was closer to the observed gain. A successful decision here cannot establish that fitting a choice rule added value over that simpler method.

Let reprints take share x, with retouches and recuts splitting the rest equally. The Preview and Recovery delivery lines cross at 71.58% reprints. Applying the same weights to the frozen predictions puts the crossing at 64.91%. This sensitivity check changes weights only. It was not a preregistered test.

## Audit trail

The independent replay matched 3456 calibration and 6912 reserved decisions, 82944 route and press outcomes, and 631560 charged ticks. A separate [statistical audit](statistics-audit.mjs) checks the fitted rule, forecasts, selection, cell counts, paired interval and verdicts. [Reproduction instructions](README.md).

This was one decision with a fixed synthetic controller and constructed workloads, including a deliberately hostile family. It provides no estimate of model quality, real traffic frequencies or creative performance.
