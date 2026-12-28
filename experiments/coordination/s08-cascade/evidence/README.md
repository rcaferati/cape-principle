# S08 · The Cascade

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/coordination/s08-cascade` from the repository root. This uses the recorded inputs and checks the result offline.

[Interactive replay](index.html) · [Protocol](PROTOCOL.md) · [Frozen predictions](predictions.json) · [Results](results.json) · [Independent verifier](verify.py) · [Case Study 2](../README.md)

**A route that spreads a mistake can be essential to a correct update.** In the largest tree, one late reply caused one forbidden screen write and 120 downstream writes. Cutting one branch prevented 40 stale writes. It also lost 40 required updates on an otherwise identical valid reply. With every route open, checking freshness at the screen prevented all 121 stale writes and delivered all 121 valid updates.

This study isolates propagation from one event. The user has selected genome B. All records start at B0. A response for the former selection A arrives as A1, or a new revision for B arrives as B1. Every record mirrors the current selection. No record may ever publish A1. Every record must publish B1 exactly once when it arrives. The active selection is independent of the screen and stays B. All storage here is simulated.

## Follow one reply

Open [the replay](index.html#replay) directly, offline. Choose **First violation** to see the screen publish A1 at tick 1. Step forward or use **Replay**. The labels count writes at each level. Select a delivered node or move the slider to see its path. **Cut this link** replays the selected incoming edge removal from the original state, with all other edges present. **Save this trace** includes the original line number and the full recorded history.

Try **First child only** and **Cut first branch**. Switch between **Stale A1** and **Valid B1**. The first cache already refuses A1. Removing its link prevents zero bad writes but loses 40 good ones.

## What changed when the check moved?

The table uses the intact tree with three children per parent and four levels below the screen. One delivery is one callback, including a refusal. A refusal leaves its record at B0 and stops the notification at that point.

| Rule | Stale deliveries | Forbidden writes | Stale persisted copies | Deliveries after first violation | Valid updates delivered |
| --- | ---: | ---: | ---: | ---: | ---: |
| Relay all | 121 | 121 | 9 | 120 | 121 |
| Check the screen | 1 | 0 | 0 | — | 121 |
| Check at storage | 13 | 4 | 0 | 12 | 121 |
| Check each first child | 46 | 31 | 4 | 45 | 121 |
| Deny both | 1 | 0 | 0 | — | 0 |

The storage rule keeps all nine saved copies clean. By the time it runs, the screen and three caches have already accepted A1. A blanket refusal gives the same stale history as a correct screen check. Only the valid control exposes the difference.

With all links disconnected, the same 121 components remain installed and the unchecked screen still writes A1. The other 120 records stay untouched. Restoring every link gives $1+3+9+27+81=121$ deliveries. A valid reply travels exactly as far and causes zero forbidden writes. The branching formula counts opportunities to write. The contract determines which writes are harmful.

### Which cuts actually helped?

In the first-child rule, each parent's first child checks freshness and its siblings relay either reply. The stale writes follow two open children per writing parent, so $1+2+4+8+16=31$ records change. Fifteen additional callbacks refuse the stale reply. Of 120 individual cuts, 90 prevent zero stale writes, as predicted.

**Follow-up observation.** A [post-run audit](followup.py) split those 90 cuts by the intact trace. The stale reply never reached 75 of the links. At the other 15, the receiving listener already refused it. All 90 cuts lost at least one valid update. This breakdown was outside the 17 frozen forecasts. The [rule comparison](index.html#policies) lets you inspect the corresponding counts for each shape.

## Do two links compound the harm?

The [four-way comparison](index.html#interaction) switches two links independently. All other links remain enabled. Here A and B denote links, separate from the genome labels. In series, A carries the reply from record 0 to 1 and B from 1 to 4. In parallel, B runs from 0 to 2 instead.

| Unguarded tree, three children, depth four | Neither | A only | B only | Both | Interaction |
| --- | ---: | ---: | ---: | ---: | ---: |
| Serial · forbidden writes on stale input | 81 | 108 | 81 | 121 | +13 |
| Serial · missed updates on valid input | 40 | 13 | 40 | 0 | −13 |
| Parallel · forbidden writes on stale input | 41 | 81 | 81 | 121 | 0 |
| Parallel · missed updates on valid input | 80 | 40 | 40 | 0 | 0 |

For harm $H$, the interaction is $H(AB)-H(A)-H(B)+H(\varnothing)$. The 13 records below and including record 4 need both serial links. The positive contrast captures a prerequisite along one path. The negative contrast counts the same dependency in terms of missed valid updates. The parallel branches affect disjoint records and add exactly under these measures.

The serial pair always uses the first child. Its behavior under a first-child check cannot establish what happens on every route. S08 starts with an already unauthorized write in the failing runs. [S09 · The Collision](../../s09-collision/README.md) asks whether individually correct actions can fail together.

## Scope and independent checks

All **17 frozen predictions matched**. The [forecast commitment](forecast.sha256) was recorded before implementing the scored programs. The [execution manifest](freeze.sha256) and [digest](freeze.lock) then fixed the generators, implementations, compiler identifiers, scoring code, independent verifier and negative tests before execution. These are local integrity records. They do not supply an external timestamp.

| Record | SHA-256 |
| --- | --- |
| Forecast manifest | `4e41c35eaba358e80933bb9ecdfbf1f0c76fecf7264da6adf5713a60dce8c21c` |
| Execution manifest | `32846394dbe82e59e8e11ea84dfc059453b8fae55b446c778ed3a8e5d3310917` |
| Results | `64ae32b42bb5523c24874fc1ff88da0275a9de15a45dabd5a41c19eb07fbd5f9` |

- [Cases](cases.txt) cover 15 shapes, two replies and five rules. Each language ran 150 intact and 150 disconnected controls, 2,360 single cuts and 120 double cuts. That gives 2,780 histories, including intentionally coincident controls at depth zero. Every callback takes one FIFO tick. Idle ticks are implicit up to the full inventory size.
- [Strict TypeScript](replay.ts), its [erased JavaScript twin](traces/erased.mjs) and a [native Koka port](replay.kk) agreed on 96,610 deliveries per language. JavaScript and TypeScript have identical normalized emitted programs. Compare the [JS](traces/js.txt), [TS](traces/ts.txt) and [Koka](traces/kk.txt) traces by line number. Each event records `id,parent,depth,after`. After 0 means refused, 1 means A1 and 2 means B1.
- [Python](verify.py) reconstructs each record from its path of sibling positions independently of the event queues. It checks every raw line, missing subtree, metric, all 120 four-condition comparisons, every forecast and the browser data. [Mutation tests](test_verify.py) alter in-memory copies, including identical errors in all three languages. All five test groups passed. A clean recompilation reproduced all recorded outputs byte for byte.
- These exact predictions test consequences of a declared tree, fixed order and selected policies. Counting branches cannot estimate how often a production fault occurs. This fixture has no cycles, shared destinations or concurrent writers. It measures neither agent reasoning nor a language ranking.

## Reproduce locally

Use the [portable verification command](../README.md) from the repository root to check the saved traces.

From the repository root, choose either or both [optional checks](../../../../CONTRIBUTING.md#optional-study-toolchains).

- Run `python3 -B scripts/extended.py S08 --native` to rebuild the fixtures and compare the outputs without overwriting the archive.
- To test the offline page, set `PLAYWRIGHT_ENTRY` and `CHROME_PATH` and run `python3 -B scripts/extended.py S08 --browser`. The browser check covers the controls, traces, downloads, forecast ledger, comparison values and ten viewport widths from 320 to 1,440 pixels.

The original `--record` mode refuses to overwrite existing evidence.
