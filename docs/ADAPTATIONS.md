# Verifying the published evidence

Run `node scripts/evidence.mjs` from the repository root to check the inherited evidence without executing the studies. For the complete replay and its prerequisites, see [Checking the work](../CONTRIBUTING.md#checking-the-work).

## Two inventories

The [historical inventory](../scripts/evidence.sha256) records the original paths and digests. The [edition inventory](../scripts/adaptations.json) identifies the exceptions by those same paths. The checker pins both inventories. It requires the original digest everywhere except for an explicit replacement or omission. The `support` section also pins the replay adapter and this note.

- **Adapted material.** Some guides generalize project examples or explain portable tools. Adapted runners and checks use explicit dependencies and verify the published copies. Predictions, observations, missed predictions and recorded results retain their original bytes.
- **Omissions.** Sixteen redundant README snapshots contain project references. The current study guides remain available. The checker rejects an omitted snapshot if it reappears in this edition.
- **Historical inputs.** Two checks need distinct historical versions. The [A3 protocol](series/adversarial/source/README.md.adapted) omits one project name. Its suite checks that copy separately from eight unchanged records. The [initial Printing House browser check](../demonstrations/printing-house/provenance/initial/check-pages.mjs.adapted) uses portable browser settings and retains the initial assertions. The archive check verifies that copy alongside the other 24 entries. The current browser suite uses its own harness.

A published digest identifies an adaptation. It cannot authenticate the withheld original bytes or establish when a prediction was made. The archived manifests retain their historical values. Checking those manifests directly against the published tree will therefore report differences.

## How replay uses the records

The checker resolves each nested entry through the [path map](../scripts/relocations.json) and its historical digest. For a changed input it checks the published digest for that exact path and original version. Unchanged inputs, including restored `.frozen` records, still require their historical digests.

Statements about unchanged files in historical study notes describe the original run. Use the commands in each study guide. The [study runner](../scripts/extended.py) calls the Node checker before staging files in temporary storage. It supplies each study with just its verified replacements in a temporary `edition.json`. This keeps the S01 preflight distinct from the corrected run, checks the S06.3 tools and S07 amendments, and preserves S13’s checks on S12. Saved traces support replay without a compiler. Fresh native runs require the [optional toolchains](../CONTRIBUTING.md#optional-study-toolchains).

[Experiment index](../experiments/README.md) · [Demonstrations](../demonstrations/README.md)
