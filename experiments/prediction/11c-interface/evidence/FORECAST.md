# CAPE 11C · Frozen forecast

All entries are analytical predictions. Two-call bookbinding is a known A4 result. The one-call and included book forecasts were written earlier. Clocks are new. [Protocol](FREEZE.md) · [Every job and paired identity](predictions.json)

Weighted totals use 1,620 units. Plain and extended successes are raw counts out of 324 each. Guarantees use 270 units. W retains the cached address and optimizes the route. V also optimizes preparation.

| Family | Price | Sprint | Sprint % | W | V | Gap | Gap in points | Plain | Extended | Safe S | Safe W | Safe V |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| book | 2 | 432 | 26.67 | 1224 | 1620 | 1188 | 73.33 | 54 | 216 | 18 | 90 | 270 |
| book | 1 | 792 | 48.89 | 1224 | 1620 | 828 | 51.11 | 144 | 216 | 18 | 90 | 270 |
| book | 0 | 1080 | 66.67 | 1368 | 1620 | 540 | 33.33 | 216 | 216 | 90 | 162 | 270 |
| clock | 2 | 522 | 32.22 | 918 | 1566 | 1044 | 64.44 | 81 | 198 | 18 | 90 | 252 |
| clock | 1 | 522 | 32.22 | 918 | 1566 | 1044 | 64.44 | 81 | 198 | 18 | 90 | 252 |
| clock | 0 | 990 | 61.11 | 1206 | 1566 | 576 | 35.56 | 198 | 198 | 90 | 162 | 252 |

## Paired outcomes in weighted units

| Family | Price | Neither | Lost | Rescued | Both | Delivery change in points | Gap change in points |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| book | 2 → 1 | 828 | 0 | 360 | 432 | 22.22 | -22.22 |
| book | 2 → 0 | 540 | 0 | 648 | 432 | 40.00 | -40.00 |
| book | 1 → 0 | 540 | 0 | 288 | 792 | 17.78 | -17.78 |
| clock | 2 → 1 | 1098 | 0 | 0 | 522 | 0.00 | 0.00 |
| clock | 2 → 0 | 630 | 0 | 468 | 522 | 28.89 | -28.89 |
| clock | 1 → 0 | 630 | 0 | 468 | 522 | 28.89 | -28.89 |

## Accounting in weighted units

| Family | Price | Charged calls | Rejections | delivered | wrong format | repair | flatten | reseal | convert | submit | retry |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| book | 2 | 10422 | 648 | 432 | 0 | 0 | 0 | 0 | 0 | 648 | 540 |
| book | 1 | 10134 | 792 | 792 | 0 | 0 | 0 | 0 | 0 | 432 | 396 |
| book | 0 | 9990 | 1080 | 1080 | 0 | 0 | 0 | 0 | 0 | 0 | 540 |
| clock | 2 | 10836 | 684 | 522 | 0 | 0 | 108 | 0 | 0 | 486 | 504 |
| clock | 1 | 9972 | 684 | 522 | 0 | 0 | 0 | 0 | 108 | 486 | 504 |
| clock | 0 | 10476 | 900 | 990 | 0 | 0 | 0 | 0 | 0 | 270 | 360 |
