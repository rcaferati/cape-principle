# Evidence and limits

E07B tested the [advance predictions](predictions.json) on fresh sessions. No E06 or E07A observations enter these scores. Of 72 changes, 44 were verified. Across 91 budget events, the primary comparison at 600 J missed. Running covered two objectives and Discover one at both four and five required successes.

P4, P5, P7 and P8 remain open under the frozen rule. A later diagnostic for P7 noted that only Gap passed in all six Discover rounds and both policies pay the same first-stage price. That observation rules out a Discover improvement there. It does not replace the original verdict.

The [released bounds](data.json) pair each verified change with a minimum and maximum threshold in whole joules. A null upper bound means unknown. Shared allowance pays for all work through a stage. Reset allowance is renewed at each stage, with setup charged to the first. These are retrospective cutoffs applied after the session. No response was collected under a live energy cutoff.

The original pricing used unrounded gross onboard readings. For each usable span it rounded energy upward to a whole joule. Shared floors use the largest qualifying prefix price so far and ceilings the least qualifying enclosing prefix price. Reset floors use the largest upward-rounded mean price per covered stage over usable spans so far. A reset ceiling must cover every stage through the current one using a qualifying enclosing span for each. Positive allowance starts at one joule.

The [checker](verify.py) sweeps zero and every distinct finite endpoint, preserving the difference between guaranteed and possible coverage. In the masks, bits from low to high represent Gap, Rise, Last three and Second distinct. Each objective requires between one and six successes across six rounds. Prices, eligibility and verified outcomes are inputs. This calculation cannot reconstruct meter traces, authenticate programs or establish a physical law.

From the repository root, run `python3 -B scripts/extended.py E07B`. Results are checked without changing the evidence.
