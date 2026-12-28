# 03 · Unknown Objectives

[The price of future freedom](../README.md) · [Forecast](FORECAST.md) · [Numerical criteria](predictions.json)

## Question frozen before the reveal

Can we price a capability using only the cost of regaining it, before learning which tasks will require it? Hold the agent fixed at an optimal, deterministic planner. The agent will receive the whole brief **after** the decision to keep a checkpoint. Charge the price once, even when the planner never uses it. Compare two choices only, keep this particular checkpoint or skip it.

Separate three claims. A proof may give a valid ceiling. That ceiling may be loose on real briefs. A price based on it may select the wrong investment for a particular family even if every route stays below the ceiling. A single certified breach defeats the applicable bound in this model. An incorrect price for one family defeats universal decision transfer.

## Separation of information

An independent author received only the station alphabet, grid order, brief format and diversity requirements. The author's [generator](sealed.py) was returned as a fingerprint. The forecaster knows the geography, cost model, permissible task grammar, sample sizes and maximum number of visits. It does not inspect the generation rules, family identities, actual briefs or labels before freezing. The forecasting program reads only [map.json](map.json). There is no training or calibration.

Seal the protocol, numerical criteria, generator, map, predictor, runner, grader, independent checkers and lock before computing the architecture predictions. Then seal the numerical ceiling for each site, permission and length with the design manifest **before** loading the hidden module. Record both digests in the conversation. The manifests are local commitments. They provide neither secure isolation nor an external timestamp.

After the second seal, generate all 144 briefs once from the committed generator. Count every brief in four consecutive groups of 36. No filtering, fitting, revisions of thresholds, selection of a more favorable site or new draws. If code proves defective, retain the original, explain and version the amendment. A forecast miss is a result. Reproductions may regenerate the same set for byte comparison. The four constructed controls below stay outside the held-out scores, including in the event of overlapping content.

## A survey at twelve stations

A route is a sequence of paid operations on an undirected map. The agent begins at A. Travel along an edge costs its integer label in calls. Each brief has one to three ordered stages. A stage asks for scans at $k$ distinct stations from a set of one to five, with $1\le k\le3$ and $k$ no larger than the set. Each scan costs one call. Passing a station does nothing. Tallies reset on completing a stage. A scan counts for one stage only. After all scans, file and verify the record at any of one to four allowed destinations for one final call.

Each mandatory scan and final delivery ends a leg. There are at most ten legs. No time-dependent effects, side channels, uncertain deliveries, guesses or credit for partial completion. The planner knows the map. Planning and storing the route are free. These are modeled calls. No Figma operations or model requests occur.

At one fixed site, retaining a checkpoint enables a direct return from any station at an access fee. It preserves all completed scans. The agent can ignore it without penalty beyond the upfront price. In the route log a capital letter traverses one road, `*` scans, `!` returns and `.` delivers.

| Setting | What may the planner do? |
| --- | --- |
| Skip | Travel along roads only. |
| Departure (`start`) | Use the checkpoint only as the first action, or forgo it. |
| Once (`once`) | Use it at any time, at most once. |
| Repeated (`repeat`) | Use it any number of times, paying on every use. |

Cross all three permissions with L (access fee 3), G (2) and I (1), in that order. Each brief gets a fresh start for Skip and each of the nine alternatives. Only the permission changes within a site. The investment decision has no access to the objective, which the route planner sees in full. The primary case is **L at departure**. Later access and repetition test the boundary of the opening formula.

## Architecture-only prediction

Let $d(u,v)$ be road distance and $z$ the checkpoint with fee $a$. With only departure access, the gross benefit for any brief $g$ satisfies

$$
0\le\Delta(g)=C_0(g)-C_1(g)\le U_0=[d(A,z)-a]_+.
$$

$C_0,C_1$ include delivery and every access fee. They exclude the price of retention. Skipping remains an available route. Conversely, an ordinary traveler can replace an opening jump with a walk to $z$ and follow exactly the same continuation. A substitute that loses progress or authority would invalidate the argument. For a single later use, replace the initial distance by the farthest possible distance to $z$.

For repeated access, a final jump erases any earlier travel since the last scan. For a particular service sequence the maximum saving on a leg $u\to v$ is

$$
w(u,v)=[d(u,v)-a-d(z,v)]_+.
$$

The total saving for a brief is at most the sum for its optimal retained route. The baseline can serve that same sequence, and might find a cheaper one. Maximize the sum over **all** sequences, without seeing a single brief. For repeated use define $V_0(u)=0$ and

$$
V_t(u)=\max_v\{w(u,v)+V_{t-1}(v)\}.
$$

For one use track whether the jump is still available. For departure, expire permission after the first leg. This relaxation admits sequences excluded by the grammar. It need not be tight on the four families. Compare observed savings to the forecast for the actual number of legs. The **purchase decision** uses the ten-leg bound $U$ because even the number of scans is unknown when the decision is made.

## How to price the uncertainty

The buyer minimizes worst regret relative to someone who could decide after seeing the brief. Let $s$ be an upfront price in the same units as future work. With only the interval $[0,U]$ known, buying has maximum regret $s$, skipping has maximum regret $[U-s]_+$. Keep when $2s<U$. At equality both are defensible and the frozen policy skips. This is a deterministic rule for the entire interval. It assumes a cost objective, finite substitutes, no discounting and no separate hard deadline. It says nothing about a probability distribution or the value of abandoning a promised task.

After reveal, let $l,h$ be the actual minimum and maximum savings in one family. The two worst regrets shrink to $[s-l]_+$ and $[h-s]_+$. Compare the frozen choice to the smaller of these. A price error means strictly positive **excess worst regret**, so an equally good decision never counts as a miss. Use each price from 0 through 12. The family comparison is retrospective. A pooled success cannot rescue a family miss. No averaging the 13 prices into a claim about actual demand.

## Negative controls and independent verification

Four constructed briefs test the mechanisms separately. Scan L and file there, scan A and file there, scan D then file at I, and scan I then D in separate stages and file at I. The final two challenges deliberately alter the permissions of the opening theorem.

[JavaScript](model.mjs) searches single actions in increasing total cost. [Python](verify.py) reconstructs road distances and minimizes over admissible scan orders using a separate recurrence. It replays the actual action strings, checks each fee and rejects illegal or suboptimal routes. It computes the bounds by working backward. [The second audit](audit.py) checks identities, controls, regret by enumerating the two decision losses on every actual brief, forecasts and the offline display payload. Deliberate corruptions must be rejected. The implementations share a written contract and a finite population.
