# Plan: Issue #2 – Setup: CI Pipeline

Status: approved

## Context

Issue #1 added the local scripts (`check`, `lint`, `test:run`, `coverage`, `format:check`). Nothing runs them on GitHub yet, so broken code can reach `main`. This issue adds a GitHub Actions workflow that runs the same checks on every pull request and on every push to `main`.

## User story

**As a** developer **I want to** have every pull request checked automatically **so that** broken code does not reach `main`.

## Acceptance criteria

1. `.github/workflows/ci.yml` runs on every pull request and on every push to `main`.
2. A job `ci` runs `npm ci`, `npm run check`, `npm run lint`, `npm run test:run` and `npm run build`.
3. The check `ci` is green in the pull request of this issue.

## Current state

- The only workflow is `.github/workflows/create-issues.yml`. It uses `actions/checkout@v6` and `ubuntu-latest`.
- `package-lock.json` is committed, so `npm ci` works.
- The README requires Node.js 22.22 or newer. `package.json` has no `engines` field and there is no `.nvmrc`.
- All the scripts the issue names already exist in `package.json`.

## Implementation approach

Create one file, `.github/workflows/ci.yml`:

```yaml
name: ci

on:
  pull_request:
  push:
    branches:
      - main

permissions:
  contents: read

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Set up Node.js
        uses: actions/setup-node@v6
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Type-check
        run: npm run check

      - name: Lint
        run: npm run lint

      - name: Test
        run: npm run test:run

      - name: Format check
        run: npm run format:check

      - name: Build
        run: npm run build
```

Notes:

- The job id is `ci`, so the check in the PR is named `ci` (AC 2, 3). Issue #3 needs this exact name for branch protection.
- `pull_request` with no filter covers every PR, whatever its target branch (AC 1).
- `permissions: contents: read` gives the token only the access it needs.
- `cache: npm` uses `package-lock.json` as the cache key, which makes installs faster.
- The steps run in the order the issue lists them, plus `npm run format:check` (added at your request) between `test:run` and `build`. Each step fails the job if its script fails.
- Node.js 22 is used (your decision).

## Files

| Action | File                       |
| ------ | -------------------------- |
| Create | `.github/workflows/ci.yml` |

No application code, tests, scripts or dependencies change.

## Verification per acceptance criterion

| AC  | Check                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Review the `on:` block. Opening the PR starts a run; after the merge, `gh run list --workflow ci.yml --branch main` shows a push run. |
| 2   | Review the job. In the run log (`gh run view`), each of the five required steps and `format:check` appears and passes.                |
| 3   | `gh pr checks` on the PR of this issue shows `ci` as passing.                                                                         |

Before pushing, run locally: `npm ci && npm run check && npm run lint && npm run test:run && npm run format:check && npm run build` (the workflow YAML must also follow Prettier).

There are no unit tests for this issue: the workflow run itself is the test.

## Conventions to follow

- Same style as `create-issues.yml`: lowercase workflow name, named steps, `actions/checkout@v6`.
- Prettier formats YAML too: keep `format:check` green.
- One branch (`feature/2-setup-ci-pipeline`), one PR, conventional commit (`ci: add CI workflow`).

## Out of scope

- SonarQube Cloud, coverage upload and branch protection (issue #3).
- `npm run coverage` as a CI step, or any check or step besides the ones above.
- Build matrices (several Node versions or operating systems), concurrency or cancel rules, deploy jobs.
- Adding `engines` or `.nvmrc`, changing the README.
- Any app feature.

## Decisions (open questions, resolved)

1. **Node version.** CI uses Node.js 22.
2. **`format:check` in CI.** Added as a step after `npm run test:run` and before `npm run build`. No other checks or steps are added.
