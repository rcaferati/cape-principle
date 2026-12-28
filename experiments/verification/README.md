# Verification and maintenance

**What must we check, and where should a safeguard live?**

Start with one shared permission check. Compare assurance cost, maintenance, fault reach and the cost of finding evidence. S06.4 stops at calibration.

S06.1 and S06.2 used 12 and 96 fresh Codex sessions respectively. Each inherited the parent session’s model and reasoning settings. The records do not establish an exact model version. Text measurements used the `o200k_base` encoding in `tiktoken` 1.0.22.

Start with [S04 · Who May Write?](s04-who-may-write/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [S04 · Who May Write?](s04-who-may-write/README.md) | Does a shared permission check reduce work or widen a fault’s reach? | A single shared omission affected 13,068 cases. Each complete design made 282,240 checks with seven writers. | Full study |
| [F02B · The Cost of Assurance](f02b-cost-of-assurance/README.md) | Can scoped preparation and a deferred preview shorten review while retaining evidence? | At 32 screens preflight inspected 27 full records instead of 6,410. Both variants still made three full post-edit observations per edit. | Portable subset |
| [S06.1 · The Maintenance Task](s06-1-maintenance/README.md) | Can coding agents maintain distributed checks as well as one guard? | All 12 initial proposals passed unchanged after one preview each. The comparison with grouped edits was retrospective. | Portable subset |
| [S06.2 · The Cost of Interacting Effects](s06-2-interacting-effects/README.md) | Do extra writers or fewer previews change the advantage of a guard? | All 96 submissions passed. Shorter edits with a shared guard did not raise the observed pass rate. | Portable subset |
| [S06.3 · The Cost of Distinct Decisions](s06-3-distinct-decisions/README.md) | Does verification depend on policy count, placement or trust? | A search over 1,925 assignments and 512 preview subsets per assignment showed how auditing the guard could erase its preview advantage. | Full study |
| [S06.4 · The Cost of Finding the Right Evidence](s06-4-finding-evidence/README.md) | Can agents find the best evidence when preview menus or layouts change? | Calibration only. The 18 calibration cases can be checked. None of the proposed 72 behavioral sessions ran. | Portable subset |
| [S07 · The Cost of Operational Guarantees](s07-cost-of-operational-guarantees/README.md) | Can a compiler prevent an effect and also reject a stale decision? | Across 36 compiler probes, all three languages admitted a stale authorization. Runtime guards caught it. | Full study |
| [S12 · The Local Change](s12-local-change/README.md) | How many facts prove a delayed cache check safe? | With five writers, changing private routes to shared routes raised the minimum safety proof from one fact to five. | Full study |
| [S13 · The Breaking Point](s13-breaking-point/README.md) | What does it cost to find a short proof? | With five coupled writers the worst case needed ten questions. The analysis reused S12 verdicts. | Full study |
| [S14 · The Containment](s14-containment/README.md) | How does a shared guard affect fault reach and review cost? | On the same 121-node cascade, a faulty local rule caused one forbidden write. A faulty shared rule caused 121. | Full study |

[What happens when several writers or rules interact?](../coordination/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
