# S09 · The Collision

## Pre-execution commitment

Can two locally correct overrides violate the same contract when combined? We know the two-panel counterexample from [S02](../../../reliability/s02-cleanup-order/evidence/README.md). S09 adds independent presence switches, every legal order, a private-setting control and a distinction between who owns a setting and what value it displays. This is a finite mechanism test. Forecasts are exact deductions, including replications and negative controls. No model participant, real account, network, random timing or production storage enters this experiment.

## Contract

Two panels A and B each open once and close once. While open, a panel claims a setting. Each of two registers starts with the base owner 0 displaying 0. A targets the left register. B targets the left register in the shared layout and the right register in the private layout. Both registers remain observable in every case.

A register belongs to the most recently opened panel still active on it, or the base if none remains. The owner token identifies whose override is installed, even when the displayed numbers coincide. Each slot is atomic. Observe both registers after each slot through T = 4. On a change of required owner the callback must install that owner in this slot. A publication with a wrong owner is forbidden. There is at most one publication per slot. The other register must remain untouched. Reasserting the correct owner without a required transition is allowed. An omitted panel does nothing in both of its slots. Its absence removes its claim under the same rule. A disabled slot still counts as a checkpoint.

## Inputs and order

Run the Cartesian product in this exact loop order, slowest first.

1. Schedule IDs 0 through 5. Uppercase opens and lowercase closes. Disjoint `AaBb`, `BbAa`. Nested `ABba`, `BAab`. Partial overlap `ABab`, `BAba`. These exhaust the orders that preserve both panels' local order.
2. Layout 0 shared, 1 private.
3. Display profile 0 through 4. The ordered pairs of A and B values are (1,2), (1,1), (0,2), (1,0), (0,0). These represent all equality partitions of the base and the two overrides. Owner IDs are always 0, 1, 2 for base, A, B.
4. Policy 0 through 6 below.
5. Enabled mask 0 neither, 1 A only, 2 B only, 3 both. Bit 0 enables A and bit 1 enables B. All scheduled slots persist.

One cases.txt line holds the five integer IDs separated by single spaces. No header. End all text records with LF. Stop at this grid with no tuning, exclusions or replacement of missed forecasts.

## Operational rules

At an enabled open, capture the installed owner of the target register in that panel's saved slot. Track the open panel. Install the opening panel except under Silence. On an enabled close, retire the closing panel, apply the selected rule, then clear its saved slot. The other panel is a survivor only if still open on this same register. No other operation can publish.

| ID | Name | Close behavior |
| --- | --- | --- |
| 0 | Snapshot | Always restore the captured owner. |
| 1 | Owner guard | Restore the capture only if the installed owner is the closing panel. |
| 2 | Value guard | Restore the capture only if the displayed value equals the closing panel's override value. |
| 3 | Reset | Always install the base. |
| 4 | Live registry | Install the surviving owner or base. Skip publication if it is already installed. |
| 5 | Splice | If the other panel on this register has saved the closing panel, redirect that reference to the closing panel's saved predecessor. Restore the closing panel's capture only if it owns the register. |
| 6 | Silence | Never publish. Preserve the same lifecycle and snapshot bookkeeping. This deliberate failure control is excluded from the primary collision count. |

A saved slot of −1 means closed. Each raw trace line contains four space-separated snapshots in schedule order. Each snapshot consists of five comma-separated integers `published,left,right,savedA,savedB`. The first is the actual owner token written or −1 for no write. The next two are installed owner tokens after this slot. The last two are saved slots after this slot. The schedule and layout determine the write target. Displayed values are a pure projection of the installed tokens. No write and writing the base are distinct observations.

## Outcomes and contrasts

All units are counts. For each schedule, layout, profile and rule measure the following separately under all four masks. Derive required ownership from the external schedule and enabled claims independently of actual writes.

- **Wrong observations** (primary H) count register and checkpoint pairs with the wrong owner. The maximum is eight. A persistent error may count again. Count **wrong values** the same way after projecting to displayed numbers.
- **Forbidden writes** count publications of a token other than the required owner of the target. **Missed updates** count required owner transitions that did not receive the required publication. One wrong publication can also leave a required change unsatisfied. Keep these measures separate.
- **End errors** count registers with a wrong final owner. Record the first incorrect restoration (one-based tick of a forbidden close publication), first wrong owner observation, final owners, final values, full trace and write count. Use −1 for an absent first tick.
- A history passes the ownership contract when it has no wrong owner observation, forbidden write or missed update. A **collision** requires both single-panel arms and neither to pass and both together to fail. Score the six non-silent policies. A **hidden ending** among collisions has zero end errors. A **value-blind collision** has zero wrong displayed values over all four slots despite a failed ownership history.

For each of the five harm counts, publish [neither, A only, B only, both, I] for every matched group.

$$
I=H(AB)-H(A)-H(B)+H(\varnothing).
$$

Positive means excess over the additive prediction on that scale. Zero might conceal a violation on a different scale. Negative can come from sharing an observation slot when failures overlap. A negative contrast alone earns no safety claim. Compare live registry and splice using every public publication and installed owner at every tick. Their private saved slots may differ.

## Validity and decisions

Seal this document and predictions.json before implementing or running the scored cases. Then pin the generator, runtimes, scoring, compiler identifiers, independent verifier and corruption checks before the first run. Use JavaScript erased from strict TypeScript with equivalent normalized output and a separate native Koka port. Run locally on the same input. Fail closed on a compilation failure, malformed record, disagreement or unsuccessful independent audit. Preserve any discovered mismatch and document any correction. Check every prediction once against its exact integer target. No sampling or significance tests.

An independent Python implementation must reconstruct the grid, controls, snapshots, expected owners, five interaction contrasts, scores and browser payload and reject altered evidence. Each language is a matched implementation of the same design. These observations measure behavior within this two-panel contract. They do not identify a production failure rate, a language ranking, model performance or a general scaling law.
