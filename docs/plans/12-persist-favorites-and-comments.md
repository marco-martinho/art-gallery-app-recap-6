# Plan: Issue #12 – Persist Favorites and Comments in the Browser

Status: approved

## Context

`src/App.tsx` holds the app's own information on the art pieces as `useState<ArtPieceInfo[]>([])`, above the `<Routes>`, and passes it to every page (`favoriteProps`; the details page also gets `onAddComment`). The art pieces are fetched with SWR from `https://example-apis.vercel.app/api/art` and never changed; `ArtPieceInfo` entries are linked to them by slug.

The state changes in exactly two places, both in `App` and both with functional updates through the pure helpers in `src/utils/artPiecesInfo.ts`:

- `handleToggleFavorite` → `toggleFavorite(current, slug)`
- `handleAddComment` → builds `{ id: crypto.randomUUID(), text, date: ISO string }` → `addComment(current, slug, comment)`

`ArtPieceInfo` (`{ slug, isFavorite, comments? }`) and `ArtPieceComment` (`{ id, text, date }`) are plain JSON: dates are already ISO strings, so `JSON.stringify` and `JSON.parse` round-trip them without conversion.

Nothing in `src/` uses `localStorage` yet, and there is no storage hook or utility. No new dependency is needed.

**Test isolation:** jsdom's `localStorage` is shared by all tests of one file, and nothing clears it today (`setupTests.ts` only loads jest-dom; `App.test.tsx` only restores mocks and timers). Once the state is saved, favorites and comments from earlier `App.test.tsx` tests would leak into later ones (for example "adds a comment…" expects "No comments yet."). The affected test files clear the storage themselves (decision 4).

## User story

**As an** art enthusiast **I want** my favorites and comments to be saved **so that** my data remains accessible even when I close or refresh the app.

## Acceptance criteria

From the issue:

1. All favorite flags and comments on art pieces are persisted across browser reloads.
2. Without any data in the local storage, the app still works.

Added in planning (see decisions):

3. Malformed JSON, or stored data that does not have the expected shape, is ignored: the app starts with no saved information (`[]`).
4. A blocked or full `localStorage` (reading or writing throws) does not stop the gallery from working.
5. The art pieces are still fetched from the API; only `ArtPieceInfo[]` is stored.

## Decisions

1. **Storage key:** `"art-gallery:art-pieces-info"`, namespaced so it does not collide with other apps on the same origin.
2. **Validation of the minimum structure:** the parsed value must be an array whose every entry is an object with a string `slug`, a boolean `isFavorite` and, if present, `comments` as an array of objects with string `id`, `text` and `date`. Otherwise the whole value is discarded and `[]` is used. One invalid entry therefore drops all saved entries; the next save overwrites the stored value with valid data.
3. **Storage errors:** both reading and writing are wrapped in `try/catch`. A failed read starts with `[]`; a failed write keeps the in-memory state working for the session. Nothing is logged.
4. **Test isolation scoped to the affected files:** `localStorage.clear()` in `beforeEach` of `src/App.test.tsx` and of the new `src/utils/artPiecesInfoStorage.test.ts`, not globally in `setupTests.ts`. This adds setup only; no existing assertion changes.
5. **Storage code in its own module:** `src/utils/artPiecesInfoStorage.ts`, separate from `artPiecesInfo.ts`, which holds only pure functions.
6. **State stays in `App`:** a lazy initialiser and one `useEffect`, as in the issue's hint; no custom hook.

## Implementation approach

One `feat:` commit on `feature/12-persist-favorites-and-comments`, after the `docs:` commit for this plan.

### 1. Storage utility: `src/utils/artPiecesInfoStorage.ts` (new)

- `export const ART_PIECES_INFO_STORAGE_KEY = "art-gallery:art-pieces-info";`
- `isArtPieceComment(value: unknown): value is ArtPieceComment`: a non-null object with string `id`, `text` and `date`.
- `isArtPieceInfo(value: unknown): value is ArtPieceInfo`: a non-null object with string `slug`, boolean `isFavorite`, and `comments` either missing or an array whose every item passes `isArtPieceComment`.
- `loadArtPiecesInfo(): ArtPieceInfo[]`:

  ```ts
  export function loadArtPiecesInfo(): ArtPieceInfo[] {
    try {
      const stored = localStorage.getItem(ART_PIECES_INFO_STORAGE_KEY);
      if (stored === null) {
        return [];
      }
      const parsed: unknown = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.every(isArtPieceInfo)
        ? parsed
        : [];
    } catch {
      return [];
    }
  }
  ```

