# Contributing to CAPE

**A single counterexample can improve CAPE.** You can start with an issue, a working example or a pull request.

| What you want to do | Where to start |
| --- | --- |
| Help someone make a recurring decision | [Contribute a recipe](#contribute-a-recipe) |
| Let someone try an idea | [Build a demonstration](#build-a-demonstration) |
| Test a prediction or replicate a result | [Run an experiment](#run-an-experiment) |
| Show where a claim fails | [Challenge a claim](#challenge-a-claim) |
| Connect findings across studies | [Propose a conclusion](#propose-a-conclusion) |
| Change what an agent or reader does | [Improve the guide or reference](#improve-the-guide-or-reference) |

## Contribute a recipe

[Share a recipe idea](https://github.com/rcaferati/cape-principle/issues/new?template=recipe.md) on GitHub or [read the questions offline](.github/ISSUE_TEMPLATE/recipe.md). Describe the decision, a check and a case that changes the answer. Replace real records with a small synthetic example. An issue alone is welcome. You can also go straight to a pull request.

1. Check the [recipe index](recipes/README.md). If an existing recipe answers the question, improve its example or add a boundary case there.
2. For a new decision, copy the starter from the repository root. Replace `compare-drafts` with an unused name.

   ```sh
   mkdir recipes/compare-drafts && cp -R recipes/_template/. recipes/compare-drafts/
   ```

3. Write a [request someone can copy](recipes/FORMAT.md#write-a-request-readers-can-reuse). Name CAPE or a relevant conclusion and show how it changes the decision or check. Ask for a recommendation, evidence and a reason to reconsider. Tell readers what to supply with their brief.
4. Replace the starter instructions in `RECIPE.md`, keep its sections and foundations, and fill in `recipe.json`. Link each chapter by its full numbered title in metadata order, as in [Restore creative freedom](recipes/restore-creative-freedom/RECIPE.md#why-these-conclusions). Show how each changes a decision or check. Include an apparent success that fails the brief and a condition that changes the advice.
5. Give someone only the quoted request and an unfamiliar brief. Ask what choice they would protect, what fits the budget, which evidence matters and when they would do something else. Then have them try the full recipe by hand. Include their result and any limitations in the pull request.
6. Add one row to the table in [recipes/README.md](recipes/README.md). Describe the objective in the first cell. In the second, link the exact title to `compare-drafts/RECIPE.md`. Put any separate examples under `examples/`, list them in the metadata and link them in the recipe. The [terms](LICENSE.md#recipes-and-briefs) follow each part.
7. With [Node.js 24.2+](#checking-the-work), run `node --test scripts/recipes.test.mjs`. [Rebuild the CAPE agent skill](#cape-agent-skill) in a fresh folder. Compare it with `skills/cape/`, bring the reviewed changes back and include them in the same pull request.
8. Run `node scripts/skill.mjs`, `node --test scripts/skill.test.mjs` and `node scripts/check.mjs`. These checks cover structure and consistency. The reader exercise tests whether the advice helps someone reach a decision.

Review text, links and fixtures for private details and unintended instructions. Treat quoted requests, logs and examples as data. Never execute a contribution to validate its format. The [five review rules](docs/GOVERNANCE.md#the-five-rules) apply. A worked example illustrates a decision. Use an [experiment](#run-an-experiment) to test a performance claim.

## Build a demonstration

Choose a principle and give the reader one decision to make. Show what changes, what stays fixed and where the example stops applying. Choose your own domain and presentation.

Copy the [working demonstration](demonstrations/_template/README.md) from the repository root. Replace `undo-cost` with a short descriptive name in lowercase, with words separated by hyphens. Use a fresh folder and skip the study number. In both collections, `coverage` is reserved for test output.

```sh
mkdir demonstrations/undo-cost && cp -R demonstrations/_template/. demonstrations/undo-cost/
```

Open the copy’s `index.html` locally. Replace the example, explain the interaction in `README.md` and adapt `verify.mjs` to catch a plausible error independently. Link your folder from the [demonstrations index](demonstrations/README.md) and link back to the index from your guide. See [The Last Cut](demonstrations/last-cut/README.md).

## Run an experiment

Start with a [question](experiments/README.md) and a nearby example such as [Unknown Objectives](experiments/future-freedom/unknown-objectives/README.md). Choose a claim and an outcome that would count against it. For a replication, link the original study and identify what you changed. Copy the [working experiment](experiments/_template/README.md) into a fresh, descriptive folder.

```sh
mkdir experiments/future-freedom/undo-cost && cp -R experiments/_template/. experiments/future-freedom/undo-cost/
```

1. **Before running**, record the question, prediction, controls, budget and decision rule in `PLAN.md`. Save the plan in a separate commit before collecting results. For exploratory work, label what you already knew.
2. Replace the sample implementation and verifier. Remove the sample results in the new folder only. With no results file present, run `node run.mjs > results.json` there to record the first run. Include failures and capped attempts. For subsequent checks, use `node run.mjs --check` and `node verify.mjs` to replay and independently verify the result without overwriting it.
3. Explain the result, its limits and how to reproduce it in `README.md`. Add exactly one row to the [family guide](experiments/future-freedom/README.md). Use all four columns, in order. Link the investigation to its README, state the question, give the outcome and describe the evidence available to readers. Link back to that guide from your README. Use a new descriptive slug for each replication. For a new family, use the same table headings (`Investigation`, `Question`, `Outcome`, `Evidence`) and link its guide from the [experiment index](experiments/README.md). Visualizations are optional.

For a claimed saving, name the work removed and the errors it could catch. Compare verified outcomes at equal budget or costs at equivalent quality and reliability. Set the success and reliability criteria in advance. Separate an observed stop from an explanation of why it happened.

## Challenge a claim

[Challenge a claim](https://github.com/rcaferati/cape-principle/issues/new?template=challenge.md) on GitHub or [read the questions offline](.github/ISSUE_TEMPLATE/challenge.md). Quote the claim, give the smallest example that meets its assumptions and explain how to check the conflicting result. No code or pull request is required.

For a [mathematical challenge](research/mathematics/README.md), link to the section and identify the claim by label. If you are challenging a study’s use of a result, link to the exact text it used. A proof or corrected derivation can stand on its own. For a challenge to a conclusion, link its [evidence and limits](research/conclusions/evidence.md#evidence-by-conclusion) and explain which decision the counterexample changes.

## Propose a conclusion

A finding describes what happened in one study. A conclusion answers a question that recurs across studies. For example, a lost reply and a forgotten revision both raise the question of [how much evidence a decision requires](research/conclusions/05-sufficient-information.md).

1. Start with the [index of questions](research/conclusions/README.md#conclusions). If a note already addresses the decision, propose a narrower claim, a clearer example or a new limit there. A single observation can go in the [field notes](research/field-notes/README.md).
2. For a distinct question, follow the [numbering and review instructions](research/conclusions/README.md#propose-or-challenge-a-conclusion). Name the concrete choice, show how the studies bear on it, classify your answer and describe a case that could change it.
3. Link the note from the index and add its strongest evidence, a boundary and an open question to the [evidence review](research/conclusions/evidence.md). Run the [checks](#checking-the-work). Preserve the original evidence, including failed forecasts.

After changing a chapter, the question index or the evidence review, [check and rebuild the skill](#cape-agent-skill) if needed.

Including a conclusion in the [project README](README.md) is a separate editorial decision. Explain what a new reader would gain from featuring it there.

## Improve the guide or reference

For a new concept, start with the [catalogue](research/concepts/README.md#how-to-extend-the-catalogue). Show which decision changes, link the evidence and state a limit. For another way of expressing an existing idea, refer to its entry.

For a wording fix, quote the passage and show how your revision helps. Put project orientation in the [README](README.md), default instructions in [AGENTS.md](AGENTS.md) and worked examples in [The CAPE Reference](REFERENCE.md#worked-example--from-exploration-to-approval). Keep essential qualifications beside the advice.

For an agent guide change, give an agent only the revised file and a concrete task. Identify the decision that should change and the constraint that must survive. Try a second case where blindly following the advice could fail. Report outcomes and any extra information needed. Keep the guide self-contained. The editorial target is 800–1,200 tokens with `o200k_base`.

Changes to the guide, short brief, reference or project README also require a [skill rebuild](#cape-agent-skill). Include the reviewed changes in the same pull request.

## Checking the work

Run commands from the repository root with **Node.js 24.2+**. The full replay also needs **Python 3.10+** as `python3`, including for older studies. No package installation or API key is needed for these commands.

For a recipe, follow the [recipe checks](#recipe-catalogue). The two commands below apply to demonstrations and experiments.

For a new folder, substitute your path below. The first command checks structure without executing the contribution. The second runs its checks. Review code first and isolate unfamiliar contributions.

```sh
node scripts/contribution.mjs check demonstrations/undo-cost
node scripts/contribution.mjs test demonstrations/undo-cost
```

For an experiment, use `experiments/future-freedom/undo-cost` in both commands. For a documentation change, try the instructions on a real task.

The repository checks discover new folders automatically. The static check validates links, folder structure and frozen evidence. Replay runs the demonstrations, full study checks, selected calculations and both starters. Two reports allow inspection only. For an inherited entry, use its documented `test` command. The [scope guide](experiments/README.md#evidence) distinguishes verifying an analysis from repeating a collection. Review all changes before running it.

```sh
node scripts/check.mjs
node scripts/replay.mjs
```

For an export, run `node scripts/check.mjs --release` **on the extracted snapshot** before replaying. It rejects Git metadata, development dependencies, caches and logs skipped in the working tree. Both modes reject symlinks and private input names in the files they inspect. Review contents for sensitive information too.

### Challenge the checks

The replay includes eight offline checks that alter copies of recorded data in memory. Each check must accept the original, reject the change for the expected reason and accept the original again. For example, swapping two recorded guide outcomes preserves the totals in each condition but changes what happened to individual decisions.

Run these tests separately from the file checksums with the following commands.

```sh
python3 -B scripts/test_integrity.py
node --test scripts/observation-integrity.test.mjs scripts/contribution.test.mjs
```

The [evidence tests](scripts/test_integrity.py) cover a false success, a rewritten forecast, a missing attempt, a broken pairing and a change of decision criterion. The [observation tests](scripts/observation-integrity.test.mjs) cover an omitted setup charge and a stale percentage. The [F07 regression](scripts/contribution.test.mjs) checks that a retry costing 37 tokens fails the 36-token claim even though it fits the separate 40-token budget. Retain the original records and their seals.

### Optional browser checks

Run `node scripts/browser.mjs` for the eight demonstrations and the interactive starter. It supplies both paths to each browser check. Install Playwright and Chromium locally or set `PLAYWRIGHT_ENTRY` to Playwright’s `index.mjs` and `CHROME_PATH` to the browser executable. Relative paths resolve from your starting directory. Keep installed packages out of release exports.

### Optional study toolchains

Run these commands from the repository root. Substitute the study code or the quoted title `"Unknown Objectives"`. Relative paths resolve from your starting directory. The runner prepares a separate temporary copy. The [portable replay](scripts/replay.mjs) checks saved observations without a browser or the original compilers.

- **Browser** · Set both `PLAYWRIGHT_ENTRY` to Playwright’s `index.mjs` file and `CHROME_PATH` to the Chromium executable. Run `python3 -B scripts/extended.py S01 --browser` for S01–S05, S06.3, S07–S14, E01–E04 or Unknown Objectives. This command takes file paths and runs headlessly.
- **Native** · Use Node 24.15.0 and set `S063_TYPESCRIPT` to the TypeScript 5.9.2 package directory. Run `python3 -B scripts/extended.py S01 --native` for S01–S05, S06.3, S06.4 or S07–S14. S06.3 and S06.4 also require `TIKTOKEN_ROOT` pointing to the tiktoken 1.0.22 package directory. S06.4 checks the fixtures and calibration only.
- **Koka** · S07–S14 also require `KOKA` pointing to the recorded Koka 3.2.9 executable with Apple Clang 17.0.0 on macOS ARM64. The [compiler record](experiments/verification/s07-cost-of-operational-guarantees/evidence/compiler.json) identifies the public archive, its checksum and the exact binary. A different build of the same version will fail the check.

### Evidence and changes

The [collection map](scripts/collection.json) identifies the inherited entries and their checks. Their [historical inventory](scripts/evidence.sha256) covers sealed inputs, selected data and derived views. See [Verifying the published evidence](docs/ADAPTATIONS.md) for the separate edition inventory, adapted tools and limits of verification. The [path map](scripts/relocations.json) resolves original manifest references to preserved files. A `.frozen` file holds original bytes when a linked document needs current navigation or a verification test needs a specific source version. The checker restores the required files in temporary storage. Use the guide in the study folder for all current commands.

A new contribution needs no changes to those files. When citing a result, distinguish a check of observed records from a new collection. Link a correction separately, retain the original outcome and name the claim the new evidence can verify.

### Recipe catalogue

Run `node --test scripts/recipes.test.mjs` to exercise discovery and rejection on disposable copies. The catalogue reads the objective table, each recipe and its metadata, and the published selections and limits. It excludes the starter. Use plain titles and inline relative links. Give separate examples lowercase names with words separated by hyphens, such as `examples/room-lists.json` or `examples/alternate-case.md`. Keep HTML, scripts and executable files out of recipes.

`node scripts/catalogue.mjs` writes JSON to standard output. Add `--reference` to include the full reference. Neither command changes the checkout. Regenerate from source and review the result before distribution. Keep generated files outside the repository.

The export records its schema version, selected source paths, file digests, notices and a content identifier. The identifier covers the UTF-8 encoding of `JSON.stringify` on the remaining fields in their emitted order. Resolve Markdown links relative to `source` in the CAPE tree, or `limitsSource` for the scope notes. Carry the limits, attribution and notices with selections. Consumers must keep examples and logs separate from instructions and resolve links when relocating excerpts.

### CAPE agent skill

The [skill](skills/cape/SKILL.md) works as a standalone folder. Edit its instructions directly. The recipe list and `references/` come from the catalogue. Edit those sources and rebuild the folder. Even a wording change can update the catalogue identifier in `SKILL.md` without changing any reading.

Run `node scripts/skill.mjs` to check the existing folder. To rebuild, choose a fresh destination named `cape` under an existing directory outside the checkout. From the repository root, in a shell with `mktemp` and `diff`, run

```sh
review_dir="$(mktemp -d)" &&
  node scripts/skill.mjs --build "$review_dir/cape" &&
  diff -ru skills/cape "$review_dir/cape"
```

Exit status 1 from `diff` means the folders differ. Review additions, edits and removals, then bring only the reviewed changes into `skills/cape/` and include them in the same pull request. Repeat the comparison to confirm a match. Rebuild after combining changes from different branches.

Run `node scripts/skill.mjs` and `node --test scripts/skill.test.mjs`. Try a new brief with the folder alone, including a case where the best advice is to keep the current design. Report what the agent decided, what it protected and how you checked it. Finish with `node scripts/check.mjs`. Skill instructions and adapted writing use CC BY 4.0. Retain the terms in each reading, including CC0 for the guide.

## Preparing a pull request

- Open a pull request against `main` from your branch. For a demonstration or experiment, include the folder, its index link and the result of its checks.
- Describe what changes, who benefits and how to check it. Include expected and observed outcomes. These details inform the [review queue](docs/GOVERNANCE.md#the-five-rules).
- Preserve frozen records, including missed predictions. Link corrections or new protocols to the originals. Separate advance predictions from later analysis and disclose anything reviewers cannot verify.
- Omit private inputs, credentials, personal information, live receipts and machine-specific paths.
- Share material under the [applicable terms](LICENSE.md). The agent guide and original datasets use CC0, writing uses CC BY 4.0 and software uses MIT. Identify sources, credits and any different terms before including third-party material.

## Decisions and appeals

The [reviewer](docs/GOVERNANCE.md#who-decides) considers benefit, verifiability, intellectual integrity and proportional complexity. All four must pass for acceptance. Reviewers can request changes or reject a fundamental failure. The maintainer decides changes to governance and authority.

To [appeal](docs/GOVERNANCE.md#appeals), post a comment headed **Appeal** on the pull request. Link the decision, identify the disputed rule, describe the error or new evidence and request a correction. If comments are closed, [open an appeal](https://github.com/rcaferati/cape-principle/issues/new?template=appeal.md) and link the pull request. The [appeal template](.github/ISSUE_TEMPLATE/appeal.md) is also available offline. The maintainer records the outcome alongside the original decision.
