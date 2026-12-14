# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Art gallery app (Spotlight, Gallery, Favorites, Details pages) that fetches art pieces from `https://example-apis.vercel.app/api/art`. Issues are worked in numeric order; see `README.md`.

## Stack

- React 19, TypeScript (strict), Vite
- React Router (`BrowserRouter` wraps the app in `src/index.tsx`), SWR for data fetching
- Vitest with React Testing Library (jsdom, globals), configured in the `test` block of `vite.config.ts`; `src/setupTests.ts` loads `jest-dom` matchers

## Commands

- `npm run dev`: start the dev server (port 3000)
- `npm run build`: production build
- `npm run check`: type-check with `tsc --noEmit`
- `npm run test:run`: run all tests once
- `npm run test:run -- src/App.test.tsx`: run a single test file (add `-t "name"` to filter by test name)
- `npm run coverage`: run tests with coverage, writes `coverage/lcov.info`
- `npm run lint`: ESLint (`eslint.config.js`)
- `npm run format`: format with Prettier
- `npm run format:check`: check formatting with Prettier

## Conventions

- Components are `.tsx` files.
- Tests sit next to the code as `*.test.tsx`.
- Vitest globals: no imports needed for `test`, `expect` and `vi`.
- Prettier style from `.prettierrc.json` (double quotes, semicolons, `es5` trailing commas).
- One branch and one PR per issue.
- Run `check`, `lint`, `test:run` and `format:check` before a PR.

## Off limits

- Never use `npm test`: it starts Vitest in watch mode. Use `npm run test:run`.
- Never change a test to make it pass.
- Never lower a threshold or disable a rule to make a check green.
- Only do what the current issue asks for.
- Never read or modify `.env` or secret files.
- Never add dependencies the issue does not ask for.
