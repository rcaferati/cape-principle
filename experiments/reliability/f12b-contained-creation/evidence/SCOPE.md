# F12B · Contained creation · Evidence scope

The five tasks T1–T5 cover a board, a plot, nested rows, multiple screens and asynchronous text. Each entry supplies minimum submissions and o200k_base drawing-source tokens under quiet conditions, quiet plus an after-move failure, or quiet plus both before- and after-move failures. Absence means the task could not satisfy every required history. B is the original implementation. C uses the same script with earlier ownership tracking. D also allows direct placement.

At two submissions and 350 tokens with both timings, B guarantees zero designs, C and D all five. The 378 set comparisons check that C, and the union of C and D, preserve every design affordable under B. At 131 tokens and one submission in quiet conditions the counts are 1, 1 and 3. This cutoff was picked after the study. Ownership tracking can recover after attachment. The first attachment still happens. The reference simulator’s 24 interrupted histories remain unscored. The threshold data do not reproduce the underlying executions.

## Check the projection

Run `python3 -B verify.py` here. The [scorer](verify.py) uses the [projected data](data.json) offline. It checks the stated arithmetic on recorded inputs. Repeating the original collection requires the private source material.
