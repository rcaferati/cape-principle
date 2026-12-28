# Energy and measurement

**Do computational savings translate into physical savings?**

Compare the cost of discovering an improvement with the energy it saves. E05 estimates process CPU energy. E06 and E07B used the same [Qwen2.5-Coder-7B-Instruct revision](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF/tree/13fb94bfda8c8cf22497dc57b78f391a9acb426a) (Q4_K_M) with [llama.cpp](https://github.com/ggml-org/llama.cpp). They integrated the machine’s onboard power readings (SMC `PSTR`) over time, including background activity. E07A reuses E06. E07B tests the prediction on fresh sessions.

Start with [E05 · The Physical Machine](e05-physical-machine/README.md) · [Working starter](../_template/README.md) · [Add a study](../../CONTRIBUTING.md#run-an-experiment)

| Investigation | Question | Outcome | Evidence |
| --- | --- | --- | --- |
| [E05 · The Physical Machine](e05-physical-machine/README.md) | Do fewer comparisons save energy per verified trace? | On one machine, carrying the running maximum used less estimated process CPU energy per verified trace in all 48 pairs. P12 and P13 missed. | Portable subset |
| [E06 · The Intelligent Machine](e06-intelligent-machine/README.md) | Can a model discover a cheaper update and recover its cost? | Across 18 local sessions, 46 of 72 changes verified. P4–P10 missed and P11–P13 remained open. | Portable subset |
| [E07A · Retrospective frontier](e07a-retrospective-frontier/README.md) | Does required repeatability change the leading start under one allowance? | The retrospective analysis reused E06. At 600 J shared, Running and Discover each delivered 14 of 24. | Portable subset |
| [E07B · Prospective frontier](e07b-prospective-frontier/README.md) | Will the 600 J reversal recur with new seeds? | In 18 fresh sessions, 44 of 72 changes verified. Three checks held, four remained open and P1, P2 and P6 missed. | Portable subset |

[How far does a fixed budget go?](../budgets/README.md) · [All questions](../README.md) · [Scope of verification](../README.md#evidence)
