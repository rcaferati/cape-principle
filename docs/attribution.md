# Research credits

Rafael Caferati and CAPE contributors developed *The CAPE Principle for Agentic Systems*. CAPE brings several questions into one design comparison. Which choices does the user retain? Which can the agent guarantee with the evidence and resources available at commitment? What does it actually deliver?

<a id="ideas-we-build-on"></a>

## Intellectual precedents

- **Agent and environment.** [Simon](https://stanford.edu/~knutson/jdm/simon56.pdf#page=2) studied how environmental structure shapes rational choice under limits. [Russell and Subramanian](https://arxiv.org/abs/cs/9505103) assessed programs executable on a given architecture. CAPE compares [attainable performance with delivery by a specified agent](../FORMALISM.md#2-the-two-scores).
- **Control and creativity.** Klyubin, Polani and Nehaniv introduced [empowerment](https://uhra.herts.ac.uk/id/eprint/282/1/901241.pdf) as a measure of the influence an agent can exert on its future observations. Guckelsberger, Salge, Saunders and Colton modeled [how creative agents can support or impede one another](https://www.computationalcreativity.net/iccc2016/wp-content/uploads/2016/01/Supportive-and-Antagonistic-Behaviour-in-Distributed-Computational-Creativity.pdf). CAPE's [counts of reachable outcomes](../research/concepts/README.md#empowerment-and-authorized-choice) depend on the task, budget and required guarantees. They do not measure creative merit.
- **Deferred choice.** [Kreps](https://doi.org/10.2307/1910406) studied preferences over menus for later choice. [Elango and colleagues](https://arxiv.org/abs/2502.06623) kept multiple destinations reachable along a shared trajectory. In [CAPE's preparation test](../research/mathematics/future-freedom.md), the user may still be deciding which outcome to request.
- **Interfaces and context.** In [SWE-agent, Table 3](https://arxiv.org/pdf/2405.15793#page=6), Yang and colleagues varied search, editing, file views and context while using the same underlying model. [CAFE(S)](https://research.google/pubs/cafes-your-agent-is-only-as-good-as-its-context/) describes how to assess the context assembled for an agent. CAPE also asks which actions the agent can take with that information and which effects it can predict.

## Mathematical connections

| Prior work | Where it enters the comparison |
| --- | --- |
| [Hartley (1928)](https://doi.org/10.1002/j.1538-7305.1928.tb01236.x) | [D7](../FORMALISM.md#3-freedom-and-prediction) takes the base-two logarithm of the number of possible values of a specified effect, regardless of their probabilities. |
| [Smyth (1978)](https://doi.org/10.1016/0022-0000%2878%2990048-X) | The [restricted converse to T2](../research/mathematics/guarantee-preservation.md#the-restricted-converse) compares families of trace sets using the Smyth preorder. |
| [Witsenhausen (1976)](https://doi.org/10.1109/TIT.1976.1055607) | [Reconstructing every history](../research/mathematics/advance-promises.md#the-sharp-bound) uses side information available to both parties by the read limit. CAPE separately counts promises justified at handoff. |
| [Pawlak (1982), §2.1](https://bcpw.bg.pw.edu.pl/Content/1721/PDF/PawlakOriginal.pdf#page=2) | The [advance assurance score](../FORMALISM.md#promising-a-choice-before-inspection) measures the probability of the lower approximation of the histories retaining every choice. |
| [Kakade and Langford (2002), Lemma 6.1](https://people.eecs.berkeley.edu/~pabbeel/cs287-fa09/readings/KakadeLangford-icml2002.pdf) | [T8](../FORMALISM.md#7-the-realization-gap) uses a finite-horizon performance difference identity and specifies when a restricted controller can attain the continuation values. |
| [Blackwell (1953)](https://doi.org/10.1214/aoms/1177729032) | Comparing experiments by their value for decisions provides context for [the value of a free check](../FORMALISM.md#value-of-a-free-check) under a fixed objective. |
| [Nisan and Szegedy (1994), Theorem 1.3](https://doi.org/10.1007/BF01263419) | The degree of the verdict polynomial gives a lower bound on the [worst-case number of inspection questions](../research/mathematics/decision-cost.md#why-the-bounds-are-exact). |
| [Elmachtoub and Grigas](https://arxiv.org/abs/1710.08005) | Their work evaluates forecasts by the decisions they induce. [11E](../research/mathematics/conditions-of-optimality.md#what-prediction-buys) separates forecast error from the loss incurred by choosing a design. |
| [Hoeffding (1963), Theorem 2](https://doi.org/10.1080/01621459.1963.10500830) | The [proposed prevalence test](../research/methodology/environmental-effects.md#a-conservative-test-for-noisy-scores) applies the bounded-mean inequality within cases and across sampled cases. |

<a id="where-the-evidence-comes-from"></a>

## Research provenance

The [research index](../research/README.md) identifies the runnable studies. In [11D](../experiments/prediction/11d-transfer/evidence/DESIGN.md) and [11E](../experiments/prediction/11e-design/evidence/DESIGN.md), separating controller authorship from forecasting was part of the study design. The frozen records describe the procedure and its limits.

Three private reviews by AI agents informed the follow-up work. Page references identify the source of a proposal. These reviews were part of development and carry no claim of academic peer review or independent experimental replication.

- **Assessment** — *An independent assessment of CAPE* proposed the [parity comparison](../research/mathematics/future-freedom.md#what-can-the-reader-promise-before-the-first-read) on p. 2 and examined [A4 and 10D](../research/methodology/environmental-effects.md#retrospective-checks) on p. 5.
- **Referee report** — *CAPE and the value of keeping choices open* proposed the [restricted converse](../research/mathematics/guarantee-preservation.md#the-restricted-converse), [path comparison](../research/mathematics/predicting-the-path.md) and [advance bound](../research/mathematics/advance-promises.md#evidence-and-scope) on pp. 5–7. Its subsequent analyses informed the [11E controls](../research/mathematics/conditions-of-optimality.md#evidence-and-limits) and [three research protocols](../research/methodology/README.md).
- **Adversarial review** — *An adversarial review of CAPE* proposed the [one-call and noisy choice examples](../research/mathematics/guarantee-preservation.md#when-every-guarantee-survives-and-delivery-falls) on p. 3 and the [necessity of each minimal test](../research/mathematics/guarantee-preservation.md#can-any-minimal-test-be-omitted) on p. 4.

The same adversarial review proposed [drawing a schedule per job](../research/methodology/job-schedules.md) on p. 6, [comparing two bookbinding designs](../research/methodology/bookbinding.md) on p. 7 and [varying demand for newly reachable orders](../research/methodology/workload-mix.md) on p. 8. Its [forecast comparison](../research/methodology/album-forecasts.md) on pp. 9–10 and accompanying calculations supplied the extra album identifiers, alternative forecasts and sensitivity tests. The review’s `forecast_audit.py` defines the Share forecast alongside Shortfall. CAPE’s checks reconstruct these comparisons from the original records and specifications.

The review revisited [13A’s paired decisions](../research/methodology/guide-efficacy.md#can-the-worker-distinguish-two-nearby-tasks) and proposed a permissions-and-cost filter on p. 11. Its suggestions on pp. 17–18 informed the [discovery comparison](../research/methodology/architectural-decisions.md#if-the-aim-is-discovery), [design controls](../research/methodology/architectural-decisions.md#shared-evaluation-contract) and [guide comparators](../research/methodology/guide-efficacy.md#six-conditions). Its [precision example](../research/methodology/environmental-effects.md#can-the-proposed-test-resolve-the-question) on p. 19 motivates testing what a proposed interval can resolve before collection.

The linked analyses distinguish the original forecasts, the reviewers’ deductions and CAPE’s subsequent constructions. An independent calculation can check a result on the same records. It adds no new observations.

## Software, data and artwork

The [reuse terms](../LICENSE.md) distinguish the agent guide, original datasets, writing and software. The README illustrations come from the CAPE design artwork. The demonstrations draw their graphics locally and [The Conductor](../demonstrations/conductor/README.md) synthesizes its audio in the browser.

The [field notes](../research/field-notes/studies.md) link observations to their [experiment entries](../experiments/README.md). For selected data, the scope note identifies the retained fields, exclusions and permitted inference. Live sessions and private inputs remain outside this collection. The [recognition replay](../experiments/agents/10e-1-recognition/recognition/README.md) and [archived trials in The Same Agent](../demonstrations/same-agent/ARCHIVE.md) use derived observations. Replaying these records checks the calculations without generating new model responses.
