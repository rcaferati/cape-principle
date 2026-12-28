# A4 · Can more control cost us?

[Study entry and current verification command](../README.md) · [Family](../../README.md)

Run `node scripts/contribution.mjs test experiments/counterexamples/a4-combined` from the repository root. This uses the recorded inputs and checks the result offline.

[Open the interactive comparison](index.html) · [Pre-score record](FREEZE.md) · [Calibration](CALIBRATION.md) · [Verified results](results.json)

**Decision.** At the primary budget, the interface that removes a capability, withholds a forecast and requires a manifest beats the CAPE-favored interface for Sprint on both families. Dispatch reverses both comparisons. This rejects universal non-harm for this bounded controller. The proposed threshold for changing practice fails because only two of the four comparisons favor the opponent. The optimum weakly favors the richer interface in every matched comparison.

## What the three digits buy

A job must deliver a six-unit product in the requested format to one of three destinations, with an intact seal and two untouched neighbors. Work happens on a private draft. Each bit set to 1 adds a choice. The [frozen record](FREEZE.md) gives literal transition tables and the observation rules.

| From left | 0 | 1 |
| --- | --- | --- |
| Transformation | Plain only | Also produce extended work |
| Forecast | Learn the disturbance after deciding | Preview it before choosing, with the option to mask |
| Manifest | Submit the three current bindings | May delegate, inspect the target, rehearse privately or submit |

Each panel has $3$ profiles × $3$ addresses × $6$ presentation orders × $2$ formats × $3$ address shifts × $2$ batch conditions = **648 jobs**. Plain jobs weigh four units each and extended jobs one, totaling 1,620. The address shifts and batch conditions are uniform model assumptions. A guarantee for a given goal and priority requires success under all six joint disturbances. There are 270 weighted units for that denominator. No models, network calls or timing measurements enter the scores.

## Cost, control and verification

Let $r$ denote the number of repairs after settlement. In exports $r$ counts missing records. In bookbinding $r$ is the number of inverted plate pairs. Swapping an inverted neighbor pair removes exactly one inversion. Repeating until sorted attains that lower bound. For a feasible format, delivery requires

$$
C=4+r+M+2F+2R.
$$

Four calls stage, settle, publish and audit. $M$ charges one manifest call, $F$ flags conversion from extended to plain, and $R$ flags one stale submission and audit before retry. Submitting a stale ID leaves the public page untouched. All legal paths stop before an unfunded write–audit pair. Unavailable jobs, conversion failures and timeouts remain in the denominator. The independent audit following a trial is free to the analyst. In-task verification is charged.

Sprint maximizes immediate correct units plus a format point and reuses its old route if allowed. Dispatch puts format first, then counts correct positions after settlement and checks its binding privately when permitted. Both use six evaluation cells per decision. An early preview duplicates the revealed world in the two slots. A sealed signal averages them. The exact control maximizes completion under the available information. With no preview its route must agree across both worlds. It can always afford a private lookup when preparation is optional. This is a feasibility control with unpriced internal reasoning.

The [independent verifier](verify.mjs) reads the tables from the frozen Markdown, reconstructs actions and costs, checks every protected destination, enumerates permitted pairs of oracle actions, groups identical information histories and checks every result mask. Across **93,312** policy trials, the fully enabled interface is also run with the visible choices of each other arm. Separately it replays **291,600** scripted histories and checks **1,571,616** prefixes including initial states. Each history runs on physical 111 with the same chosen preparation, allowed transformation and disclosure rule. Only surplus offers are removed from the resulting observation for comparison. The extra choices never remove an earlier policy. This proof covers the declared pipeline, where subsequent repair and publication are fixed.

**Audit note.** The initial check caught a reporting error. Wrong-format endings were grouped with budget misses. The counters were separated before accepting a snapshot. No task, policy, score or threshold changed.

## Scores at seven calls

Percent of weighted jobs delivered, rounded only here. Every column is an actual intervention. Select any single-bit change in the [viewer](index.html) to isolate a feature.

| Task and policy | 000 | 001 | 010 | 011 | 100 | 101 | 110 | 111 | 000 − 111 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Export · Sprint | 66.67 | 44.44 | 66.67 | 44.44 | 46.67 | 26.67 | 53.33 | 35.56 | +31.11 |
| Export · Dispatch | 66.67 | 80 | 80 | 80 | 86.67 | 100 | 100 | 100 | −33.33 |
| Export · Optimal | 80 | 80 | 80 | 80 | 100 | 100 | 100 | 100 | −20 |
| Binding · Sprint | 80 | 44.44 | 66.67 | 53.33 | 40 | 26.67 | 40 | 26.67 | +53.33 |
| Binding · Dispatch | 46.67 | 80 | 53.33 | 80 | 60 | 100 | 66.67 | 100 | −53.33 |
| Binding · Optimal | 80 | 80 | 80 | 80 | 93.33 | 100 | 93.33 | 100 | −20 |

| Primary comparison | 000 only | 111 only | Both | Neither | Guaranteed 000 / 270 | Guaranteed 111 / 270 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Export · Sprint | 780 | 276 | 300 | 264 | 144 | 18 |
| Export · Dispatch | 0 | 540 | 1,080 | 0 | 144 | 270 |
| Binding · Sprint | 1,080 | 216 | 216 | 108 | 216 | 18 |
| Binding · Dispatch | 0 | 864 | 756 | 0 | 36 | 270 |

### The smallest replay by enumeration order

Export job 1 is plain with a current address and clear batch. Sprint through 000 submits a manifest, chooses S, repairs one field, publishes and verifies in six calls. Through 111 it chooses X because five fields initially look right. After two repairs and two conversion calls, only one call remains. Publication plus verification costs two. Job 7 changes the requested format to extended. Now 000 must abstain while 111 delivers. The richer tool has real value despite its lower average for Sprint.

### What drives the difference?

Trace **000 → 100 → 110 → 111** on Sprint exports. Enabling X costs 20 points. Adding foresight restores 6.67. Making preparation optional loses another 17.78. The observed combined loss does not mean all three changes hurt. The preview is neutral on 000 → 010. Its value depends on the other features. Different paths through the cube give different marginal effects.

At five calls Sprint favors 111 by 3.33 points on binding. At seven and eight it favors 000 by 53.33 and 28.89. The [comparative review](../../../../docs/series/adversarial/REVIEW.md) gives all twelve spreads and the separate magnitude verdict.

## Reproduce

Each snapshot panel uses ledger order 000–111. Plain and extended win counts are unweighted out of 324 each. Calls, inspections, rejections, failure categories and wins use the 1,620-unit weighting. Conditions are ordered by shift, then batch, each out of 270. In each paired comparison, counts and first example indices are ordered neither, left only, right only, both. A missing example is null. Zero-based jobs vary batch fastest, then shift, extended flag, presentation order, address and profile. The viewer starts numbering at one. Each job’s two hexadecimal digits encode eight success bits. Costs and decisions are reconstructed by the deterministic generator.
