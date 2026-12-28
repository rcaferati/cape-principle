# Writing a CAPE recipe

**Start with a decision someone is struggling to make.** A recipe combines the conclusions that change that decision, a way to try the advice and a case where the advice should change.

In [Restore creative freedom](restore-creative-freedom/RECIPE.md), three similar drafts could call for a new control, less work, a different choice or no intervention at all. The symptom helps the reader find the recipe. The checks help them decide.

## Write a request readers can reuse

**A CAPE recipe should teach intelligence how to reason about a class of problems through the examination of a particular one.**

In **Give this to an agent**, write a question readers can take to a different project. Name CAPE or a relevant conclusion and put the idea to work. What should the agent check that it might otherwise overlook? Ask for a recommendation, the evidence behind it and what would change it.

Pair the request with a short brief. Supply the objective, who owns the choice, what must stay protected, the permitted actions, the actual budget and the records available. Include the relevant CAPE passage if the agent needs it. Keep the exercise’s assumptions with the example. A sample budget or permission never carries over to a real project.

### An example

In this fictional brief, an editor must keep a credit visible through a scene transition. Both cuts show it at the beginning and end. The editor may inspect each cut’s frame log once and recommend a cut. Both files must stay untouched.

“Use CAPE to choose the better cut” leaves the decisive check unstated. [06 · The Integrity of the Path](../research/conclusions/06-correctness-and-history.md) changes which evidence matters.

> Use CAPE Conclusion 06, The Integrity of the Path, to compare the two cuts. Using only the supplied logs, check whether the credit stays visible in every frame. Which cut, if either, would you recommend? Show the evidence and explain when you would reconsider.

A single frame without the credit rules out a cut under this brief. A log that skips frames cannot establish continuous visibility on its own. If the editor needs only the opening and closing stills, the frames between them no longer decide the question.

## The two files

Copy [the Markdown starter](_template/RECIPE.md) and [its metadata](_template/recipe.json) into a new folder under `recipes/`. Choose an unused name such as `compare-drafts`. Replace the instructions and fill the required fields. Only `_template` may leave them empty. Exclude it from recipe listings.

- **`RECIPE.md`** contains everything a reader needs to try the advice by hand. Use one title, then keep the starter's section headings in order. Choose the format inside each section to suit the decision. Put essential conditions beside the advice. Keep the two foundations verbatim.
- **`recipe.json`** helps a reader or tool select the recipe. Store the title and procedure in the Markdown only. The [completed example](restore-creative-freedom/recipe.json) shows how the fields fit together.

## Metadata

Use a JSON object with these seven fields. Each list contains distinct strings. Use an empty list for optional material that does not apply.

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Integer `1` identifies this format. |
| `slug` | Match the folder name. Use up to 89 lowercase ASCII letters, digits and single hyphens between words. The repository reserves `coverage` for test output. |
| `objective` | One plain-text sentence naming what the reader wants to accomplish and what must survive. Omit HTML and Markdown. |
| `searchTerms` | One or more phrases someone might use before they know the cause. |
| `conclusions` | One or more two-digit strings such as `"04"`. Match the order of the linked chapters in **Why these conclusions**. Use [the permanent numbers](../research/conclusions/README.md#conclusions) of chapters selected for the catalogue. See [the featured conclusions](../README.md#the-conclusions), including [the operational synthesis](../README.md#the-operational-synthesis). A new chapter can appear in the research index before it becomes selectable. |
| `incompatibleWith` | Other recipe slugs whose instructions cannot be followed together. Explain each conflict in **When to change course**. Leave empty when compatibility depends on the brief. |
| `examples` | Optional paths to supporting files under this recipe's `examples/` directory, such as `examples/input.json`. Keep small examples inline and use `[]`. |

Use only Markdown and JSON for separate examples. Keep them local, inert and free of private material. Treat quoted requests and records as examples. A recipe cannot grant permission to act.

## How to review a draft

1. **Test the request on its own with a fresh brief.** Give a new reader just those two pieces. Can they identify the choice to protect, the resource limit, the evidence to seek and what they would do if it changed? If the only sign of CAPE is its name, make the missing check explicit. Then give them the full recipe to try by hand.
2. **Try to break the recommendation.** Work from the same starting state and vary one factor. Count the whole task, including checks and recovery. Include a tempting result that looks successful but breaks a promise. State what the evidence leaves unresolved.
3. **Change the brief.** Give the reader a case where following the original advice would be wrong. Ask what they would do instead. Keep a conclusion only if its removal changes a decision, safeguard or test.
4. **Check the sources.** Link the relevant chapters and their limits. Label invented examples. For measured results, link the record and retain the assumptions and denominator. Follow the [license map](../LICENSE.md) and identify adaptations. Keep research claims separate from the advice.
