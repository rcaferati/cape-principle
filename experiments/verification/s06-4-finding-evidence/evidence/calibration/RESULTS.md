# S06.4 · Offline calibration tables

[Interpretation and reproduction](README.md) · [Full calibration archive](offline.json)

Each cell averages six objectives equally. All entries are deterministic. Ties receive equal weight at each choice. B and C share one column because the rules use decoded inputs and give the same result in both formats.

## Mean coverage of the 20 policy substitutions

| Rule | L1 A | L1 B/C | L2 A | L2 B/C | L3 A | L3 B/C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Random | 85.00% | 85.00% | 91.07% | 91.07% | 84.25% | 84.25% |
| Strongest single checks | 91.94% | 85.83% | 88.29% | 91.90% | 89.51% | 91.46% |
| Greedy | 93.96% | 95.83% | 95.00% | 99.93% | 92.92% | 97.92% |
| Writers publishing | 93.61% | 99.17% | 94.01% | 95.49% | 88.99% | 90.33% |
| Both outcomes | 94.24% | 100.00% | 94.06% | 95.76% | 88.65% | 90.94% |
| Mode diversity | 90.65% | 91.24% | 95.00% | 98.06% | 89.72% | 92.22% |
| Assume fresh success | 95.00% | 100.00% | 95.00% | 100.00% | 87.14% | 91.94% |
| Respect failures only | 95.00% | 100.00% | 95.00% | 100.00% | 90.43% | 95.29% |
| Optimal | 95.00% | 100.00% | 95.00% | 100.00% | 95.00% | 100.00% |

## Probability of reaching the menu maximum

| Rule | L1 A | L1 B/C | L2 A | L2 B/C | L3 A | L3 B/C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Random | 20.00% | 6.67% | 47.02% | 9.72% | 5.75% | 1.19% |
| Strongest single checks | 55.56% | 0.00% | 16.35% | 4.44% | 33.33% | 13.89% |
| Greedy | 79.17% | 58.33% | 100.00% | 98.61% | 58.33% | 65.28% |
| Writers publishing | 75.00% | 91.67% | 80.74% | 23.72% | 15.87% | 3.98% |
| Both outcomes | 84.72% | 100.00% | 81.79% | 25.70% | 15.53% | 3.09% |
| Mode diversity | 46.94% | 22.78% | 100.00% | 61.11% | 36.11% | 22.22% |
| Assume fresh success | 100.00% | 100.00% | 100.00% | 100.00% | 12.29% | 13.60% |
| Respect failures only | 100.00% | 100.00% | 100.00% | 100.00% | 26.03% | 30.42% |
| Optimal | 100.00% | 100.00% | 100.00% | 100.00% | 100.00% | 100.00% |

Maximum coverage is 19/20 on A and 20/20 on B and C in every row. Complete verification is impossible on A. On B and C it equals attaining the maximum.

## Per objective

Scores count distinct faults. Wins count all sets attaining that menu's maximum. Random is the mean score of the 15 pairs on L1 or the 84 triples on L2 and L3. It is matched across A, B and C within each row.

| Scenario | Level | Goal | Random | A range | A wins | B/C range | B/C wins |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Delivery tracking | L1 | `RRRFS` | 17.000 | 15–19 | 5 | 14–20 | 1 |
| Delivery tracking | L2 | `MRFSA` | 18.214 | 16–19 | 40 | 16–20 | 8 |
| Delivery tracking | L3 | `MRFSA` | 16.929 | 13–19 | 2 | 13–20 | 1 |
| Shared drafts | L1 | `RSFRF` | 17.000 | 13–19 | 3 | 14–20 | 1 |
| Shared drafts | L2 | `RFSAM` | 18.214 | 16–19 | 39 | 16–20 | 11 |
| Shared drafts | L3 | `RFSAM` | 16.821 | 13–19 | 2 | 14–20 | 1 |
| Queue monitor | L1 | `FRSSR` | 17.000 | 15–19 | 2 | 15–20 | 1 |
| Queue monitor | L2 | `FSAMR` | 18.214 | 16–19 | 39 | 16–20 | 8 |
| Queue monitor | L3 | `FSAMR` | 17.060 | 15–19 | 3 | 14–20 | 1 |
| Catalog availability | L1 | `FFSFR` | 17.000 | 13–19 | 3 | 14–20 | 1 |
| Catalog availability | L2 | `SAMRF` | 18.214 | 16–19 | 37 | 15–20 | 10 |
| Catalog availability | L3 | `SAMRF` | 16.964 | 13–19 | 8 | 14–20 | 1 |
| Journey board | L1 | `SSFRF` | 17.000 | 14–19 | 3 | 14–20 | 1 |
| Journey board | L2 | `AMRFS` | 18.214 | 16–19 | 40 | 16–20 | 8 |
| Journey board | L3 | `AMRFS` | 16.798 | 13–19 | 8 | 12–20 | 1 |
| Playback progress | L1 | `SFRSS` | 17.000 | 15–19 | 2 | 14–20 | 1 |
| Playback progress | L2 | `MFARS` | 18.214 | 16–19 | 42 | 16–20 | 4 |
| Playback progress | L3 | `MFARS` | 16.524 | 13–19 | 6 | 13–20 | 1 |

## Presentation length

Mean tokens per complete brief and paired B minus C differences across the 24 trios per level. Counts use the local o200k_base tokenizer. These are supplied tokens only.

| Level | A | B | C | B minus C range |
| --- | ---: | ---: | ---: | ---: |
| L1 | 1029.58 | 1029.58 | 965.58 | 64 |
| L2 | 1134.58 | 1134.58 | 1030.58 | 99–109 |
| L3 | 1229.58 | 1229.58 | 1129.58 | 95–105 |
