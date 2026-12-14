# Plan: Issue #3 – Setup: SonarQube Cloud and Branch Protection

Status: approved

## Context

Issue #2 added the `ci` workflow, and it has run green on a PR and on `main`. Nothing checks code quality or coverage yet, and `main` is not protected (`gh api .../branches/main/protection` returns 404), so anything can be merged. This last setup issue adds a SonarQube Cloud analysis to every PR and protects `main`.

## User story

**As a** developer **I want to** have an automatic quality check and a protected `main` branch **so that** only tested and clean code is merged.

## Acceptance criteria

1. SonarQube Cloud analyzes every pull request, and the quality gate shows up as a check.
2. The coverage of the tests shows up in SonarQube Cloud.
3. Test files are marked as tests, not as source code.
4. `main` is protected: the checks `ci` and the quality gate are required, approvals are not required.

## Current state

- `vite.config.ts` already sets up coverage: v8 provider, `lcov` reporter into `coverage/`, include `src/**/*.{ts,tsx}`, exclude test files, `src/setupTests.ts`, `src/vite-env.d.ts` and `src/index.tsx`. `npm run coverage` writes `coverage/lcov.info` (it works now: `src/App.tsx` shows up with 0% coverage).
- `.github/workflows/ci.yml` (job `ci`) uses `actions/checkout@v6`, `actions/setup-node@v6` with Node 22 and `cache: npm`, `permissions: contents: read`.
- `coverage/` is in `.gitignore` and `.prettierignore`.
- SonarQube Cloud setup is done (confirmed by you): project created under the organization `marco-martinho`, Automatic Analysis disabled, token generated and stored as the GitHub repository secret `SONAR_TOKEN`.

## Implementation approach

### Step 1 – Manual browser steps (done by you)

Completed: SonarQube Cloud project created under `marco-martinho`, Automatic Analysis disabled, `SONAR_TOKEN` added as a GitHub repository secret. The token is never pasted into a prompt.

### Step 2 – Code changes (Claude, on branch `feature/3-setup-sonarqube-and-branch-protection`)

**`sonar-project.properties`** (repo root):

```properties
sonar.organization=marco-martinho
sonar.projectKey=marco-martinho_art-gallery-app-recap-6

sonar.sources=src
sonar.tests=src
sonar.exclusions=src/**/*.test.ts,src/**/*.test.tsx
sonar.test.inclusions=src/**/*.test.ts,src/**/*.test.tsx

sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.coverage.exclusions=src/index.tsx,src/setupTests.ts,src/vite-env.d.ts
```

- `sonar.tests` + `sonar.test.inclusions` mark test files as tests (AC 3). `sonar.exclusions` keeps them out of the sources, otherwise the scanner fails with "can't be indexed twice".
- Test patterns as a comma-separated list for `.ts` and `.tsx`, per the hint.
- `sonar.coverage.exclusions` mirrors the coverage `exclude` list in `vite.config.ts` (entry and setup files without tests).

**`.github/workflows/sonar.yml`**, same style as `ci.yml`:

```yaml
name: sonar

on:
  pull_request:
  push:
    branches:
      - main

permissions:
  contents: read
  pull-requests: read

jobs:
  sonar:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6
        with:
          fetch-depth: 0

      - name: Set up Node.js
        uses: actions/setup-node@v6
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Test with coverage
        run: npm run coverage

      - name: SonarQube Cloud scan
        uses: SonarSource/sonarqube-scan-action@v8.5.1
        env:
          SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
```

- `fetch-depth: 0` gives Sonar the full git history (blame, new-code detection).
- Coverage runs before the scan, so `coverage/lcov.info` exists (AC 2).
- `push` to `main` gives Sonar a baseline for the main branch; `pull_request` gives the PR analysis and the quality gate check (AC 1). The quality gate check itself is posted by the SonarQube Cloud GitHub App (named like "SonarCloud Code Analysis").
- `SonarSource/sonarqube-scan-action` replaces the deprecated `sonarcloud-github-action`. Pinned to `v8.5.1`: checked with `gh api` on 2026-12-14, it is the latest release (published 2026-11-23, not a prerelease) of the current major version 8. The repository has no floating `v8` tag (only full `v8.x.y` tags), so `@v8` would not resolve and the full tag is required.

