# Architectural decisions

[Research protocols](README.md) · [Comparing designs](../../FORMALISM.md#9-comparing-designs) · [Guide efficacy](guide-efficacy.md)

**Does using CAPE lead to better environments for another agent to work in?**

**Proposed protocol.** First test selection among known alternatives. Then test creation under the same brief. A designer can improve the recommendation, the set of candidates, or both. The two experiments separate those contributions. Complete the [study record](README.md#before-collecting-outcomes) separately for each.

## Shared evaluation contract

For each trial, draw fresh problems independently of the designers. Keep the same brief across treatments. Use separate participants or isolated sessions for selection and creation so that seeing the proposed solutions cannot guide invention. Before observing outcomes, register the following terms.

- **Primary test.** Compare CAPE with the matched engineering checklist on the paired difference in downstream verified delivery, in percentage points. Set a positive margin justified by the value of additional deliveries. Freeze the confidence procedure and workload weights. Compare both treatments with the incumbent. Include the calibration rules below for fixed candidates. A rule that ranks existing candidates cannot supply an independent design.
- **Protected choices.** Name each option the user must retain, the time it must remain available, its required reliability and the effects that must stay bounded. Reserve hidden follow-up requests. Where a common preparation is required, test alternative continuations from the same prepared state. Check delayed effects after apparent completion. A successful sample alone cannot certify a universal promise.
- **Blind evaluation.** Withhold treatment, author and forecasts from downstream workers and independent reviewers. Use neutral identifiers, fresh sessions and matched assignments. Have an independent evaluator check the recorded traces against acceptance tests fixed before submission. Report any cues that could reveal the treatment.
- **Full cost.** Match design resources across treatments and downstream allowances across interfaces. For every submission, including failures, record training, search, implementation, installation, operation, recovery and verification. Set cost limits and specify how many uses share each one-time cost. Keep research-only evaluation costs separate.

**Decision.** Support a practical advantage only if the lower confidence bound exceeds the margin and both protection and cost requirements pass. An upper bound below the margin challenges practical superiority. An interval touching or spanning the margin leaves the gain unresolved. A failed requirement blocks adoption. When no failure is known, any unchecked requirement leaves compliance unknown. Report gain and compliance separately.

The [offline check](../../scripts/architectural_decisions.py) uses an illustrative five-point margin. It crosses six positions of the interval relative to that margin with three possible findings for each requirement. These 54 cases test the rule. They provide no estimate of CAPE’s benefit.

## Selection among fixed designs

**Primary comparison.** For each new design problem, compare the verified delivery of the design selected using CAPE with that selected using a conventional engineering checklist. Give independent designers or isolated agent sessions the same brief, time, candidates, implementation details, calibration data, tools and evaluation budget. Use a credible checklist covering requirements, failure handling, testing and cost. Match detail and training time. Freeze both treatments and have reviewers check that neither side is deprived of ordinary engineering information.

1. **Sample problems.** Specify the domain, independent design decisions, downstream workers, workload weights and budget regimes. Block assignment by domain and designer experience. Randomize guidance within blocks. Keep both methods represented on each problem without showing either side the other recommendation. Use different designers for different conditions on the same problem. Track repeated designers separately.
2. **Declare eligibility.** Include the incumbent. Before ranking, specify authority, protected histories, retained options, hard resource limits and verification. Use the same eligibility evidence for every method. Reserve independent checks for violations. If no design qualifies, require a safe refusal. Freeze how an invalid recommendation, tie, missing decision or failed installation is handled. Retain the assignment and report fallback delivery separately.
3. **Commit before evaluation.** Record the chosen design, predicted gain over the incumbent, confidence or ties, expected costs and promised capabilities. Freeze forecasts for all candidates when comparing forecast accuracy. Hold back the evaluation cases and their outcomes.
4. **Evaluate every candidate.** Apply the same downstream worker to matched cases under the same operational contract. Check intermediate effects, recovery, later choices and final receipts. Count lost guarantees even when a run happens to finish correctly. Record engineering effort and operating cost separately. A hard violation fails the protection test regardless of mean delivery. Keep selection costs outside the common utility when checking the same-choice bound. If different methods incur different costs for selecting the same design, report the net comparison separately.

### Competing decisions

| Comparator | Rule fixed before the holdout |
| --- | --- |
| Incumbent | Keep the existing design if eligible. |
| Conventional engineering | Choose using the matched checklist. This is the primary comparator for the practical intervention. |
| Carry-forward | Transfer the calibration score for each declared matching cell using only the authorized inputs. Freeze cell matching, weights and the fallback for missing cells. |
| Constrained carry-forward | Project each transferred score onto its feasible interval when that interval can be computed without reserved choices. Use the same calibration data and weights. |
| Zero realization gap | Where the opportunity is known, predict delivery at that ceiling. Check the implied ranking as well as the error in the predicted gap. |

Give each method the same access to any known reserved task descriptors. If the bounds require privileged information, restrict that comparison to an explicitly labeled diagnostic. Count the cost of obtaining the bounds. A delivery-only estimate cannot certify an all-outcomes guarantee. Declare in advance which problems support each comparator and report their coverage.

### What would count as better?

- **Practical benefit.** Estimate the paired difference in verified delivery between recommendations at the agreed budget. Average within each independent design problem before applying population weights. Require the prespecified useful gain, cost limits and safety conditions. A lower cost at equivalent delivery requires its own declared comparison.
- **Selection.** For the [predictable improvement conjecture](../../FORMALISM.md#10-testing-claims), freeze one decision rule per method. Compare how often each selects a highest-scoring eligible design, allowing all true co-winners. A designer given a framework is a different intervention from a frozen numerical predictor. Also report the size of each missed opportunity.
- **Prediction.** Score gain error, direction, choice agreement and regret separately. A correct winner can accompany a poor numerical prediction. Freeze the error metric and the level of aggregation. Averaging errors after grouping can conceal mistakes within a group.

Use the [common decision rules](README.md#making-a-decision). A failed or unauthorized recommendation earns no verified delivery under the primary contract. For regret, include the failure outcome at zero in the common score space when delivery is nonnegative. If there is no eligible design, there is no winner to identify. Report these cases separately with their refusal and failure outcomes. Never discard them silently.

When outcomes are stochastic, selecting the largest observed score can overestimate the best true performance. Use fresh evaluation of the chosen designs for the primary contrast. For example, with simultaneous intervals $[l_i,h_i]$ for all eligible utilities, the regret of selecting $j$ lies between $\max(0,\max_i l_i-h_j)$ and $\max_i h_i-l_j$ on joint coverage. Report unresolved rankings. A realized sample winner alone cannot establish the true winner.

### How much improvement can this comparison reveal?

Estimate forecast error **and** selection regret on a disjoint development sample. By the [bounds in §10](../../FORMALISM.md#10-testing-claims), a comparator can leave ample room for improving estimates and none for improving decisions. Plan a representative sample and, if useful, a separately declared challenge set where simpler rules disagree. Keep both results visible. Decide before collection how to report an unexpectedly easy holdout. Retain the original test and every miss.

## Creating a design

Give independent designers the same starting system, authority, tools, construction budget, deadline and reserved evaluation. Randomize the same guidance treatments. Permit novel compositions. Freeze each submission, its predicted benefit and the complete install procedure before testing. The downstream worker receives the installed interface and an identical neutral brief. Keep worker guidance fixed.

Use one design problem as the unit for paired comparisons. Record competing submissions and all rejected builds. Assign rejected builds zero delivery on their assigned jobs. Measure verified delivery, retained choices, prohibited effects and full costs, including integration. Distinguish a demonstrated new possibility from a previously available possibility that became easier to realize. Blind independent reviewers to treatment and author for any separate novelty or usefulness judgment.

An observed success establishes that the submitted design can achieve that outcome under the tested conditions. An open design space needs independent justification for any claim of global optimality. Report improvement over the common incumbent and checklist, even if regret against an unknown optimum cannot be established.

### If the aim is discovery

Register a separate comparison within creation. Freeze the original designers’ anticipated solution families and a rule for recognizing equivalent solutions. Randomly assign matched designers to two conditions. Give both the same list of families, guidance, safeguards and resources. Require one group to stay within the list. Allow the other to use those families or invent alternatives. Charge exploration and verification in both conditions.

Before evaluation, specify a usefulness threshold against the incumbent and a primary outcome, such as the share of assigned problems yielding a valid solution above that threshold. Count every assignment, including failed or missing submissions. Score validity and usefulness separately. Have blinded reviewers judge novelty relative to the frozen families without seeing either score. Record whether useful solutions fell outside the anticipated families. Compare the groups on the registered outcome to test whether the freedom to invent improves results.

The [adversarial review](../../docs/attribution.md#research-provenance) proposed testing discovery on p. 17 and strengthening the downstream comparison on p. 18.

## Retrospective checks

### 11D · Predicting the gap

The [original transfer test](../../experiments/prediction/11d-transfer/evidence/RESULTS.md) required a one-point reduction in mean absolute gap error over carry-forward and a positive lower interval endpoint. In the joint holdout the fitted model matched 1,584 of 1,728 choices. Only 12 decisions lost attainable delivery, two site and condition combinations repeated in six orders each.

| Gap forecast | Mean absolute error across 12 conditions, points |
| --- | ---: |
| Fitted rule | 1.476 |
| Prespecified carry-forward | 0.347 |
| Always zero, retrospective | 0.174 |

Even a perfect forecast could only improve on carry-forward by 0.347 points. The fitted rule also lost outright. The paired site-resampling interval for carry-forward error minus fitted error was −2.00 to −0.35 points. The original failure stands.

**Additional selection check.** Compare Tandem with Shelter within each of the six family and deadline pairs. In the [recorded order of families and deadlines](../../experiments/prediction/11d-transfer/evidence/RESULTS.md), Tandem’s delivery margins per 576 outcomes were +204, +192, −42, +276, +270 and +6. All three rules selected an observed winner in every pair. Carry-forward subtracts the same gap from both ceilings, so its ranking agrees with zero gap by construction. This subtraction is a ranking index. It can imply negative delivery where delivery is impossible. The error calculation retains the original gap forecast.

These six comparisons reuse the same records and were chosen after reveal. They illustrate the distinction between forecast error and decision value. They are not six independent replications.

#### When the choice cannot change with the deadline

**Retrospective bound.** The fitted rule chose the same equipment at all three deadlines whenever the site, interface and offer order stayed fixed. The controller changed equipment in 111 of the 576 such groups. How well could a predictor do if it had to keep each choice fixed, even with hindsight?

Consider [Bearings, Tandem, site 6, order ABC](../../experiments/prediction/11d-transfer/evidence/README.md#try-one-case). Count receipts across the four weather outcomes at each deadline, from earliest to latest. A scores $(1,1,2)$, B scores $(0,4,4)$ and C scores $(0,2,4)$. The controller scores $(1,4,4)$. Every fixed choice misses at least one of those scores. Across the panel, choosing the closest triple in each group still misses **96 individual scores**. The fitted rule missed 102. A change of equipment can leave a score unchanged.

The original test averages absolute gap errors across twelve conditions of 576 weather outcomes each. Let $V_i(a,b)$ count receipts in group $i$ from equipment $a$ at deadline $b$. Give each group its own best fixed choice. Its maximum contribution is the largest sum across the three deadlines. Summing over groups gives

$$
D_{\mathrm{fixed}}^* = \sum_i \max_a \sum_b V_i(a,b) = 3{,}972.
$$

The controller delivered 4,062 of 6,912. Forecasts and observations use the same attainable score in each condition, so absolute gap error equals absolute delivery error. The sum of absolute condition errors is at least the absolute difference in totals. The mean absolute gap error in percentage points is therefore at least

$$
100\,\frac{4{,}062-3{,}972}{6{,}912} \approx 1.3021.
$$

This bound is attained. Among choices with the largest total, favor the higher score at the earliest deadline where they differ. The resulting predictions never exceed observed delivery in any of the twelve condition totals. Their shortfalls sum to 90, so no errors cancel. This construction minimizes error in the condition averages. Minimizing the number of individual score errors is a separate calculation.

Even this hindsight comparison loses to carry-forward at 0.347 points. The bound applies only to forecasts that score one fixed equipment choice per group through the simulator. A direct gap estimate can do better. The [independent check](../../scripts/architectural_decisions.py) uses the original sites and weather rules. This diagnosis uses the revealed outcomes and leaves the transfer verdict unchanged.

### 11E · Selecting Preview

On [the original workload](../../experiments/prediction/11e-design/evidence/RESULTS.md), Preview delivered 4,840 of 6,912, a gain of 1,295 over Original. The guidance test passed and gain accuracy missed. Ranking by forecast mean delivery using the fitted model, carry-forward or constrained calibration picks Preview in every case. All three have zero observed selection regret. Relative to either simple rule, even perfect selection could add no delivery here. This is one design decision. The original protocol ranked eligible designs by predicted gap.

The [referee report](../../docs/attribution.md#research-provenance) applied [11A’s prespecified zero-gap baseline](../../experiments/prediction/11a-prediction/evidence/FREEZE.md#benchmark-and-predictions) to 11D (p. 10), tested constrained carry-forward in 11E (p. 11) and proposed independent designer comparisons (p. 16). The six paired rankings and the decision bounds are subsequent checks. Run `python3 -B scripts/architectural_decisions.py` for the [reconstruction](../../scripts/architectural_decisions.py). [The Conditions of Optimality](../mathematics/conditions-of-optimality.md) examines what changes with price, workload and scoring rule.
