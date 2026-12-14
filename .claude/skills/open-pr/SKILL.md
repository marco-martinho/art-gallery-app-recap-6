---
name: open-pr
description: Run final checks, commit and push a completed feature, then open a GitHub pull request.
argument-hint: "<issue-number>"
disable-model-invocation: true
---

# Open Pull Request

Prepare and open a pull request for GitHub issue $ARGUMENTS.

## Instructions

1. Read the corresponding GitHub issue using `gh issue view <issue-number>`.
2. Confirm that the current branch is the correct feature branch.
3. Confirm that the working tree contains only changes related to this issue.
4. Review the complete diff against main.
5. Run the project's tests, lint, formatting and type-check scripts where available.
6. Do not proceed if checks fail. Report the failures instead.

## Commit and push

1. Review every changed file.
2. Stage only the intended files.
3. Create a descriptive commit message following the project's conventions.
4. Push the feature branch to GitHub.

## Create the pull request

Create a pull request targeting `main`.

The PR description must include:

- A concise summary of the implementation.
- The issue being addressed.
- `Closes #<issue-number>`.
- Tests and quality checks performed, including their results.
- An acceptance criteria checklist.

Use a clear, descriptive PR title.

## Final report

Provide the PR URL and summarise:

- What was implemented.
- Which checks passed.
- Any outstanding issues or limitations.

Do not merge the pull request. Merging requires explicit user approval after review.