Commit: `ci: add SonarQube Cloud analysis`. Then push and open the PR.

### Step 3 – Branch protection (you do this manually in GitHub)

Once **both** checks (`ci` and the SonarQube Cloud quality gate) have run successfully on the PR, you configure the protection for `main` in Settings → Branches:

- Require a pull request before merging, **required approvals: 0**.
- Require status checks to pass: `ci` and the SonarQube Cloud quality gate check (exact name as it shows in the PR).
- **Do not** require branches to be up to date before merging.

Claude does **not** change branch protection, and does not use `gh api` to change it. Claude may only read it (`gh api` GET) to verify AC 4 afterwards.

## Files

| Action | File                                                                                |
| ------ | ----------------------------------------------------------------------------------- |
| Create | `sonar-project.properties`                                                          |
| Create | `.github/workflows/sonar.yml`                                                       |
| Create | `docs/plans/3-setup-sonarqube-and-branch-protection.md` (this plan, after approval) |

No application code, tests, `package.json`, `vite.config.ts` or dependencies change.

## Verification per acceptance criterion

There are no unit tests for this issue: the workflow runs and the SonarQube Cloud dashboard are the tests.

| AC  | Check                                                                                                                                                                                                                                                                                 |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `gh pr checks` on the PR shows the `sonar` workflow and the SonarQube Cloud quality gate check, both passing.                                                                                                                                                                         |
| 2   | SonarQube Cloud project → the PR/main analysis shows a coverage value (not "–"); the scan log shows `coverage/lcov.info` was read.                                                                                                                                                    |
| 3   | SonarQube Cloud → Code tab lists `src/App.tsx` as source; once a `*.test.tsx` exists it shows under tests, not in the source measures. Scan log shows the test file count. Right now there are no test files, so this is checked by config review plus the scan log.                  |
| 4   | After you set up the protection, a read-only `gh api repos/marco-martinho/art-gallery-app-recap-6/branches/main/protection` shows `required_status_checks.strict: false`, `required_status_checks.contexts` with `ci` and the quality gate, and `required_approving_review_count: 0`. |

Before pushing, run locally: `npm run check && npm run lint && npm run test:run && npm run format:check` (Prettier also formats the new YAML), plus `npm run coverage` to confirm `coverage/lcov.info` is written.

## Conventions to follow

- Same workflow style as `ci.yml`: lowercase name, named steps, `actions/checkout@v6`, `actions/setup-node@v6`, Node 22, `cache: npm`, minimal `permissions`.
- Prettier formatting for YAML; `format:check` must stay green.
- One branch, one PR, conventional commits; plan file committed alone first.
- Never read or write the token; it only lives in GitHub secrets.

## Out of scope

- Changing `vite.config.ts` coverage settings or thresholds, adding tests or app code.
- Adding Sonar to `ci.yml` (it's a separate workflow, as the issue asks).
- Quality gate customization in SonarQube Cloud (default "Sonar way" stays).
- New dependencies, README changes, CODEOWNERS, rulesets beyond the `main` protection.

## Decisions

1. **Branch protection.** You set it up manually in GitHub, after both checks have run successfully. "Require branches to be up to date" stays **off**. Claude does not use `gh api` to change it.
2. **Scan action version.** Pinned to `SonarSource/sonarqube-scan-action@v8.5.1` (checked, see Step 2).
3. **Session template.** The configuration in this plan (`sonar-project.properties` and `sonar.yml` above) is used as it stands. No other changes.
4. **Sonar keys.** Organization key `marco-martinho`, project key `marco-martinho_art-gallery-app-recap-6` (from you, after the browser setup).

## Open questions

None.
