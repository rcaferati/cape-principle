# S02 · The Cleanup Order | Pre-run commitment

Can two cleanups that work in isolation violate a shared setting when the removal order changes? Can the same number of writers, settings and writes create different amounts of visible error?

These are deductive predictions for a finite program. The intervention is the mapping from activation rank to shared state, the cleanup policy and the direction of disposal. The language pair is a runtime control. The design adapts the cleanup pattern from [CordisBench](https://arxiv.org/abs/2609.01600) to a small local provider. It makes no prediction about agent accuracy, wall time, production failure rates or the comparative merit of programming languages.

## Locked design

Run the complete product in `protocol.mjs` once, with no sampling, retries, filtering or fit. Replays must match the stored evidence byte for byte. Each of 240 cases starts fresh in each language.

- One provider holds numeric settings, initially 0. A separate protected setting at the end stays −1. A component numbered i registers once, capturing its setting's previous value and replacing it with i. Install components 1 through n in order. Retiring the provider calls every registered disposer exactly once. Observe all settings after installation and each synchronous return. No timers, outside writes, ties, retries or interleaving within a callback.
- Sizes n = 2, 4, 8, 16, 24, 32. Let m = n/2. Four layouts map i to a zero-based slot. **solo** uses i−1. **pairs** uses floor((i−1)/2). **woven** uses (i−1) mod m. **shared** always uses 0. Only occupied slots and the protected setting exist. At n = 2 the three shared layouts coincide and remain in the grid as named controls.
- Five policies in all forecast vectors, in order. **restore** publishes the captured predecessor. **owner** does so only while its ID is visible. **reset** publishes 0. **pop** drops the top of a per-slot stack regardless of the departing ID and publishes the new top or 0. **registry** deletes the departing ID by identity and publishes the newest surviving entry or 0 only when the winner changes.
- Two orders. **forward** retires 1 through n. **reverse** retires n through 1. Every claim about both or either is limited to these two schedules.
- JavaScript is a static erasure of the TypeScript fixture. Pin both sources and compiler files before either fixture runs. Check the erasure, run strict TypeScript with no external ambient types and compare its emitted text with the normalized JS program. An emit failure or unmatched program invalidates the control and stops collection. Record diagnostics for a separate deliberately malformed assignment. Execute JS and the emitted program via distinct module instances. Retain both full traces.

## What counts

After each cleanup, the newest still-installed component on a slot must be visible, or 0 when empty. A retired writer cannot legitimately reappear. The protected setting must remain −1. The **final** test inspects only the last snapshot. **History** checks every cleanup snapshot. A **bad step** has at least one wrong setting. A **bad cell** is one incorrect occupied slot at one step, counted again while it remains wrong. **Retired cells** show an ID that already left. These counts describe observation opportunities, with no duration weighting.

**Affected** lists components disposed by provider removal in order. **Changed** lists the ones whose disposal actually changed the visible vector. A publish of an already visible value still counts as a write. Write counts exclude installation and private bookkeeping. For each of 120 matched orders take the intersection and inclusive union of the following true predicates.

| Key | Meaning |
| --- | --- |
| base:j | Slot j ends at baseline. |
| safe:j | Slot j is correct after every cleanup. |
| changed:i | Component i's removal changes the visible vector. |
| sentinel | Protected setting remains untouched at every observation. |

Some predicates describe behavior without prescribing it. More true predicates need not imply better behavior. Report the IDs and values as well as the counts.

## Ten exact forecasts

[Machine-readable commitment](predictions.json). Score one hit per entire record, exact equality with no tolerance or partial credit. Keep all misses. Five-entry lists always follow restore, owner, reset, pop, registry.

| ID | Target | Prediction |
| --- | --- | --- |
| P1 | Strict diagnostics, malformed diagnostics, equivalent program | [], [2322], true |
| P2 | Pairs, trace disagreements, steps per language, complete affected sets with protected setting intact | 240, 0, 3,440, 240 |
| P3 | Isolated slots, final and history passes | 60, 60 |
| P4 | Final passes of 48 per policy | 30, 30, 48, 48, 48 |
| P5 | History passes of 48 per policy | 30, 30, 12, 30, 48 |
| P6 | Right final value with incorrect history | 0, 0, 36, 18, 0 |
| P7 | 32 on one slot, bad steps | Forward [32, 1, 31, 31, 0] and reverse [0, 0, 31, 0, 0] |
| P8 | 32 forward, bad cells | Pairs [272, 256, 16, 16, 0] and woven [392, 136, 256, 256, 0] |
| P9 | 32 on one slot, counts [both, either] of 35 predicates | [33,35], [2,35], [2,4], [34,35], [4,35] |
| P10 | Reset forward bad cells by size, plus 32 on one slot forward writes and visible changes by policy | Pairs [1,2,4,8,12,16], woven [1,4,16,64,144,256], writes [32,1,32,32,1], changes [32,1,1,32,1] |

Restoration assumes each predecessor is still alive. Reverse cleanup should preserve that assumption. A current-owner guard can defer the fault until the last writer leaves. Reset and blind pop should both reach baseline while sometimes losing a surviving writer. For reset with pairs, the interval between paired departures is one observation in adjacent pairs and m observations in woven pairs. Summing across m slots predicts m versus m² bad cells. The registry should preserve every survivor, at the cost of keeping track of live entries.

## Verification boundary

Freeze this text, the JSON, generator, both fixtures, structural control, toolchain, compiler identity, scoring, execution and independent Python verifier in a local SHA-256 manifest before execution. The lock records the digest and local clock. This is a local commitment, without external timestamp certification. Any preflight amendment must preserve the prior commitment and be distinguished from an executed trial.

The Python verifier uses component groups and retirement sets to derive expected snapshots directly from ranks. It checks every field for both languages, all conditions, forecasts, and browser evidence. The separate Node replay checks compiler diagnostics and reruns both executable fixtures. A verifier discrepancy is an integrity failure independent of a forecast miss. Neither procedure establishes the behavior of untested applications or coding agents.
