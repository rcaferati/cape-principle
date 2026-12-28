# CAPE 11D · Observed results

[Design](DESIGN.md) · [Forecast](FORECAST.md) · [Full numerical record](results.json) · [Interactive replay](index.html)

**Primary criterion missed.** Carry-forward MAE minus model MAE was -1.13 points. The central 95% site resampling interval was [-2.00, -0.35]. Transfer required at least +1.00 point and a positive lower endpoint.

Each panel contains 1,728 decisions in 12 conditions. Delivery and gap use four equally weighted weather outcomes per decision. All-weather coverage requires a receipt in every weather. The carry-forward gap was 0.26 points.

| Panel | Choice % | First % | Optimal % | Forecast % | Delivery % | Forecast gap | Gap | Forecast safe % | Safe % | Best safe % | Model MAE | Carry MAE | Advantage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Both unseen | 91.67 | 35.07 | 58.94 | 57.29 | 58.77 | 1.65 | 0.17 | 43.92 | 46.88 | 46.88 | 1.48 | 0.35 | -1.13 |
| New tasks | 92.01 | 35.07 | 75.09 | 73.13 | 74.86 | 1.95 | 0.23 | 56.42 | 58.33 | 58.33 | 1.84 | 0.36 | -1.48 |
| New interfaces | 93.98 | 35.42 | 62.07 | 61.20 | 61.89 | 0.87 | 0.17 | 48.44 | 49.65 | 50.00 | 0.69 | 0.35 | -0.35 |

## Individual errors before averaging

A choice miss changes the option. A value miss changes its chance of verified delivery. The individual MAEs take the absolute gap error on every single decision before averaging. The main comparison above takes it on each condition mean.

| Panel | Choice misses | Value misses | Too pessimistic | Too optimistic | Model MAE | Carry MAE |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Both unseen | 144 | 102 | 102 | 0 | 1.48 | 0.43 |
| New tasks | 138 | 118 | 114 | 4 | 1.84 | 0.49 |
| New interfaces | 104 | 42 | 42 | 0 | 0.69 | 0.43 |

## All reserved conditions

Each row contains 144 decisions. A/B/C counts are physical options. Delivery error has the opposite sign to gap error because the optimum is common. All errors are percentage points. Rounding occurs only for display.

### Both unseen

| Task / interface | Extra | Pred. A/B/C | Obs. A/B/C | Correct | First correct | V % | Pred. S % | S % | Pred. safe % | Safe % | Pred. gap | Gap | Signed error | Abs. error | Carry signed | Carry abs. |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bearings / Tandem | +0 | 42/45/57 | 54/39/51 | 126 | 50 | 35.42 | 32.29 | 35.42 | 16.67 | 16.67 | 3.13 | 0.00 | +3.13 | 3.13 | +0.26 | 0.26 |
| Bearings / Tandem | +2 | 42/45/57 | 42/45/57 | 144 | 50 | 70.83 | 70.83 | 70.83 | 50.00 | 50.00 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Bearings / Tandem | +5 | 42/45/57 | 42/39/63 | 138 | 50 | 93.75 | 91.67 | 92.71 | 75.00 | 79.17 | 2.08 | 1.04 | +1.04 | 1.04 | -0.78 | 0.78 |
| Bearings / Shelter | +0 | 51/45/48 | 57/51/36 | 132 | 56 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Bearings / Shelter | +2 | 51/45/48 | 57/51/36 | 132 | 56 | 37.50 | 36.46 | 37.50 | 16.67 | 16.67 | 1.04 | 0.00 | +1.04 | 1.04 | +0.26 | 0.26 |
| Bearings / Shelter | +5 | 51/45/48 | 45/54/45 | 135 | 54 | 100.00 | 98.96 | 100.00 | 95.83 | 100.00 | 1.04 | 0.00 | +1.04 | 1.04 | +0.26 | 0.26 |
| Beacons / Tandem | +0 | 39/57/48 | 30/54/60 | 123 | 48 | 47.92 | 44.27 | 47.92 | 25.00 | 25.00 | 3.65 | 0.00 | +3.65 | 3.65 | +0.26 | 0.26 |
| Beacons / Tandem | +2 | 39/57/48 | 51/51/42 | 126 | 50 | 85.42 | 81.77 | 84.38 | 54.17 | 62.50 | 3.65 | 1.04 | +2.60 | 2.60 | -0.78 | 0.78 |
| Beacons / Tandem | +5 | 39/57/48 | 36/60/48 | 129 | 48 | 100.00 | 97.40 | 100.00 | 89.58 | 100.00 | 2.60 | 0.00 | +2.60 | 2.60 | +0.26 | 0.26 |
| Beacons / Shelter | +0 | 42/45/57 | 42/42/60 | 135 | 48 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Beacons / Shelter | +2 | 42/45/57 | 42/48/54 | 141 | 48 | 37.50 | 36.98 | 37.50 | 16.67 | 16.67 | 0.52 | 0.00 | +0.52 | 0.52 | +0.26 | 0.26 |
| Beacons / Shelter | +5 | 42/45/57 | 42/60/42 | 123 | 48 | 98.96 | 96.88 | 98.96 | 87.50 | 95.83 | 2.08 | 0.00 | +2.08 | 2.08 | +0.26 | 0.26 |

### New tasks

