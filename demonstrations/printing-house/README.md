# The Printing House

[All demonstrations](../README.md) · [Contribute](../../CONTRIBUTING.md#build-a-demonstration) · Conclusions [04](../../research/conclusions/04-expressive-and-operational-complexity.md)

From the repository root, verify this demonstration with `node scripts/contribution.mjs test demonstrations/printing-house`. The command prepares the original evidence paths in a temporary directory.

*The CAPE Principle · Demonstration 06 · A correction to the atlas*

**[01 · The Proof Table](index.html)** · **[02 · The Cabinet of Plates](cabinet.html)** · **[03 · The Cost of a Correction](cost.html)**

[Protocol](PLAN.md) · [Frozen predictions](predictions.json) · [Recorded results](results.json) · [Receipt](receipt.json) · [Independent verification](verify.py)

> Change the year to 1897. Leave every plate exactly as approved.

Six engravings are ready to print. Five have the same border. The butterfly on Plate IV has a border of its own. The only error is on the title page.

**How much of the atlas must the editor send back to change a single digit?**

One press required seven values to correct the year. Another could produce **4,096 times as many editions** and required just **one value** for the same correction. Two more presses let us separate the design decisions behind those numbers.

## Try the three views

Open the pages locally in a browser. They work offline. Keep them together for navigation.

1. **[The Proof Table](index.html)** lets you make the correction. Before printing, predict which fields the press needs. Look for the butterfly after the proof comes back.
2. **[The Cabinet of Plates](cabinet.html)** lets you set a year and design your own borders. Choose **Try the 1896 rosette study** to reproduce the frozen example. On D only one value changes. A and B reject that border. **Return to draft** restores your design.
3. **[The Cost of a Correction](cost.html)** lets you vary how much of the atlas needs to change. Choose reference edits, your Cabinet draft or the 1896 study. Try charging for a full check, then give a replacement press the ability to copy an approved revision.

The pages carry the draft and comparison in the local URL. The Cabinet remembers borders on temporarily hidden plates. Each point on the draft plot uses the requested year and the first $n$ borders, including the approved defaults for untouched plates. The reference plot limits each point to the fields that fit while keeping the requested edit size for larger atlases. Selecting a point changes which submission you inspect. The proof link names the compatible press and opens the edition in the ledger. **Start over** resets the local comparison and draft.

## Four presses, two independent decisions

The printer chooses the range of borders available on each plate and the way an editor submits a revision. **Replacement** requires every editable value in a fixed order. A **patch** names the fields to change. The press retains all other values from the approved revision.

The editor can see the same starting atlas on every press. Each submission carries a revision guard. The press either applies the whole submission to the approved revision or rejects it without changing the atlas. A separate judge compares the resulting year, borders, illustrations, captions and plate order with the brief.

| Press | Borders per plate | Six-plate editions at one year | Values for the date correction | Can add border 7? |
| --- | ---: | ---: | ---: | :---: |
| A · Restricted replacement | 2 | 64 | 7 | No |
| B · Restricted editing | 2 | 64 | 1 | No |
| C · Complete replacement | 8 | 262,144 | 7 | Yes |
| D · Selective editing | 8 | 262,144 | 1 | Yes |

**Compare B with D.** Both accept the same one-field correction. Only D can fulfill a later request for border 7. **Compare C with D.** They support every one of the same editions. D lets the editor leave all six existing borders out of the correction.

### A correct date can hide a damaged plate

In two [controls](results.json), the editor supplied the correct year and cleared Plate IV's special border. Both replacement and patch accepted the instructions. Both failed the brief. A patch protects a field the editor leaves out. It still executes an explicit mistake.

The six rejected controls left the approved atlas untouched. They tested a missing replacement value, a stale revision, an unsupported border, a duplicate assignment, an unknown field and a stale copy source. An exact copy and an authorized full redesign both passed.

## How many editions can the editor request?

Let $n$ be the number of labelled plates and $q$ the number of distinct borders for each plate. At a fixed year the first plate allows $q$ choices. Each of them can accompany any of $q$ choices for the second, and so on. Plate order matters. Exchanging the butterfly's border with the fern's creates a different edition.

$$
E(q,n)=q^n,\qquad \log_2 E=n\log_2 q.
$$

The count includes the approved edition. Allowing either 1896 or 1897 doubles it. Illustrations and captions stay fixed. The count assumes each border is distinguishable and can be chosen independently on every plate.

Increasing the palette from two to eight borders multiplies the range by $4^n$. Both palettes can reproduce the original. To separate **preserving an exception** from **creating one**, a second brief asks for border 7 on Plate IV, or on the last plate in a smaller atlas. The restricted palette contains only borders 0 and 1. No amount of additional typing can give it border 7.

## How many values must the editor supply?

The atlas has $m=n+1$ editable fields including the year. Let $k$ count the fields whose target values differ from the approved revision. For a representable target, the minimum numbers of supplied values are

$$
W_R=m,\qquad W_P=k.
$$

**Replacement.** A missing position makes the submission incomplete. Listing all $m$ target values suffices. Exactly $m-k$ of those values repeat decisions that have already been approved.

**Patch.** An omitted field keeps its old value. Omitting any of the $k$ differences would therefore produce the wrong atlas. Naming just those differences suffices. The press can retain $m-k$ fields without the editor resupplying them.

For the date alone, $k=1$ for every atlas. For a complete redesign, $k=m$ and both contracts require the same number of values. If the target is already approved, the patch can be empty. These minima concern one submitted revision. An editor allowed to skip submission altogether could simply leave an unchanged atlas alone.

The experiment covered one through twelve plates. Each atlas had one target for every edit size from 1 through $n+1$, yielding **90 targets**. All passed on both palettes with each route, including the optional copy operation. The twelve full redesigns tied on supplied values.

### How much travels over the wire?

The [record format](RECORD.md) uses compact UTF-8 JSON. In the date correction the year occupies index 0. The first number after the route letter guards revision 1. An optional copy operation, X, also names revision 1 as its source.

| Route | Six-plate date correction | Bytes |
| --- | --- | ---: |
| R · Replace | `["R",1,1897,0,0,0,1,0,0]` | 24 |
| P · Patch | `["P",1,[0,1897]]` | 16 |
| X · Copy and override | `["X",1,1,[0,1897]]` | 18 |

In the correction sweep the editor changes the year and flips the first $k-1$ borders. All border identifiers fit in one digit. Each replacement border adds a comma and one digit. Each extra patch pair such as `,[1,0]` costs six bytes, with one more byte for each index from 10 onward. For $1\le n\le12$ and $1\le k\le n+1$ this gives

$$
L_R=12+2n,\qquad L_P=16+6(k-1)+\max(0,k-10),\qquad L_X=L_P+2.
$$

**Fewer values can take more bytes.** For six plates, changing the year and the first two borders took three values and 28 bytes by patch. Replacement took seven values and 24 bytes. It never sends a field index. This comparison comes from inspecting the recorded sweep after collection. A different encoding could change it.

## What work moves into the press?

Suppose a replacement press can optionally copy the entire approved revision and then apply named overrides. X asks the editor for $k$ values and one source reference. It copies all $m$ fields before writing the $k$ overrides. A patch writes $k$ fields in place. Replacement writes $m$. These are logical operations on the press. The simulator keeps immutable snapshots for replay and excludes its own memory allocations from the count.

The price experiment charges one unit per supplied value, reference and validation. Let $v=k$ when checking only the supplied changes on P and X, or $v=m$ for a full check. Checking only supplied changes assumes that unchanged fields were approved and have no dependencies invalidated by this edit. Replacement always checks all $m$ values.

Add a setup fee $f$ to each patch and a price $c$ per copied field to X. Each validation reads one resulting field. X also reads the $m$ source fields. Other work, including ordinary writes, has no extra price in this model.

$$
C_R=2m,\qquad C_P=k+v+f,\qquad C_X=k+1+v+cm.
$$

Without X the patch ties replacement at $f_*=2m-k-v$. With X available the editor can use the cheaper of R and X, so

$$
f_*=\min(2m-k-v,\ 1+cm).
$$

Below that fee the patch is cheaper. Above it the replacement press has a cheaper route. This makes it possible to ask whether a change in the interface reduced total priced work or moved part of it into a service.

For the six-plate date correction with full validation, R costs 14 units and P costs $8+f$. The two tie at a fee of **6**. At a fee of 8, replacement wins 14 to 16. Enable X with a zero copying price and it costs 9 units, lowering the break-even fee to **1**. The press still copies all seven fields, even when that work is free to the editor.

The [price grid](RECORD.md) covers 504 combinations of seven edit sizes, nine setup fees, two validation policies, two copy availability settings and two copying prices. Settings outside this six-plate grid are interactive extensions.

## A separate way to check the minima

For each small atlas the year can be absent or take either value. Each border can be absent or take one of $q$ values. That yields $3(q+1)^n$ forms per route. A complete replacement allows exactly $2q^n$ forms. P and X also accept redundant assignments and omissions. All three can produce the same $2q^n$ distinct results.

Group those results by their minimum number of supplied values. For a named edit the year can stay or change, contributing $1+z$. Each border can stay or change to one of $q-1$ alternatives, contributing $1+(q-1)z$. The coefficient of $z^j$ counts results requiring exactly $j$ values.

$$
H_P(z)=H_X(z)=(1+z)(1+(q-1)z)^n,\qquad H_R(z)=2q^n z^{n+1}.
$$

X's extra reference is counted separately. These polynomials provide a check on the distribution of minima across all outcomes, including the approved atlas.

For one through three plates, the collector examined **7,722 forms** across the two palettes and three routes. It excluded 1,378 incomplete replacement forms before serialization. The recorded minima matched for all 3,588 outcomes counted separately by size, palette and route. The same edition can occur in multiple groups.

## Four observations from the correctness review

These are **post-run deductions** from the original contracts and [recorded results](results.json). The [observation tests](observations.test.mjs) check them separately from the [frozen forecasts](predictions.json). Counts below describe this finite grid. No distribution of real editorial requests is assumed.

### 1. How many intentions fit the assignment budget?

Require 1897 and let $B$ be the number of values the editor can supply. A patch must spend its first value on the year. To change exactly $j$ borders, choose their positions and one of $q-1$ new values for each. For integer $B\ge1$,

$$
F_P(q,n,B)=\sum_{j=0}^{\min(n,B-1)}\binom{n}{j}(q-1)^j.
$$

At zero values neither route can change the year. Baseline replacement reaches zero editions until $B=n+1$, then reaches all $q^n$ editions. The optional copy route is excluded from this comparison.

| Supplied values allowed | B · Two borders | D · Eight borders |
| ---: | ---: | ---: |
| 1 | 1 | 1 |
| 2 | 7 | 43 |
| 3 | 22 | 778 |
| 4 | 42 | 7,638 |
| 5 | 57 | 43,653 |
| 6 | 63 | 144,495 |
| 7 | 64 | 262,144 |

The tests enumerate all 262,208 labelled six-plate editions across both palettes. With two assignments the richer press reaches 36 additional editions. Every old intention still needs exactly the same number of assignments because the approved state, indices and earlier border identifiers are unchanged.

> **An interface can increase the number of intentions an agent can afford to express without increasing the cost of expressing any previously available intention.**

### 2. Fewer assignments can mean more bytes

Of the 90 reference corrections, patching saved assignments in 78. Among those 78 it saved bytes in **22**, tied in **four** and sent more bytes in **52**. The ties occurred at $(n,k)=(2,1),(5,2),(8,3),(11,4)$.

For any supported draft in this atlas, let $y$ be 1 if the year changes and 0 otherwise. Let $b$ count changed borders and $d$ count those at indices 10 through 12. The empty patch occupies seven bytes, the year pair adds nine, and each named border adds six plus another byte for a two-digit index.

$$
L_P=7+9y+6b+d.
$$

Try changing the year and plates X, XI and XII. This patch takes **37 bytes** against 36 for replacement. Changing the year and plates I, II and III takes **34 bytes** against the same 36. Both patches send four values. The actual field addresses reverse the result.

> **Reducing one operational burden can increase another.**

### 3. Validation can reverse the preferred route

Without X the setup fee that makes patching tie replacement is

$$
f_*=\begin{cases}
2(m-k) & \text{when validating supplied fields only},\\
m-k & \text{when validating every field}.
\end{cases}
$$

Full validation halves the break-even fee. Compare each of seven edit sizes at nine fees, counting each pair once because the copying price is inactive. In **11 of 63** comparisons, switching only the validation policy changes a strict patch win into a strict replacement win. For the date correction at $f=8$, patching rises from 10 to 16 units while replacement remains at 14.

> **The optimal interface depends on the guarantees it must preserve.**

### 4. Copying changes the decision when its price changes

Subtract the patch price from the copy price under the same validation policy.

$$
C_X-C_P=1+cm-f.
$$

Both routes charge the same supplied values and checks. Their difference depends only on the extra source reference, the copying price, the atlas size and the patch setup fee. Replacement remains available and wins a tie with X.

Across seven edit sizes, nine fees and two validation policies, enabling zero-price copying changes **36 of 126** comparisons from a strict patch win to a strict copy win. Of these, 26 occur with checks on supplied fields and ten with full validation. When copying costs one unit per field, $m=7$ gives $C_X-C_P=8-f\ge0$ over the tested fees. Paid copying never strictly beats patching on this grid.

> **The value of an abstraction depends on the cost of the work it assumes responsibility for.**

## What this demonstrates

> **Maximize the freedom of intelligence to express complexity while minimizing the burden required to manage it.**

For a fixed date correction, the range of possible editions can grow exponentially while the editor supplies one value. A richer palette lets the editor express a new intention. A narrower write lets the editor leave earlier intentions alone. A tool designer can choose both.

Before simplifying a tool, try a routine correction, an intentional exception and a complete redesign. Measure what the caller must specify, what the executor does and which choices survive. A full independent comparison of every plate can still grow with the atlas.

The [CAPE reference](../../REFERENCE.md#make-complexity-optional) asks how much complexity a tool makes optional. This construction measures explicit field assignments, a particular encoding and stipulated charges. It does not measure a worker's reasoning, the quality of an illustration or the frequency of real editing mistakes.

## Reproduce and audit

The [manifest](freeze.sha256) covers the protocol, record format, predictions, [engine](press.mjs), [collector](run.mjs) and [lock utility](lock.mjs). The [local seal](lock.json) records 23 December 2026 at 18:55:52.887 UTC. [Collection began](run-start.json) at 18:55:58.661 UTC. These local timestamps have no external attestation.

The collector stored the observations before comparing them with the [frozen predictions](predictions.json). The [receipt](receipt.json) records zero forecast discrepancies. The [independent audit](verify.py) checks the records separately. The [negative controls](test_verify.py) exercise the audit on altered records.

The compact record stores the editable fields. A [supplementary snapshot test](test_identity.py) replays 540 successful corrections and ten controls through the sealed executor. It compares each input before and after submission and checks the complete output against a separately constructed atlas, including each illustration identifier, caption identifier, position and revision. These identities belong to the model. The artwork is illustrative.

The recorded inputs, results and receipt are preserved. Use the root verification command above for the independent checks.

Two additional checks test details that the compact record cannot establish on its own.

- The [per-request audit](test_forms.py) reconstructs each of the 6,344 serializable small submissions and checks the exact edition, revision, protected identities and work. It accounts separately for the 1,378 incomplete forms. A simulated exchange of borders 2 and 3 on X changes 1,260 deliveries while preserving all 3,588 minimum counts. The per-request check catches each changed delivery.
- The [accounting tests](accounting.test.mjs) reconstruct 16,200 available route ledgers across 6,480 settings from individual assignments, copies and checks. Omitting source reads during full validation understates work in 1,620 settings, including 126 of the recorded 504, while leaving the prices and selected routes unchanged. Both deliberate errors exist only inside tests.

Run the complete check from the repository root.

```sh
node scripts/contribution.mjs test demonstrations/printing-house
```

For the commands below, run `cd demonstrations/printing-house` from the repository root first.

The [repository replay](../../scripts/replay.mjs) includes this demonstration’s collector replay, JavaScript and Python suites, independent reconstruction and all three page comparisons. Use `node pack.mjs --build` to regenerate the offline pages. Run `node check-pages.mjs` with local Playwright and Chromium for the browser checks.

The [browser checks](check-pages.mjs) use an isolated offline profile. Set PLAYWRIGHT_ENTRY and CHROME_PATH to the local module entry and executable if needed. The [comparison checks](check-comparisons.mjs) cover draft and reference round trips, the fixed-year exception, both press selectors, the byte reversal, an empty patch, plotted edit sizes and the displayed work ledgers across all 6,480 settings.
