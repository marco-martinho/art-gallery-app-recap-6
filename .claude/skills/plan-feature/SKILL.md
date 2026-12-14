---
name: plan-feature
description: Plan an implementation for a GitHub issue without writing application code.
argument-hint: "<issue-number>"
disable-model-invocation: true
---

# Plan Feature

Create an implementation plan for GitHub issue $ARGUMENTS.

## Instructions

1. Read the GitHub issue using `gh issue view <issue-number>`.
2. Read the relevant project documentation and explore the existing codebase.
3. Identify the existing architecture, conventions, components, tests and scripts relevant to the issue.
4. Work in Plan mode. Do not implement anything.

## Plan requirements

The plan must include:

- Issue number and title.
- User story and acceptance criteria.
- Proposed implementation approach.
- Files likely to be created or modified.
- Tests required for each acceptance criterion.
- Existing project conventions to follow.
- Explicit out-of-scope items.
- Open questions or ambiguities that need clarification.

Keep the plan focused on the issue. Do not introduce unrelated refactoring, dependencies or features.

## Approval and execution

1. Present the plan for review.
2. Wait for explicit user approval. Do not proceed without it.
3. After approval, create a branch named `feature/<issue-number>-<short-slug>`.
4. Save the approved plan as `docs/plans/<issue-number>-<short-slug>.md`.
5. Commit only the plan file with a descriptive commit message.
6. Do not write or modify application code, tests, configuration or workflows.

