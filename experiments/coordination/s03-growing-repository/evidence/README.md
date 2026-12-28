# S03 · The Growing Repository

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/s03-growing-repository` from the repository root. This uses the recorded inputs and checks the result offline.

[Explore the repository](index.html) · [Replay a delivery](index.html#replay) · [Required histories](index.html#atlas) · [Pre-run forecasts](FORECAST.md) · [Results](results.json) · [Python verifier](verify.py) · [Case Study 2](../README.md)

**Adding five independent writers multiplied possible arrival orders by 2,520. The display still had only two relevant input orders.** Redirect those same five writers to the display, keeping the number of modules and writers constant, and all 5,040 orders reach it. A correct display needs exactly 64 distinct sequences of visible updates.

This is a deterministic result about one acceptance rule. The experiment measures how many distinctions the system must preserve. It leaves open how much effort a coding agent needs to discover, implement or verify that rule.

## Start with order 721

The [replay](index.html#replay) opens on seven revisions arriving in the order **2, 1, 3, 4, 5, 6, 7**. Each writer delivers once. A display that starts empty must immediately show the highest revision received so far. After the first two arrivals it should still show 2.

| Rule | Display after each arrival | Last value | Complete history |
| --- | --- | --- | --- |
| Publish all | 2, **1**, 3, 4, 5, 6, 7 | Correct | Regresses at step 2 |
| Newest so far | 2, 2, 3, 4, 5, 6, 7 | Correct | Correct |
| Wait for final | **0, 0, 0, 0, 0, 0**, 7 | Correct | Withholds six required updates |

Select two writer numbers to exchange their positions, or select a cell to inspect a particular step. Change **Shared writers** to redirect revisions while preserving their arrival order. Switch to **Writers** and use **Move private arrivals** to see the difference between a full trace and a sequence of display publications.

## What grew?

The fixture assembles a repository from separate generated ES modules. It contains $N$ module positions, $W$ active writers and $k$ writers whose deliveries can change the display contract. The first $k$ propose revisions 1 through $k$. Each of the remaining $W-k$ writers writes its own immutable ID into its own private cache. The other $N-W$ modules are pure formatters with no delivery callback.

| Sweep | Held fixed | Full orders | Display input orders | Required visible histories |
| --- | --- | ---: | ---: | ---: |
| Grow $N$ from 8 to 256 | $W=3,\ k=2$ | 6 → 6 | 2 → 2 | 2 → 2 |
| Grow $W$ from 2 to 7 | $N=64,\ k=2$ | 2 → 5,040 | 2 → 2 | 2 → 2 |
| Grow $k$ from 1 to 7 | $N=64,\ W=7$ | 5,040 → 5,040 | 1 → 5,040 | 1 → 64 |

**Three different units.** A full order records every delivery, including private writes. A display input order keeps display proposals, including those later rejected. A visible history keeps only the revisions that actually publish. The original traces also retain unchanged displays after every arrival. A cache event may move a display update to a different global step without changing the sequence of published values.

The full $N$ sweep produced identical recordings at all six sizes for every policy. Every projected public input had exactly one publication sequence per rule across all placements of private deliveries. The verifier also checked every private write. This isolation follows from the absence of shared cache keys, clocks, dependencies or contention. Source navigation, compilation time and cache latency were outside the test.

## The controlled comparison

For the following table every row has the same 64 modules, seven active writers and 5,040 schedules. Each step redirects one cache writer toward the display. The highest eligible revision changes with the routing. The rule always requires the maximum seen so far.

| Shared writers | Display input orders | Required histories | Publish all, complete passes | Newest so far, complete passes | Wait for final, complete passes |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 5,040 | 5,040 | 5,040 |
| 2 | 2 | 2 | 2,520 | 5,040 | 2,520 |
| 3 | 6 | 4 | 840 | 5,040 | 1,680 |
| 4 | 24 | 8 | 210 | 5,040 | 1,260 |
| 5 | 120 | 16 | 42 | 5,040 | 1,008 |
| 6 | 720 | 32 | 7 | 5,040 | 840 |
| 7 | 5,040 | 64 | 1 | 5,040 | 720 |

At seven shared writers, checking only the final result accepts 720 of the direct runs, including **719 with an earlier regression**. Waiting for the final rank gets all 5,040 endings right, while hiding 4,320 incomplete histories. We gave that negative control advance knowledge of the final rank. The newest-so-far rule needs only the current display and incoming revision.

| Rule at $k=W=7$ | Distinct publication histories | Display writes | Obsolete writes | Required writes skipped |
| --- | ---: | ---: | ---: | ---: |
| Publish all | 5,040 | 35,280 | 22,212 | 0 |
| Newest so far | 64 | 13,068 | 0 | 0 |
| Wait for final | 1 | 5,040 | 0 | 8,028 |

The write differences are derived from the frozen totals and checked per event in the [regression suite](experiment.test.mjs). A distinct history can occur under many arrival orders. Rates here describe counts over a complete synthetic grid, with no distributional assumptions about real traffic.

## Why exactly 64?

Each relative order of $k$ display writers occurs in $W!/k!$ full schedules. Direct publication copies those $k!$ orders into $k!$ visible histories. Only increasing order is correct at every step.

A valid display publishes exactly the successive record highs. Revision $k$ must appear last in its publication history. The lower $k-1$ revisions may appear in any subset, in increasing order. This gives an upper bound of $2^{k-1}$.

For a matching lower bound, pick any subset, deliver those revisions in increasing order, then deliver $k$, then all other revisions. The display is obliged to publish the selected sequence followed by $k$. Two distinct subsets require distinct histories. The [history chart](index.html#atlas) lets you inspect every one of these possibilities.

$$
\text{Full orders}=W!,\qquad
\text{Display input orders}=k!,\qquad
\text{Required publication histories}=2^{k-1}.
$$

At seven, $2^6=64$. Of the 5,040 full-length sequences produced by direct publication, only the increasing sequence is valid. Filtering obsolete writes maps those 5,040 sequences onto all 64 required histories, including 63 shorter ones. Waiting for the final revision alone can produce only one of the 64.

**A distinction for CAPE.** The number of required histories grows exponentially here, yet the correct decision at each delivery compares two numbers. One current value summarizes the relevant past. Neither the number of schedules nor the number of permitted histories directly measures reasoning effort. This is a concrete reason to distinguish the variation an interface must preserve from the information an implementation must manage.

### A follow-up check on frequency

After the freeze we checked how many schedules lead to each valid history. For a set $S$ of lower revisions that appear as record highs, the multiplicity is

$$
M(S)=\frac{W!}{k!}\prod_{i\in\{1,\ldots,k-1\}\setminus S}(k-i).
$$

Insert revisions into an order from highest to lowest. A record must precede every larger revision already inserted, leaving one possible position. A non-record has $k-i$ other positions. Private arrivals supply the common factor. At seven shared writers, **720** orders publish only revision 7. Exactly **one** publishes all seven. The tests checked this additional identity for every subset at every $k$ in the sharing sweep.

## Relevance and controls

The [protocol](protocol.mjs) fixes relevance from routing before any outcome. Under direct publication we compare the empty prefix with the first delivery of each writer, then compare complete runs moving only that writer from first to last. Across 17 distinct repositories, 48 writer instances changed the first display and 36 did not. Forty-seven changed the complete direct publication order when moved. The single display writer at $k=1$ can change the value but has no rival to reorder against.

The [catalog](modules.json) stores paired source strings for 256 helper positions and seven display and cache variants each. All modules are compiled and loaded once per language. Each configuration selects its own $N$ modules. The display harness is fixed infrastructure outside $N$. This isolates dependency structure in synthetic repositories. An experiment on a physical checkout, irrelevant code searches or large-scale refactors would measure other costs.

Strict TypeScript 5.9.2 accepted the [typed fixture](fixture.ts) and rejected the [structural fault](bad-shape.ts) with TS2322. [JavaScript](fixture.mjs) was derived by stripping erasable annotations. All normalized programs matched before collection. Executing the JS sources and compiler outputs in distinct Node module instances yielded **zero differences across 108,546 paired executions**. This controls for runtime behavior. It does not test how an agent uses annotations or compiler feedback.

## Verification and reproduction

[Forecast](FORECAST.md) · [Machine predictions](predictions.json) · [Frozen manifest](freeze.sha256) · [Results](results.json) · [Verifier](verify.py)

The local [lock](lock.mjs) records the pre-run commitment at 2026-12-21 21:22:27 UTC. The digest was announced before either control ran. All 13 files remained unchanged. The timestamp is local.

| File | SHA-256 |
| --- | --- |
| Input manifest | `2e7654172adb8d228add74a2e061e8394fd7197e7f868ad836140b30c2b1e1b4` |
| Results | `7f6349c8c0bcd9763a97e592387569d7e0e4779cb8d67a45278809450f6c861d` |

The three sweeps share two anchors. Counting each once gives 17 configurations, 36,182 configuration/order pairs and 108,546 paired runs over the three rules. Both languages combined produced 217,092 recordings with **1,512,528 snapshots**. All ten forecasts matched exactly.

Each trace in `cells[].policies[].js` or `ts` corresponds by index to `orders[w]`. The first $W$ characters record a public write (digit), a private cache write (letter a through g for IDs 1 through 7), or a skipped proposal (dot). The last $W$ characters are the visible display values. For order 721 the newest-so-far recording is `2.345672234567`.

Python rebuilds the schedules independently, derives each display value from the corresponding input prefix, and evaluates aggregate predictions using counting formulas. It compares all evidence fields and the browser payload. Node replays the compiler and both executable twins byte for byte. The tests additionally rejected 11 altered records, including matching traces with a forged intermediate value and a correct endpoint.

Run the portable check from the study guide. The runner verifies and stages the inputs. Python then independently reconstructs the results. The collection flag `--write` refuses to overwrite existing evidence. [Open the page](index.html) directly from disk.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S03 --native` to compile and compare the paired executions.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S03 --browser`.

Both editions passed at seven viewport widths. The browser checks compare embedded evidence to the archive, scan all 217,092 traces, check 396 rendered replay rows, and inspect every column of the history chart in both languages.
