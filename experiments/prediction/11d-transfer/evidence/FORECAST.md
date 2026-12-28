# CAPE 11D · Frozen predictions

[Design](DESIGN.md) · [Per-decision predictions](predictions.json) · [Calibration choices](calibration.json)

Selected coefficients (setup, delay, potential overrun, position) are **5, 2, 0, 0** with work fixed at 4. Across 784 rules, 1 reached the minimum of 156 wrong calibration positions out of 1,728. The first minimum wins.

Carry forward a calibration gap of 18/6912 = **0.26 points**. The primary comparison uses only the four task and interface combinations marked both. Each row contains 144 choices. Guaranteed means delivery in all four weathers.

| Shift | Task | Interface | Allowance | A / B / C | Optimal % | Delivery % | Gap in points | Guaranteed % | Repeated views |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| interface | Trails | Tandem | +0 | 42 / 60 / 42 | 61.46 | 59.38 | 2.08 | 33.33 | 0 |
| interface | Trails | Tandem | +2 | 42 / 60 / 42 | 87.50 | 86.46 | 1.04 | 70.83 | 0 |
| interface | Trails | Tandem | +5 | 42 / 60 / 42 | 95.83 | 95.83 | 0.00 | 87.50 | 0 |
| interface | Trails | Shelter | +0 | 51 / 48 / 45 | 0.00 | 0.00 | 0.00 | 0.00 | 0 |
| interface | Trails | Shelter | +2 | 51 / 48 / 45 | 37.50 | 37.50 | 0.00 | 16.67 | 0 |
| interface | Trails | Shelter | +5 | 51 / 48 / 45 | 97.92 | 97.92 | 0.00 | 91.67 | 0 |
| interface | Cairns | Tandem | +0 | 42 / 42 / 60 | 47.92 | 45.83 | 2.08 | 25.00 | 0 |
| interface | Cairns | Tandem | +2 | 42 / 42 / 60 | 84.38 | 83.33 | 1.04 | 62.50 | 0 |
| interface | Cairns | Tandem | +5 | 42 / 42 / 60 | 98.96 | 96.88 | 2.08 | 87.50 | 0 |
| interface | Cairns | Shelter | +0 | 42 / 54 / 48 | 0.00 | 0.00 | 0.00 | 0.00 | 0 |
| interface | Cairns | Shelter | +2 | 42 / 54 / 48 | 34.38 | 32.81 | 1.56 | 12.50 | 0 |
| interface | Cairns | Shelter | +5 | 42 / 54 / 48 | 98.96 | 98.44 | 0.52 | 93.75 | 0 |
| task | Bearings | Ledger | +0 | 45 / 42 / 57 | 37.50 | 32.81 | 4.69 | 16.67 | 0 |
| task | Bearings | Ledger | +2 | 45 / 42 / 57 | 63.54 | 61.98 | 1.56 | 37.50 | 0 |
| task | Bearings | Ledger | +5 | 45 / 42 / 57 | 92.71 | 91.67 | 1.04 | 79.17 | 0 |
| task | Bearings | Batch | +0 | 54 / 36 / 54 | 62.50 | 62.50 | 0.00 | 41.67 | 0 |
| task | Bearings | Batch | +2 | 54 / 36 / 54 | 79.17 | 79.17 | 0.00 | 54.17 | 0 |
| task | Bearings | Batch | +5 | 54 / 36 / 54 | 95.83 | 95.83 | 0.00 | 83.33 | 0 |
| both | Bearings | Tandem | +0 | 42 / 45 / 57 | 35.42 | 32.29 | 3.13 | 16.67 | 0 |
| both | Bearings | Tandem | +2 | 42 / 45 / 57 | 70.83 | 70.83 | 0.00 | 50.00 | 0 |
| both | Bearings | Tandem | +5 | 42 / 45 / 57 | 93.75 | 91.67 | 2.08 | 75.00 | 0 |
| both | Bearings | Shelter | +0 | 51 / 45 / 48 | 0.00 | 0.00 | 0.00 | 0.00 | 0 |
| both | Bearings | Shelter | +2 | 51 / 45 / 48 | 37.50 | 36.46 | 1.04 | 16.67 | 0 |
| both | Bearings | Shelter | +5 | 51 / 45 / 48 | 100.00 | 98.96 | 1.04 | 95.83 | 0 |
| task | Beacons | Ledger | +0 | 33 / 63 / 48 | 37.50 | 31.77 | 5.73 | 16.67 | 0 |
| task | Beacons | Ledger | +2 | 33 / 63 / 48 | 75.00 | 71.35 | 3.65 | 41.67 | 0 |
| task | Beacons | Ledger | +5 | 33 / 63 / 48 | 96.88 | 94.27 | 2.60 | 85.42 | 0 |
| task | Beacons | Batch | +0 | 39 / 54 / 51 | 69.79 | 66.67 | 3.13 | 45.83 | 0 |
| task | Beacons | Batch | +2 | 39 / 54 / 51 | 90.63 | 90.63 | 0.00 | 79.17 | 0 |
| task | Beacons | Batch | +5 | 39 / 54 / 51 | 100.00 | 98.96 | 1.04 | 95.83 | 0 |
| both | Beacons | Tandem | +0 | 39 / 57 / 48 | 47.92 | 44.27 | 3.65 | 25.00 | 0 |
| both | Beacons | Tandem | +2 | 39 / 57 / 48 | 85.42 | 81.77 | 3.65 | 54.17 | 0 |
| both | Beacons | Tandem | +5 | 39 / 57 / 48 | 100.00 | 97.40 | 2.60 | 89.58 | 0 |
| both | Beacons | Shelter | +0 | 42 / 45 / 57 | 0.00 | 0.00 | 0.00 | 0.00 | 0 |
| both | Beacons | Shelter | +2 | 42 / 45 / 57 | 37.50 | 36.98 | 0.52 | 16.67 | 0 |
| both | Beacons | Shelter | +5 | 42 / 45 / 57 | 98.96 | 96.88 | 2.08 | 87.50 | 0 |

Each numerical row stores the site and order, zero-based predicted position and physical option, three success masks in ABC order (bit 0 is calm), optimum, delivery and gap in quarters, all-weather success and a calibration input overlap flag. No reserved choices have been observed at this point.
