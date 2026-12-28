# Expressive freedom

**Which outcomes do the available operations put within reach?**

Start with the cheapest ordering strategy, then compare reachable sets, exceptions and discovery. For guarantees under faults, follow 10C.

Start with [10A · Interfaces](10a-interfaces/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [10A · Interfaces](10a-interfaces/README.md) | Does mixing operations help? | Combining Move and Swap beat the cheaper single-tool plan on 18,422 of 40,320 eight-card orders. | Full study |
| [10B · Freedom](10b-freedom/README.md) | Which orders fit four actions? | Four actions reached 24,553 orders with Move and 38,710 with Combined. | Full study |
| [X01 · Choice and discovery](x01-choice/README.md) | Can adding a shortcut hinder discovery? | With three reads and two calls, adding AB raised informed coverage from six to seven briefs but lowered mean sequential coverage from six to 4.75 across menu orders. | Full study |
| [X06 · Composition](x06-composition/README.md) | Do more commands reach more states? | Six pair flips reached only eight states because they preserve parity. Four single flips reached all sixteen. | Full study |
| [X07 · Coverage](x07-coverage/README.md) | Do equal success counts preserve the same choices? | All 2,520 layouts tied under uniform demand, yet some exposed entirely different documents at the same budget. | Full study |
| [F03 · The Composition](f03-composition/README.md) | What does one intentional exception cost in an editable grid? | With 512 drawing tokens, fixed repetition, explicit commands and a conditional loop delivered 0, 10 and 210 of 210 exceptional designs. | Portable subset |
| [F13 · The Creative Session](f13-creative-session/README.md) | Does cheaper exploration buy more designs or a finished promotion? | Both paths verified seven alternatives at 3,072 tokens. Only the CLI refined and promoted the chosen design. P4 missed. | Portable subset |

[What stays correct when timing, delivery or ownership changes?](../reliability/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
