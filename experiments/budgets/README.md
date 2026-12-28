# Resource budgets

**How far does a fixed budget go?**

Start at 02 with eight inspections. Change the cost curve, the agent or the split of investment. Count the whole session when approval is the goal.

Start with [02 · Cost of managing the interface](02-budget/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [02 · Cost of managing the interface](02-budget/README.md) | How many tasks can eight inspections guarantee? | Automatic preservation of four settings raised guaranteed coverage from four to eight of eight tasks. | Full study |
| [03 · Overhead](03-overhead/README.md) | Does reading more titles change incidental work? | The original 12,276 reads returned the requested strings. The anonymous replay checks the overhead. Mean extra row scans doubled from 28 to 56 when the selection grew from four titles to eight. | Portable subset |
| [04 · Scaling](04-scaling/README.md) | How much budget covers the same 120 objectives? | For the same 120 objectives the constant and quadratic examples required 130 and 1,560 units respectively. | Full study |
| [05 · Crossover](05-crossover/README.md) | Can the slower planner deliver more at 50 units? | At 50 units the slower planner with the cheaper interface reached 40 objectives against 20. | Full study |
| [06 · Upgrades](06-upgrades/README.md) | Can an interface change exceed the benefit of free search? | At 50 units, preserving 60% of settings added eight objectives. Cheaper search alone could add at most five. | Full study |
| [07 · Interaction](07-interaction/README.md) | Do joint gains multiply? | At 50 units, the original covered 17 packet sizes. The agent alone reached 20 with 60% less search, the interface alone reached 47 with 99% of settings preserved and both together reached 100. At 60% preservation, the same four counts were 17, 20, 25 and 30. | Full study |
| [08 · Allocation](08-allocation/README.md) | How should 36 investment credits be split? | The best split of the 36 credits changed with the runtime budget. | Full study |
| [F10 · The Design Session](f10-design-session/README.md) | Does charging the whole session change what reaches approval? | At 512 shared tokens field edits promoted none of 288 cases and the prepared choice helper promoted all 288. Two predictions missed. | Portable subset |

[Do computational savings translate into physical savings?](../energy/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
