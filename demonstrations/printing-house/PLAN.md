# The Printing House · Protocol 06

Does increasing the range of designs force an editor to restate more of an unchanged atlas? Can a press reduce that burden while preserving individual exceptions? The measures are distinct editions, explicit values, encoded bytes and stipulated operations. No human or model reasoning is measured.

## Contract

The editor sees an approved revision 1, with immutable labelled illustrations and captions in order, dated 1896. It has n plates numbered from 1. Their borders are 0 except for 1 on Plate IV if present. A target specifies the year (1896 or 1897) and each border. A deterministic editor submits once. The press validates before writing, failing without mutation on any invalid request. The separate judge requires every single value and protected identity to match the brief. All comparisons start fresh.

| Press | Borders per plate q | Route |
| --- | ---: | --- |
| A | 2 | R, replacement |
| B | 2 | P, patch |
| C | 8 | R, replacement |
| D | 8 | P, patch |

The values are integers 0 to q−1. At a fixed year there are q^n editions. The year has field index 0, followed by plate indices. R requires all m=n+1 values in order. P supplies any subset by index, retaining all other values. An optional extension to R, denoted X, copies the entire approved revision once, then applies named overrides. It counts one additional reference, independently of the common revision guard. X is an extra route on A and C only. Do not add X to their baseline. Named fields are unique and in increasing order. An empty override list is valid. The press checks the guard before the body. No default substitution, free carry command on R, hidden writes or out-of-band communication.

Canonical encoding is compact UTF-8 JSON. R is ["R",1,year,b1,...,bn]. P is ["P",1,[i,v],...]. X is ["X",1,1,[i,v],...]. The second 1 in X identifies the source. Charge data values and the X reference separately from bytes, including tags, indices, delimiters and guard in bytes. The shortest assignment list for a named route supplies exactly the differences. R always supplies m. Index and value encodings are unambiguous. An impossible target has no submission.

## Four comparisons

1. **Vocabulary.** For each n from 1 through 12, test all four presses. Hold the approved year fixed. Request the approved design with the border on plate min(4,n) changed to 7. Record scope and exact successful execution. The two broader palettes should support this independently of the route. At six plates the ratio of edition counts should be 4,096.
2. **Correction.** For each n, let k run from 1 to m. Set the year to 1897 and flip the first k−1 border values (0 ↔ 1). For R, P and X record a minimal submission and actually execute and judge it on both palettes. No palette-dependent payload is needed for these shared targets. Record one common row for the two palettes after enforcing matching observations. Compare byte lengths, values, reused fields, copies and writes. At full redesign R and P should tie on supplied values. A smaller value count need not mean fewer bytes.
3. **Small exhaustive audit.** For q=2,8 and n=1,2,3 consider every combination of an absent field or one of its legal values at each of the m positions, including the year. Count incomplete R forms as rejected before serialization. For each route collect the number of forms, accepted forms, distinct final states and histogram of minimum supplied values over those states. Count the X reference separately. Check all minima against the edit distances from the approved state or R's complete length.
4. **Price.** Use n=6. For k=1…7, patch setup fee f=0…8, full validation off/on, copy extension off/on and per-field copying price c=0,1, compare the cheapest available R or X with P. Each input value or copy reference and each validation costs one unit. Each validation reads one resulting field. Delta validation checks every supplied value, relying on an unchanged approved base. Full validation checks all m. X additionally reads and copies all m fields before overrides. Its extra charge is cm. The setup fee applies once to P only. Other work is unpriced. Prefer R on a tie with X. Show ties between the chosen replacement route and P. For other n and adjustable settings the interface may calculate a labelled exploration.

## Failure controls

Run on the six-plate atlas. Judge against a year-only change except exact copy (unchanged goal). In order test a valid R mistakenly clearing IV, a P mistakenly clearing IV as well as changing the year, incomplete R, stale guard P, border 7 on the small palette, repeated named field, protected or unknown index, stale copy source, exact copy X and a full redesign P (the seven-field goal). All controls use q=2. Check preservation of immutable identity and no mutation of the input. A rejected request cannot qualify as delivery.

## Evidence

Freeze this protocol, numerical forecast, engine, collector and lock utility before running any scored case. Record locally timed SHA-256 digests and collection start. Save the observations before comparing them with the forecast. Preserve every discrepancy. The independent audit must reconstruct counts, minima, canonical encodings, final fields, work and charges, detect tampering and verify the chronology. A mismatch with any predicted value rejects that prediction. Changes to the input or protected state invalidate the associated preservation claim. These are finite deterministic models. No inference calls, network services or live publishing.
