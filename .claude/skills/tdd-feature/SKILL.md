---
name: tdd-feature
description: Implement an approved feature plan using test-driven development.
argument-hint: "<path-to-plan-file>"
disable-model-invocation: true
---

# TDD Feature

Implement the approved feature plan provided in $ARGUMENTS.

## Instructions

1. Read the complete approved plan.
2. Review the relevant existing code and tests.
3. Confirm that the current branch is the feature branch associated with the plan.
4. Follow the plan and its acceptance criteria in their documented order.
5. Do not introduce unplanned features, refactoring or dependencies.

## Test-driven development workflow

Work on one acceptance criterion at a time.

For each criterion:

1. Identify the expected behaviour and relevant test.
2. Write the test before implementing the functionality.
3. Run the test and confirm that it fails for the expected reason.
4. If the test does not fail as expected, investigate before proceeding.
5. Implement the smallest amount of code necessary to make the test pass.
6. Run the test again and confirm it passes.
7. Refactor only when necessary, keeping all tests green.

## Completion checks

After implementing all acceptance criteria:

- Run the complete test suite using `npm run test:run`.
- Run the project's lint, formatting and type-check scripts where available.
- Fix issues introduced by the implementation.
- Review the final changes against the approved plan.
- Report the tests and checks performed and their results.
- Identify any remaining limitations or deviations.

Do not weaken tests, remove assertions or change quality thresholds to obtain a passing result.

Do not commit, push or open a pull request unless explicitly instructed to do so.

