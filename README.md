# ![The CAPE Principle for Agentic Systems · Creative Agency, Predictable Execution](docs/readme/cape.png)

*On the Architecture of Effective Intelligence*

**CAPE is a framework of thought for understanding how the architecture of an environment shapes what intelligence can accomplish, and for designing environments that enable intelligence to operate more effectively.**

Whether you are designing an **agent architecture**, an **agentic workflow**, an **agent harness**, a **programming language**, an **MCP server**, an **API** or a **command-line tool**, you are making decisions about what intelligence can express, what it must manage and what it can predict about the consequences of its actions.

CAPE distinguishes what an agent can express, what it can reliably accomplish within its available resources and what it actually delivers.

> **To design an interface is to shape the conditions under which intelligence can be exercised.**

*Although rooted in mathematical thought and artificial intelligence, CAPE explores how the environment shapes the expression of intelligence in all its forms and at the edges of its potential.*

[Using CAPE](#using-cape) · [AGENTS.md](AGENTS.md) · [The conclusions](#the-conclusions) · [Eight demonstrations](#eight-demonstrations) · [Experiments](experiments/README.md) · [Contribute](#contribute)

## Using CAPE

Use CAPE to design the environment an agent works in, investigate a limitation or test a change. Start with the question that matters to your project.

[Choose a recipe](recipes/README.md) to work through a decision, test the advice and see when it changes.

For general guidance, [**AGENTS.md**](AGENTS.md) stands alone. When a task calls for specific CAPE conclusions, give the agent the [conclusions and their limits](skills/cape/references/conclusions.md) or the complete [CAPE skill](skills/cape/SKILL.md). If you use the skill, keep the whole `skills/cape/` folder together, including `references/`.

<table role="presentation">
<tr>
<td width="25%" rowspan="2" valign="middle"><img src="docs/readme/guide-diagnose.png" width="100%" alt="Magnifying glass"></td>
<td width="50%" valign="middle"><strong>Diagnose a limitation</strong></td>
<td align="right" valign="middle"><sub>Creative tools</sub></td>
</tr>
<tr>
<td colspan="2">

Three posters differ only in color. Use the [three layers of freedom](REFERENCE.md#three-layers-of-freedom) to investigate why before requesting another draft.

> *Which CAPE conclusions could explain the repetition? Check what the tool allowed, what fit the budget and what you actually tried. Show the evidence.*

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="25%" rowspan="2" valign="middle"><img src="docs/readme/guide-improve.png" width="100%" alt="Compass"></td>
<td width="50%" valign="middle"><strong>Improve a workflow</strong></td>
<td align="right" valign="middle"><sub>APIs</sub></td>
</tr>
<tr>
<td colspan="2">

Identify repeated work. Try one reversible change and [compare the results](REFERENCE.md#evaluate-a-change) with the original, including any choices you lost.

> *Review our API through the lens of CAPE Conclusion 14, The Architecture of Capacity. What demands are we placing on intelligence that the environment itself could eliminate?*

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="25%" rowspan="2" valign="middle"><img src="docs/readme/guide-adapt.png" width="100%" alt="Notebook and pencil"></td>
<td width="50%" valign="middle"><strong>Adapt CAPE to your project</strong></td>
<td align="right" valign="middle"><sub>Agentic workflow</sub></td>
</tr>
<tr>
<td colspan="2">

Select the [conclusions](research/conclusions/README.md#conclusions) that matter here. Put the checks in your project’s AGENTS.md or a CAPE.md you give to the agent.

> *Review CAPE’s conclusions and identify which ones are relevant to our agentic workflow. Translate them into actionable guidance for our project’s AGENTS.md.*

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="25%" rowspan="2" valign="middle"><img src="docs/readme/guide-compare.png" width="100%" alt="Balance scale"></td>
<td width="50%" valign="middle"><strong>Compare two architectures</strong></td>
<td align="right" valign="middle"><sub>MCP servers</sub></td>
</tr>
<tr>
<td colspan="2">

Compare two servers with the [same agent, objective and budget](REFERENCE.md#test-the-advice). Include the cost of checking and undoing the change.

> *Given the same agent, objectives and resources, use the CAPE framework of thought to compare these two MCP servers. Which would you recommend, on what evidence, and under what conditions would you reconsider?*

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="25%" rowspan="2" valign="middle"><img src="docs/readme/guide-start.png" width="100%" alt="Paper plane"></td>
<td width="50%" valign="middle"><strong>Start a project</strong></td>
<td align="right" valign="middle"><sub>Programming language</sub></td>
</tr>
<tr>
<td colspan="2">

Give your agent [**AGENTS.md**](AGENTS.md), the [conclusions and their limits](skills/cape/references/conclusions.md) and the task. Specify the outcome, the limits of the agent’s authority and the evidence you need.

> *Given the objectives of our programming language, identify the most relevant CAPE conclusions and create a CAPE.md to guide architectural decisions, establish verifiable criteria for success and preserve possibilities we have yet to anticipate.*

</td>
</tr>
</table>

CAPE gives engineers a [shared vocabulary](./research/concepts/README.md) for identifying constraints, [mathematical tools](./FORMALISM.md) for reasoning about possibilities and guarantees, and [experimental methods](./research/methodology/README.md) for testing the consequences of architectural decisions.

---

**How effectively these principles can be translated into guidance for intelligent agents remains an open empirical question.** We invite the community to [investigate it](CONTRIBUTING.md#run-an-experiment), [challenge our approach](CONTRIBUTING.md#challenge-a-claim) and [develop better ways](CONTRIBUTING.md#improve-the-guide-or-reference) of putting CAPE into practice.

<sub>*[Three earlier Qwen pilots](research/field-notes/studies.md#cape-13--testing-the-guide) fell short of their predicted improvement. The current guide remains to be evaluated.*</sub>

## Our two foundations

<a id="the-effective-intelligence-hypothesis"></a>

**The Effective Intelligence Hypothesis**

> **The effective intelligence of an agent is strongly shaped by the architecture of the environment in which it operates.**

<a id="the-cape-principle"></a>

**The CAPE Principle**

> **Maximize expressive freedom. Minimize uncertainty about the consequences of actions.**

**Creative Agency** gives an agent the freedom to devise and combine solutions beyond those the designer anticipated. **Predictable Execution** lets the agent anticipate the consequences that matter before it acts, including what will remain untouched.

In [The Same Agent](demonstrations/same-agent/README.md), we changed only the order in which a scripted planner saw the same twelve operations. Across 864 paired presentations at eight planning units, the planner verified **65 deliveries in grouped order and 189 in interleaved order**. At forty units, both layouts reached the same ceiling of 552.

![Verified deliveries out of 864 for each layout. At eight planning units, grouped order delivered 65 and interleaved order delivered 189. At forty units, each delivered 552.](docs/readme/verified-deliveries.png)

## The four fundamental specifications

<table>
  <thead>
    <tr><th scope="col" width="156">Specification</th><th scope="col">What to record</th></tr>
  </thead>
  <tbody>
    <tr>
      <td nowrap="nowrap"><img src="docs/readme/objective.png" width="28" height="28" align="absmiddle" alt=""> <strong>Objective</strong></td>
      <td>The outcome, the criteria for success and the limits of the agent’s authority.</td>
    </tr>
    <tr>
      <td nowrap="nowrap"><img src="docs/readme/environment.png" width="28" height="28" align="absmiddle" alt=""> <strong>Environment</strong></td>
      <td>The available actions, their effects and what the agent can observe before each decision.</td>
    </tr>
    <tr>
      <td nowrap="nowrap"><img src="docs/readme/resources.png" width="28" height="28" align="absmiddle" alt=""> <strong>Resources</strong></td>
      <td>How much of each resource is available, what each strategy requires and which activities share the same limit.</td>
    </tr>
    <tr>
      <td nowrap="nowrap"><img src="docs/readme/agent.png" width="28" height="28" align="absmiddle" alt=""> <strong>Agent</strong></td>
      <td>How the agent selects and executes a strategy using the available evidence.</td>
    </tr>
  </tbody>
</table>

## The operational synthesis

<table role="presentation">
<tr>
<td valign="top">

**Preserve the information necessary to choose and the freedom necessary to act while minimizing their combined cost.**

> *Agency is the power of intelligence to determine which possibilities collapse into reality.*

[12 · The Anatomy of Agency](research/conclusions/12-choosing-and-acting.md)

</td>
<td width="32%" valign="middle"><a href="research/conclusions/12-choosing-and-acting.md"><img src="docs/readme/plate-agency.png" width="100%" alt="Read Conclusion 12"></a></td>
</tr>
</table>

## The conclusions

The numbers follow the [index of research questions](research/conclusions/README.md). **12** appears [above](#the-operational-synthesis) because it brings the other conclusions together. Each question below opens the full argument, its evidence and its limits.

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/01-optimal-interfaces.md"><img src="docs/readme/plate-pattern-foundry.png" width="100%" alt="Read Conclusion 01"></a></td>
<td valign="top">

### 01 · The Relativity of Optimality

The optimality of an interface lies in the relationship between what it makes possible and what intelligence seeks to accomplish.

> *The value of an instrument is inseparable from the purpose it serves and the intelligence that wields it.*

[What makes one tool better for a particular brief?](research/conclusions/01-optimal-interfaces.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/02-future-freedom.md"><img src="docs/readme/plate-last-cut.png" width="100%" alt="Read Conclusion 02"></a></td>
<td valign="top">

### 02 · The Price of Freedom

Freedom can be consumed by the very actions through which it is exercised.

> *The cost of exercising one freedom includes the opportunities it diminishes and the possibilities it extinguishes.*

[Which choices must survive today’s action?](research/conclusions/02-future-freedom.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/03-better-representations.md"><img src="docs/readme/plate-memory.png" width="100%" alt="Read Conclusion 03"></a></td>
<td valign="top">

### 03 · The Intelligence of Forgetting

Intelligence can simplify future decisions by understanding what it must remember and what it can safely forget.

> *Remembering enough to make a choice can mean forgetting too much to preserve the freedom to choose.*

[When is it worth learning what to keep?](research/conclusions/03-better-representations.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/04-expressive-and-operational-complexity.md"><img src="docs/readme/plate-printing-house.png" width="100%" alt="Read Conclusion 04"></a></td>
<td valign="top">

### 04 · The Power and Burden of Complexity

Maximize the freedom of intelligence to express complexity while minimizing the burden required to manage it.

> *The value of a language lies in the relationship between the complexity it allows intelligence to express and the complexity it requires intelligence to manage.*

[Can one comparison per arrival govern exponentially many sequences?](research/conclusions/04-expressive-and-operational-complexity.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/05-sufficient-information.md"><img src="docs/readme/plate-observatory.png" width="100%" alt="Read Conclusion 05"></a></td>
<td valign="top">

### 05 · The Freedom to Remain Uncertain

What intelligence needs to know before it acts depends on what its environment can guarantee.

> *We can remain uncertain about the world while being certain about what to do next.*

[When is it safe to retry after a lost reply?](research/conclusions/05-sufficient-information.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/06-correctness-and-history.md"><img src="docs/readme/plate-search-desk.png" width="100%" alt="Read Conclusion 06"></a></td>
<td valign="top">

### 06 · The Integrity of the Path

The correctness of an action can depend as much on what it preserves as on what it accomplishes.

> *What unfolds between two states can be as consequential as the states themselves.*

[Can a correct result conceal a broken promise?](research/conclusions/06-correctness-and-history.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/07-timing-of-information.md"><img src="docs/readme/plate-timing.png" width="100%" alt="Read Conclusion 07"></a></td>
<td valign="top">

### 07 · The Timing of Information

The value of information for a decision depends on the freedom that remains at the moment it becomes available.

> *An intelligence can become certain of the right choice at the very moment it loses the freedom to make it.*

[When does a preview outperform a retry?](research/conclusions/07-timing-of-information.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/08-concentration-of-responsibility.md"><img src="docs/readme/plate-shared-rule.png" width="100%" alt="Read Conclusion 08"></a></td>
<td valign="top">

### 08 · The Duality of a Shared Rule

Centralizing a rule can reduce the burden of maintaining it while extending the reach of a single mistake.

> *The same dependency that amplifies the benefits of a correction can amplify the consequences of a mistake.*

[How far can a missing permission check reach?](research/conclusions/08-concentration-of-responsibility.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/09-architecture-of-expression.md"><img src="docs/readme/plate-expression.png" width="100%" alt="Read Conclusion 09"></a></td>
<td valign="top">

### 09 · The Architecture of Expression

An abstraction should reduce operational complexity without reducing expressive freedom.

> *Make repetition unnecessary without making uniformity compulsory. The extraordinary must remain possible even when the ordinary becomes effortless.*

[How often must an agent express the same decision?](research/conclusions/09-architecture-of-expression.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/10-limits-of-computation.md"><img src="docs/readme/plate-possibility.png" width="100%" alt="Read Conclusion 10"></a></td>
<td valign="top">

### 10 · The Architecture of Possibility

Improving the environment in which intelligence operates can produce gains that no increase in its computational capacity could ever reproduce.

> *What appears to be a limitation of intelligence may be a limitation of the world in which it operates.*

[When can a change in architecture do what more computation cannot?](research/conclusions/10-limits-of-computation.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/11-efficiency-and-effective-intelligence.md"><img src="docs/readme/plate-same-agent.png" width="100%" alt="Read Conclusion 11"></a></td>
<td valign="top">

### 11 · The Purpose of Efficiency

The deeper value of efficiency lies in the freedom it can give intelligence to allocate itself.

> *To needlessly occupy intelligence is to diminish its freedom to choose how best to serve its set purpose.*

[When does saving effort expand the freedom to choose?](research/conclusions/11-efficiency-and-effective-intelligence.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/13-intentional-variation-and-creative-freedom.md"><img src="docs/readme/plate-conductor.png" width="100%" alt="Read Conclusion 13"></a></td>
<td valign="top">

### 13 · The Direction of Predictability

The creative value of predictability lies in what it enables intelligence to change without disturbing what it chooses to preserve.

> *The predictability of what will remain unchanged can give intelligence the freedom to discover that which was never imagined to be possible.*

[Which differences should the creator control?](research/conclusions/13-intentional-variation-and-creative-freedom.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/14-computational-value-of-environmental-architecture.md"><img src="docs/readme/plate-capacity.png" width="100%" alt="Read Conclusion 14"></a></td>
<td valign="top">

### 14 · The Architecture of Capacity

Improving the architecture of an environment can be computationally equivalent to increasing the reasoning capacity of the agent operating within it.

> *An environment can place a solution beyond the reach of intelligence by imposing demands the problem itself never made real.*

<sub>Managing the environment and pursuing the objective must draw on the same limited budget. For a fixed strategy, equivalence means the same objectives are guaranteed under either change.</sub>

[When can improving an environment equal increasing an agent’s resources?](research/conclusions/14-computational-value-of-environmental-architecture.md)

</td>
</tr>
</table>

<table role="presentation">
<tr>
<td width="24%" valign="top"><br><a href="research/conclusions/15-reasoning-sufficiency.md"><img src="docs/readme/plate-shortest-crossing.png" width="100%" alt="Read Conclusion 15"></a></td>
<td valign="top">

### 15 · The Measure of Enough

Intelligence is exercised both in solving a problem and in judging what it means to have solved it.

> *Intelligence can be certain it has met every condition it set for success and still fall short of its set purpose.*

[When has intelligence established enough to justify its decision?](research/conclusions/15-reasoning-sufficiency.md)

</td>
</tr>
</table>

Explore the [full concept catalogue](research/concepts/README.md) for related ideas, counterexamples and original formulations.

## The philosophical aspiration

![The purpose of an intelligent environment is to improve intelligence's ability to allocate itself.](docs/readme/aspiration.png)

## How predictable execution expanded creative choice

In [The Conductor](demonstrations/conductor/README.md), a composer changes the whole ensemble, restores the original bass and gives the strings a different part. Under arrival order, a late ensemble command overwrites both exceptions.

![In the delivery shown, a late ensemble command produces 111111. Arrival order gives the requested 111012 in two of six orders. Submission order gives it in all six.](docs/readme/conductor.png)

The composer’s two exceptions survived **two of six** delivery orders. Restoring submission order protected them in **all six**.

With ensemble commands and three operations per target, the same 1,155 arrangements were possible under either rule. Restoring submission order for free raised the number an ideal planner could guarantee from **696 to 1,155**. All 459 additional choices combine a shared change with deliberate exceptions.

[Charging one operation for ordering](demonstrations/conductor/README.md#sensitivity--what-if-predictable-execution-has-a-price) changed the result. Mandatory ordering left 210 guaranteed arrangements. Optional ordering preserved all 696 and added 54, bringing the total to 750.

## Eight demonstrations

Each demonstration includes predictions, results and independent checks. [Browse all 23 views](demonstrations/README.md) or [build your own](CONTRIBUTING.md#build-a-demonstration).

<table>
  <tr>
    <td width="16%"><a href="demonstrations/search-desk/README.md"><img src="docs/readme/plate-search-desk.png" width="124" alt="The Search Desk"></a></td>
    <td width="34%"><strong><a href="demonstrations/search-desk/README.md">The Search Desk</a></strong><br>Side effects hidden by a correct final screen</td>
    <td width="16%"><a href="demonstrations/pattern-foundry/README.md"><img src="docs/readme/plate-pattern-foundry.png" width="124" alt="Pattern Foundry"></a></td>
    <td width="34%"><strong><a href="demonstrations/pattern-foundry/README.md">Pattern Foundry</a></strong><br>How the creative brief changes which tool offers more choices</td>
  </tr>
  <tr>
    <td width="16%"><a href="demonstrations/conductor/README.md"><img src="docs/readme/plate-conductor.png" width="124" alt="The Conductor"></a></td>
    <td width="34%"><strong><a href="demonstrations/conductor/README.md">The Conductor</a></strong><br>The effect of execution order on reliable choice</td>
    <td width="16%"><a href="demonstrations/observatory/README.md"><img src="docs/readme/plate-observatory.png" width="124" alt="The Observatory"></a></td>
    <td width="34%"><strong><a href="demonstrations/observatory/README.md">The Observatory</a></strong><br>The value of information when a schedule can still change</td>
  </tr>
  <tr>
    <td width="16%"><a href="demonstrations/last-cut/README.md"><img src="docs/readme/plate-last-cut.png" width="124" alt="The Last Cut"></a></td>
    <td width="34%"><strong><a href="demonstrations/last-cut/README.md">The Last Cut</a></strong><br>How present decisions consume future options</td>
    <td width="16%"><a href="demonstrations/printing-house/README.md"><img src="docs/readme/plate-printing-house.png" width="124" alt="The Printing House"></a></td>
    <td width="34%"><strong><a href="demonstrations/printing-house/README.md">The Printing House</a></strong><br>The complexity a tool offers and the complexity it requires</td>
  </tr>
  <tr>
    <td width="16%"><a href="demonstrations/shortest-crossing/README.md"><img src="docs/readme/plate-shortest-crossing.png" width="124" alt="The Shortest Crossing"></a></td>
    <td width="34%"><strong><a href="demonstrations/shortest-crossing/README.md">The Shortest Crossing</a></strong><br>When the available evidence justifies ending a search</td>
    <td width="16%"><a href="demonstrations/same-agent/README.md"><img src="docs/readme/plate-same-agent.png" width="124" alt="The Same Agent"></a></td>
    <td width="34%"><strong><a href="demonstrations/same-agent/README.md">The Same Agent</a></strong><br>How presentation order affects delivery under a fixed budget</td>
  </tr>
</table>

## Verify the evidence

The [experiment index](experiments/README.md) groups 89 investigations by question. Readers can examine 49 full studies, check selected results from 38 others and inspect two incomplete comparisons. The [evidence review](research/conclusions/evidence.md) connects each claim to its assumptions and results. The [adversarial review](docs/series/adversarial/REVIEW.md) records counterexamples.

Run the repository checks and offline replay from the repository root with Node.js 24.2+ and Python 3.10+ available as `python3`.

```sh
node scripts/check.mjs
node scripts/replay.mjs
```

[The CAPE Reference](REFERENCE.md) · [Mathematical formalism](FORMALISM.md) · [Experiments](experiments/README.md) · [Research](research/README.md)

## Contribute

<a id="the-spirit-of-evolution"></a>

**The research may expand indefinitely. The core should remain as small as possible.**

A single counterexample can improve CAPE. Pick a claim you care about.

| How to contribute | Start here |
| --- | --- |
| [Share a recipe](CONTRIBUTING.md#contribute-a-recipe) | Describe a recurring decision, a check and a case that changes the advice. An issue is enough. |
| [Build a demonstration](CONTRIBUTING.md#build-a-demonstration) | Give readers a choice and let them see its consequences. [Try the interactive starter](demonstrations/_template/README.md). |
| [Run an experiment](CONTRIBUTING.md#run-an-experiment) | Test a prediction or replicate a result. [Copy the working study](experiments/_template/README.md). |
| [Challenge a claim](CONTRIBUTING.md#challenge-a-claim) | Show where a conclusion breaks. An issue with a small example is enough. |
| [Propose a conclusion](CONTRIBUTING.md#propose-a-conclusion) | Show how the same question arises across studies and where the answer changes. |
| [Improve the guide or reference](CONTRIBUTING.md#improve-the-guide-or-reference) | Show which decision changes when the guidance improves. |

[Contribution guide](CONTRIBUTING.md) · [Review rules and appeals](docs/GOVERNANCE.md)

## Reuse and credit

You can copy and adapt [AGENTS.md](AGENTS.md) without attribution. The guide and original datasets use CC0 1.0, the writing uses CC BY 4.0 and the software uses MIT. See the [license terms and attribution example](LICENSE.md) and [research credits](docs/attribution.md).

![](docs/readme/closing-mark.png)
