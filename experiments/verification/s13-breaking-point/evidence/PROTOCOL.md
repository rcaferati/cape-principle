# S13 · The Breaking Point

## Pre-execution commitment

When can no deterministic reviewer guarantee a correct decision within a fixed number of questions? Use the exact [S12](../../s12-local-change/evidence/PROTOCOL.md) configuration space and all-schedules verdicts. S12 and its formulas are prior knowledge. The predictions here are mathematical deductions, not a blind transfer test. Freeze this protocol and the numeric predictions before coding or running the scored programs. Then seal the solver sources, inputs, compiler identifiers, scorer, independent verification and corruption tests before executing a trial. Work locally without model calls, production traffic or paid services.

### Fixed question and information

The user requests revision 1. The original cache blocks old replies immediately. The proposed edit delays this until the fresh result arrives. A pass requires no stale protected write, every required private and owner write, and the correct final revision by slot 6 on **every** legal insertion of the owner into the ordered callbacks. Reuse both versions. Independently recheck the S12 archive, all slots, obligations and certificates. Its results.json SHA-256 is `9e1e0ec7f749095662b7af4f129aab8e323186af141df33536e82ea116806534`.

Public information is n, topology, version, rules, all admissible configurations and their labels. At n=0 and 1 use C alone. At n=2 through 5 use U, P, C in order. In C, all n writers can reach the protected key. In U and P only writer 1 can reach it. Extra modules are unrelated in U and write to private keys in P. Use the known topology within each decision problem. Never pool public contexts as though they were hidden. The number of coupled writers is k=n for C and k=1 for U and P.

Every one of the 4^n configurations x is possible. Bits 2(i−1) and 2(i−1)+1 give route Rᵢ and guard Gᵢ for module i. The reviewer has unlimited computation and can ask for any one unqueried bit for one unit, adapting to prior answers. No target identity, schedule, trace, probability, certificate, label or grouped question is supplied. Test all integer budgets B from 0 through 10, including budgets larger than the available fact set. Never guess. Return pass or fail only when all remaining configurations agree. A guarantee requires correctness on every x. A single unresolved pair defeats it.

### Identifiability before optimization

Rebuild the fact-to-verdict mapping for each public context. Require the complete legal domain and check that no full answer vector corresponds to both verdicts. Report contradictory verdicts as missing information separately and stop before optimization if encountered. Missing or duplicated records are archive errors. Neither condition is a budget crossing.

### Exact minimax calculation

For a partial assignment s let X(s) contain all configurations consistent with the known bits. If the labels in X(s) are uniform, stop with zero additional questions. Otherwise compute

$$
D(s)=1+\min_{i\ \mathrm{unknown}}\max\{D(s,i=0),D(s,i=1)\}.
$$

Store a minimizing bit for every mixed state. Choose the smallest zero-based bit number on a tie. Both answers must be considered. Report the root depth, the complete reachable tree and its replay on each x, including discoveries that use fewer questions than the worst case. An allowed query is any unknown bit, even a bit that will turn out to be irrelevant. Solve directly from the supplied labels in erased JavaScript, strict compiled TypeScript and separately implemented native Koka. No manually supplied depths or preselected questions.

Use one space-separated line in cases.txt for each public table, ordered by n, topology as above, then version 0 original and 1 proposed. Fields are n, topology letter, version, and the string of P/F labels in ascending x order. Each solver emits one line per table. Address states by the sum of digit i times 3^i. Digit 0 is unknown, 1 is answered off, 2 is answered on. Output the record of every state in ascending address order, concatenated with no separators. Each record has two characters. Terminals are 0P or 0F. Otherwise the first character is the remaining depth 1–9 or A for ten and the second is the chosen bit 0–9. Include unreachable states. All text files end in LF.

### Budget curves and decision boundary

Replay the stored policy using only answers to the selected bits. Count exact pass, fail and unresolved configurations at each B. For comparison report how many S12 minimum certificates already fit B. These counts concern this particular minimax tree. Minimizing worst-case depth need not maximize coverage at each smaller budget. For each budget below the root depth, retain an unresolved pass/fail pair with the same transcript. Select the smallest unresolved passing x and then the smallest failing x matching its answers. Store null when none remain. Count questions used at completion, including the gap over the S12 minimum certificate for that configuration.

For the C series compute the first tested k with D(k)>B or null, all maximal consecutive intervals above budget and whether the first crossing persists at every larger tested k. Use null for persistence if there is no crossing. Keep the original rule separate. Compare U and P to C at equal n, using the shared anchors at n=0,1. Persistence refers to the tested range only.

As a fixed-question control at n=5 C proposed and B=9, count unresolved configurations for each of the ten choices of a single omitted bit. A fixed set can decide a case only when all matching labels agree. This is a control for access to adaptive order, not a new permission to ask aggregate questions.

### Independent lower bound and rejection rules

A pair on one chosen path proves a limitation of that policy. Additionally prove the global lower bound against **every** strategy. For the proposed rule the predicted adversary answers the first question of each coupled pair so exposure remains possible (route on or guard off). It answers the second so that writer is safe (guard on or route off). Ignore irrelevant bits by answering off. Show that until every coupled pair is resolved, consistent completions with opposite verdicts remain. Check this independently against the labels and check the complete value function, including tie breaks. Repeated questions cannot help. This adversary never needs to change an answer.

Freeze exact integer claims. Evaluate all, retain any miss and document any technical amendment. Suspend interpretation on a disagreement across runtimes, a source-integrity failure or an independent verification failure. Verify input truth tables, all states, decision paths, budget pairs, crossings, fixed controls, forecast scores and offline display payload. Test rejection of altered records and a contradictory full-information fixture. The interactive replay must let a reader vary the budget, see unknown facts and remaining verdicts, inspect the tree and try alternative questions. This is a bound on the chosen information interface. It estimates neither agent intelligence nor the cost of testing a running system.
