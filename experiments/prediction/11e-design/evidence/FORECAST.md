# CAPE 11E · Before opening the reserved albums

[Design](DESIGN.md) · [Calibration positions](calibration.json) · [All forecasts](predictions.json)

Choose **Preview** for the entire collection. Predicted delivery gain **24.64 points**. Predicted gap reduction **24.64 points**.

## Calibration

Original gap 21.01 points. Minimum material delivery gain 1.00 points. The signed comparison uses unrounded counts.

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 73.96 | 52.95 | 21.01 | 36.11 | 0.00 | 0 | 0 |
| Default | 73.96 | 43.92 | 30.03 | 25.69 | -9.03 | 90 | 402 |
| Preview | 73.96 | 72.05 | 1.91 | 51.39 | 19.10 | 681 | 21 |
| Recovery | 77.26 | 64.47 | 12.79 | 54.63 | 11.52 | 410 | 12 |

Fit over 6000 rules. 1 tied for first with 610 errors in 3456 choices. The first minimum wins.

`{"repair":3,"late":16,"credit":12,"primacy":2,"proof":4,"cap":true}`

## Reserved forecasts

| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 71.96 | 46.27 | 25.69 | 28.36 | 0.00 | 0 | 0 |
| Default | 71.96 | 42.00 | 29.96 | 23.26 | -4.27 | 44 | 339 |
| Preview | 71.96 | 70.91 | 1.06 | 50.35 | 24.64 | 1728 | 25 |
| Recovery | 76.30 | 67.27 | 9.03 | 59.26 | 21.01 | 1462 | 10 |

Won and lost count paired deliveries against Original. All four counts decisions that deliver under every press outcome. The design choice stays fixed across every slice below.

| Family | Ticks | Interface | Optimum % | Delivery % | Gap (pt) | All four % |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Reprint | 6 | Original | 29.69 | 26.17 | 3.52 | 0.00 |
| Reprint | 6 | Default | 29.69 | 27.47 | 2.21 | 0.00 |
| Reprint | 6 | Preview | 29.69 | 26.69 | 2.99 | 0.00 |
| Reprint | 6 | Recovery | 31.25 | 28.52 | 2.73 | 3.13 |
| Reprint | 9 | Original | 79.69 | 72.01 | 7.68 | 37.50 |
| Reprint | 9 | Default | 79.69 | 70.83 | 8.85 | 35.94 |
| Reprint | 9 | Preview | 79.69 | 76.43 | 3.26 | 41.15 |
| Reprint | 9 | Recovery | 91.41 | 86.07 | 5.34 | 72.40 |
| Reprint | 12 | Original | 100.00 | 97.27 | 2.73 | 90.63 |
| Reprint | 12 | Default | 100.00 | 92.84 | 7.16 | 78.13 |
| Reprint | 12 | Preview | 100.00 | 99.22 | 0.78 | 97.40 |
| Reprint | 12 | Recovery | 100.00 | 99.87 | 0.13 | 99.48 |
| Retouch | 6 | Original | 34.38 | 22.92 | 11.46 | 3.13 |
| Retouch | 6 | Default | 34.38 | 22.01 | 12.37 | 3.13 |
| Retouch | 6 | Preview | 34.38 | 34.38 | 0.00 | 3.13 |
| Retouch | 6 | Recovery | 38.28 | 28.91 | 9.38 | 10.94 |
| Retouch | 9 | Original | 77.34 | 57.94 | 19.40 | 34.38 |
| Retouch | 9 | Default | 77.34 | 56.51 | 20.83 | 35.42 |
| Retouch | 9 | Preview | 77.34 | 75.39 | 1.95 | 51.04 |
| Retouch | 9 | Recovery | 88.28 | 74.87 | 13.41 | 67.71 |
| Retouch | 12 | Original | 95.31 | 83.98 | 11.33 | 71.35 |
| Retouch | 12 | Default | 95.31 | 74.74 | 20.57 | 56.77 |
| Retouch | 12 | Preview | 95.31 | 94.92 | 0.39 | 85.94 |
| Retouch | 12 | Recovery | 100.00 | 99.09 | 0.91 | 98.44 |
| Recut | 6 | Original | 39.06 | 4.17 | 34.90 | 0.00 |
| Recut | 6 | Default | 39.06 | 0.00 | 39.06 | 0.00 |
| Recut | 6 | Preview | 39.06 | 39.06 | 0.00 | 3.13 |
| Recut | 6 | Recovery | 42.19 | 8.85 | 33.33 | 4.69 |
| Recut | 9 | Original | 92.19 | 13.80 | 78.39 | 7.29 |
| Recut | 9 | Default | 92.19 | 3.91 | 88.28 | 0.00 |
| Recut | 9 | Preview | 92.19 | 92.06 | 0.13 | 71.35 |
| Recut | 9 | Recovery | 95.31 | 79.30 | 16.02 | 76.56 |
| Recut | 12 | Original | 100.00 | 38.15 | 61.85 | 10.94 |
| Recut | 12 | Default | 100.00 | 29.69 | 70.31 | 0.00 |
| Recut | 12 | Preview | 100.00 | 100.00 | 0.00 | 100.00 |
| Recut | 12 | Recovery | 100.00 | 100.00 | 0.00 | 100.00 |