| Task / interface | Extra | Pred. A/B/C | Obs. A/B/C | Correct | First correct | V % | Pred. S % | S % | Pred. safe % | Safe % | Pred. gap | Gap | Signed error | Abs. error | Carry signed | Carry abs. |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bearings / Ledger | +0 | 45/42/57 | 60/39/45 | 117 | 50 | 37.50 | 32.81 | 37.50 | 16.67 | 16.67 | 4.69 | 0.00 | +4.69 | 4.69 | +0.26 | 0.26 |
| Bearings / Ledger | +2 | 45/42/57 | 42/39/63 | 138 | 50 | 63.54 | 61.98 | 63.54 | 37.50 | 37.50 | 1.56 | 0.00 | +1.56 | 1.56 | +0.26 | 0.26 |
| Bearings / Ledger | +5 | 45/42/57 | 48/39/57 | 138 | 50 | 92.71 | 91.67 | 91.67 | 79.17 | 79.17 | 1.04 | 1.04 | 0.00 | 0.00 | -0.78 | 0.78 |
| Bearings / Batch | +0 | 54/36/54 | 50/38/56 | 140 | 52 | 62.50 | 62.50 | 61.81 | 41.67 | 41.67 | 0.00 | 0.69 | -0.69 | 0.69 | -0.43 | 0.43 |
| Bearings / Batch | +2 | 54/36/54 | 50/38/56 | 140 | 52 | 79.17 | 79.17 | 79.17 | 54.17 | 54.17 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Bearings / Batch | +5 | 54/36/54 | 50/38/56 | 140 | 52 | 95.83 | 95.83 | 95.83 | 83.33 | 83.33 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Beacons / Ledger | +0 | 33/63/48 | 42/48/54 | 111 | 48 | 37.50 | 31.77 | 37.50 | 16.67 | 16.67 | 5.73 | 0.00 | +5.73 | 5.73 | +0.26 | 0.26 |
| Beacons / Ledger | +2 | 33/63/48 | 48/54/42 | 129 | 48 | 75.00 | 71.35 | 75.00 | 41.67 | 50.00 | 3.65 | 0.00 | +3.65 | 3.65 | +0.26 | 0.26 |
| Beacons / Ledger | +5 | 33/63/48 | 30/72/42 | 135 | 48 | 96.88 | 94.27 | 95.83 | 85.42 | 91.67 | 2.60 | 1.04 | +1.56 | 1.56 | -0.78 | 0.78 |
| Beacons / Batch | +0 | 39/54/51 | 57/42/45 | 126 | 52 | 69.79 | 66.67 | 69.79 | 45.83 | 50.00 | 3.13 | 0.00 | +3.13 | 3.13 | +0.26 | 0.26 |
| Beacons / Batch | +2 | 39/54/51 | 39/54/51 | 144 | 52 | 90.63 | 90.63 | 90.63 | 79.17 | 79.17 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Beacons / Batch | +5 | 39/54/51 | 51/42/51 | 132 | 52 | 100.00 | 98.96 | 100.00 | 95.83 | 100.00 | 1.04 | 0.00 | +1.04 | 1.04 | +0.26 | 0.26 |

### New interfaces

| Task / interface | Extra | Pred. A/B/C | Obs. A/B/C | Correct | First correct | V % | Pred. S % | S % | Pred. safe % | Safe % | Pred. gap | Gap | Signed error | Abs. error | Carry signed | Carry abs. |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Trails / Tandem | +0 | 42/60/42 | 51/51/42 | 135 | 50 | 61.46 | 59.38 | 61.46 | 33.33 | 37.50 | 2.08 | 0.00 | +2.08 | 2.08 | +0.26 | 0.26 |
| Trails / Tandem | +2 | 42/60/42 | 39/63/42 | 135 | 50 | 87.50 | 86.46 | 87.50 | 70.83 | 75.00 | 1.04 | 0.00 | +1.04 | 1.04 | +0.26 | 0.26 |
| Trails / Tandem | +5 | 42/60/42 | 45/57/42 | 141 | 50 | 95.83 | 95.83 | 95.83 | 87.50 | 87.50 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Trails / Shelter | +0 | 51/48/45 | 47/47/50 | 139 | 54 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Trails / Shelter | +2 | 51/48/45 | 48/48/48 | 141 | 52 | 37.50 | 37.50 | 37.50 | 16.67 | 16.67 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Trails / Shelter | +5 | 51/48/45 | 48/48/48 | 141 | 52 | 97.92 | 97.92 | 97.92 | 91.67 | 91.67 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Cairns / Tandem | +0 | 42/42/60 | 48/39/57 | 126 | 52 | 47.92 | 45.83 | 47.92 | 25.00 | 25.00 | 2.08 | 0.00 | +2.08 | 2.08 | +0.26 | 0.26 |
| Cairns / Tandem | +2 | 42/42/60 | 42/39/63 | 138 | 52 | 84.38 | 83.33 | 83.33 | 62.50 | 62.50 | 1.04 | 1.04 | 0.00 | 0.00 | -0.78 | 0.78 |
| Cairns / Tandem | +5 | 42/42/60 | 48/45/51 | 126 | 52 | 98.96 | 96.88 | 97.92 | 87.50 | 91.67 | 2.08 | 1.04 | +1.04 | 1.04 | -0.78 | 0.78 |
| Cairns / Shelter | +0 | 42/54/48 | 51/39/54 | 129 | 50 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | +0.26 | 0.26 |
| Cairns / Shelter | +2 | 42/54/48 | 48/42/54 | 132 | 48 | 34.38 | 32.81 | 34.38 | 12.50 | 12.50 | 1.56 | 0.00 | +1.56 | 1.56 | +0.26 | 0.26 |
| Cairns / Shelter | +5 | 42/54/48 | 42/57/45 | 141 | 50 | 98.96 | 98.44 | 98.96 | 93.75 | 95.83 | 0.52 | 0.00 | +0.52 | 0.52 | +0.26 | 0.26 |

## Independent checks

The replay verified 6912 choices, 82944 counterfactual executions and 877920 paid ticks, including calibration. The second implementation matched the entire fit, reserved forecast, panel errors and all 2,000 resamples. No reserved view duplicated a training view.
