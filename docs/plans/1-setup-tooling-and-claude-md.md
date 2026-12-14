# Plan: Issue #1 – Setup: Tooling and CLAUDE.md

Status: approved

## User story

**As a** developer **I want to** have scripts for tests, coverage, linting and formatting, and a `CLAUDE.md` for this project **so that** the agent and I check every change in the same way.

## Acceptance criteria

1. `CLAUDE.md` has the four parts **Stack**, **Commands**, **Conventions** and **Off limits**.
2. Off limits contains at least: never use `npm test` (watch mode), never change a test to make it pass, never lower a threshold or disable a rule to make a check green, and only do what the current issue asks for.
3. `npm run test:run` runs all tests once.
4. `npm run coverage` writes the coverage report `coverage/lcov.info`.
5. `npm run lint` checks the code with ESLint.
6. `npm run format` formats the code and `npm run format:check` checks the formatting with Prettier.
7. `coverage/` is in `.gitignore`.
8. All scripts run without errors.

## Current state

- Vite + React 19 + TypeScript (strict). Vitest 2.1 is configured in the `test` block of `vite.config.ts` (`globals`, `jsdom`, `setupFiles: ./src/setupTests.ts`, `passWithNoTests`). There are no tests yet.
- `.prettierrc.json` exists, but Prettier is not installed. ESLint and `@vitest/coverage-v8` are not installed.
- Existing scripts: `dev`, `build`, `serve`, `check` (`tsc --noEmit`), `test` (`vitest`, watch mode).

## Implementation approach

1. **Dev dependencies** (only these):
   - `@vitest/coverage-v8@^2.1.9` (must match Vitest 2.x)
   - `eslint@^9`, `@eslint/js@^9`, `typescript-eslint@^8`, `eslint-plugin-sonarjs`
   - `prettier@^3`
2. **Coverage in `vite.config.ts`.** Add it to the existing `test` block. Do **not** create `vitest.config.ts`.
   - `provider: "v8"`, `reporter: ["text", "lcov"]`, `reportsDirectory: "./coverage"`
   - `include: ["src/**/*.{ts,tsx}"]`
   - `exclude: ["src/**/*.test.{ts,tsx}", "src/setupTests.ts", "src/vite-env.d.ts", "src/index.tsx"]`
3. **Scripts in `package.json`:**
   - `"test:run": "vitest run"`
   - `"coverage": "vitest run --coverage"`
   - `"lint": "eslint ."`
   - `"format": "prettier --write ."`
   - `"format:check": "prettier --check ."`
4. **`eslint.config.js`** (flat config, ESM):
   - Ignores `dist/`, `coverage/` and `.github/scripts/`.
   - Uses `js.configs.recommended`, `tseslint.configs.recommended` and `sonarjs.configs.recommended`.
5. **`.prettierignore`:** `package-lock.json`, `coverage/`, `dist/`.
6. **`.gitignore`:** add `coverage/`.
7. **`CLAUDE.md`:** generate it with `/init`, then shorten it to four parts:
   - **Stack:** React 19, TypeScript (strict), Vite, React Router, SWR, Vitest with React Testing Library (jsdom, globals).
   - **Commands:** `dev`, `build`, `check`, `test:run`, `coverage`, `lint`, `format`, `format:check`.
   - **Conventions:**
     - Components are `.tsx` files.
     - Tests sit next to the code as `*.test.tsx`.
     - Vitest globals: no imports needed for `test`, `expect` and `vi`.
     - Prettier style from `.prettierrc.json`.
     - One branch and one PR per issue.
     - Run `check`, `lint`, `test:run` and `format:check` before a PR.
   - **Off limits:**
     - The four required rules.
     - Never read or modify `.env` or secret files.
     - Never add dependencies the issue does not ask for.
8. Run `npm run format` once and commit the reformatting of existing files as a separate commit.

## Files

| Action   | File                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------- |
| Create   | `CLAUDE.md`, `eslint.config.js`, `.prettierignore`, `src/App.test.tsx` (only if needed, see decision 1) |
| Modify   | `package.json`, `package-lock.json`, `vite.config.ts`, `.gitignore`                                     |
| Possibly | existing files that Prettier reformats (separate commit)                                                |

## Verification per acceptance criterion

| AC   | Check                                                                                                |
| ---- | ---------------------------------------------------------------------------------------------------- |
| 1, 2 | Review `CLAUDE.md`: the four headings are there, and Off limits contains the four required rules.    |
| 3    | `npm run test:run` exits 0 and does not enter watch mode.                                            |
| 4    | `rm -rf coverage && npm run coverage`, then `coverage/lcov.info` exists.                             |
| 5    | `npm run lint` exits 0. An unused variable added on purpose makes it fail; revert it afterwards.     |
| 6    | `npm run format:check` exits 0. A badly formatted file makes it fail, and `npm run format` fixes it. |
| 7    | After a coverage run, `git status` does not show `coverage/`.                                        |
| 8    | `check`, `lint`, `test:run`, `coverage`, `format:check` and `build` all exit 0.                      |

## Conventions to follow

- Prettier settings from `.prettierrc.json`: double quotes, semicolons, `es5` trailing commas.
- `"type": "module"`, so the ESLint config uses ESM.
- Every Vitest pattern covers both `.ts` and `.tsx`.
- Keep the existing test setup (`jsdom`, `setupFiles`, `globals`).
- Conventional commit messages (`chore:`).

## Out of scope

- The CI workflow (issue #2).
- SonarQube Cloud and branch protection (issue #3).
- Coverage thresholds.
- `eslint-plugin-react-hooks` or any other ESLint plugin the issue does not name.
- Husky or lint-staged.
- Changes to the README's script list.
- Any app features.

## Decisions (open questions, resolved)

1. **Coverage with zero tests.** If Vitest does not write `coverage/lcov.info` without test files, add one minimal smoke test, `src/App.test.tsx`, that checks the "Art Gallery" heading renders.
2. **`.github/scripts/create-issues.js`.** Exclude it from ESLint. It is a Node script that came with the template; no `globals` dependency is added.
3. **Existing files.** Format all existing files with Prettier and commit the reformatting separately, so `format:check` is green.
4. **`npm test`.** Keep it as plain `vitest` (watch mode). `CLAUDE.md` forbids the agent from using it.