- `saveArtPiecesInfo(artPiecesInfo: ArtPieceInfo[]): void`: `localStorage.setItem(ART_PIECES_INFO_STORAGE_KEY, JSON.stringify(artPiecesInfo))` inside `try/catch`.

### 2. App state: `src/App.tsx`

```tsx
const [artPiecesInfo, setArtPiecesInfo] =
  useState<ArtPieceInfo[]>(loadArtPiecesInfo); // read once, on the first render

useEffect(() => {
  saveArtPiecesInfo(artPiecesInfo);
}, [artPiecesInfo]);
```

- Import `useEffect` and the two storage functions; update the comment above the state.
- Handlers, helpers, props and pages stay unchanged; the SWR fetch is untouched.
- On the first render the effect writes the loaded value back: harmless (`[]` for empty storage; valid data replaces malformed data).
- Saved entries without a matching fetched art piece are already ignored by the pages, which look entries up by slug.

## Tests

### `src/utils/artPiecesInfoStorage.test.ts` (new)

`beforeEach(() => localStorage.clear())`.

- returns `[]` when nothing is stored (AC 2)
- returns a stored list as stored, with comments (AC 1)
- returns an entry without `comments` as stored
- returns `[]` for malformed JSON, without throwing (AC 3)
- returns `[]` for valid JSON that is not an array (`{}`) (AC 3)
- returns `[]` for an array with a non-object entry (`[1]`, `[null]`) (AC 3)
- returns `[]` for an entry without a string `slug` or without a boolean `isFavorite` (AC 3)
- returns `[]` when `comments` is not an array (AC 3)
- returns `[]` for a comment without a string `id`, `text` or `date` (AC 3)
- returns `[]` when reading the storage throws (`getItem` spied to throw) (AC 4)
- `saveArtPiecesInfo` writes the JSON string under the key (AC 1)
- `saveArtPiecesInfo` does not throw when writing fails (`setItem` spied to throw) (AC 4)
- a saved list loads back unchanged (round-trip) (AC 1)

### `src/App.test.tsx`

Add `localStorage.clear()` to the existing top-level `beforeEach` (decision 4). New tests only; no existing test is changed. `renderApp` creates a fresh SWR cache on every call, so `unmount()` and rendering again simulates a browser refresh.

- saves a favorite marked in the Gallery to the storage (AC 1)
- keeps a favorite after a refresh: mark, unmount, render again → still marked, listed on `/favorites` (AC 1)
- keeps a comment after a refresh: write a comment, unmount, render again on `/art-pieces/the-harvesters` → comment and date shown (AC 1)
- shows favorites and comments that were already stored before the app starts (AC 1, AC 5)
- works with empty storage: Gallery renders, nothing marked, Favorites shows its empty state (AC 2)
- works with malformed storage: the app renders, and the first change replaces the stored value with valid JSON (AC 3)

### Before the PR

`npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`.

## Files

| File                                     | Change                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `src/utils/artPiecesInfoStorage.ts`      | new: key, type guards, `loadArtPiecesInfo`, `saveArtPiecesInfo`           |
| `src/utils/artPiecesInfoStorage.test.ts` | new: unit tests                                                           |
| `src/App.tsx`                            | lazy initialiser, `useEffect` save                                        |
| `src/App.test.tsx`                       | `localStorage.clear()` in `beforeEach`, new persistence and refresh tests |

## Conventions followed

- Utility in `src/utils/`, test next to it; Vitest globals, React Testing Library queries by role and name.
- TypeScript strict: parsed JSON is `unknown` and narrowed with type guards, no `any`.
- Prettier style (double quotes, semicolons, `es5` trailing commas).
- No new dependencies. One branch, one PR: `feature/12-persist-favorites-and-comments`.

## Out of scope

- Persisting `spotlightSlug` (it lasts for the session by design).
- Syncing between tabs (`storage` event), versioning or migrating the stored data.
- Keeping valid entries when others are invalid (the whole value is discarded).
- A generic `useLocalStorageState` hook or a storage library.
- Changes to the helpers in `artPiecesInfo.ts`, the pages or `setupTests.ts`.
