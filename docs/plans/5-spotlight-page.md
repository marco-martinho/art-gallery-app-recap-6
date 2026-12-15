# Plan: Issue #5 – Spotlight Page

Status: approved

## Context

Right now nothing handles the route `/`. Once the data loads, `<Routes>` in `src/App.tsx` renders nothing there, so the homepage is just the header and an empty `<main>`. Issue #5 turns `/` into the homepage: one randomly chosen art piece shown as a "spotlight" with its image and its artist's name.

Everything the page needs is already in place:

- `App` fetches the art pieces once with `useSWR`.
- `AppContent` mounts `<Routes>` only after the data has arrived, so a page always receives a full `ArtPiece[]`.
- The `ArtPiece` type (`src/types.ts`) already has `slug`, `name`, `artist` and `imageSource`.
- `src/styles.css` already has design tokens and a starter `.spotlight img { height: 28rem; }` hook.

No new dependencies are needed.

Following the visual direction set in #4, the spotlight should feel like a single featured work hung on the wall: larger than a gallery card, with a prominent wall label.

## User story

**As an** art enthusiast **I want to** see a spotlight art piece **so that** I can get inspirational highlights.

## Acceptance criteria

1. One art piece is randomly selected as a spotlight feature.
2. The image of the selected art piece is displayed.
3. The artist's name for the spotlighted art piece is displayed.
4. The spotlight is available on the route `/`.

Tasks from the issue: write a function that selects a random art piece, and create a component for the Spotlight page. The hint asks for the piece to be picked only once, not on every re-render.

## Implementation approach

### 1. Random helper: `src/utils/getRandomArtPiece.ts`

```ts
export function getRandomArtPiece(artPieces: ArtPiece[]): ArtPiece | undefined {
  return artPieces[Math.floor(Math.random() * artPieces.length)];
}
```

- It's a small random-selection helper, following the MDN `Math.random` example linked in the issue. It isn't pure: it calls `Math.random()`, so the same input can return different pieces. It has no other side effects, so it can be tested on its own by mocking `Math.random`.
- The return type says `| undefined` because an empty array gives `undefined`.

### 2. Page: `src/pages/SpotlightPage/SpotlightPage.tsx`

- Props: `{ artPieces: ArtPiece[] }`, typed in the same file, the same pattern as `GalleryPage`.
- It picks once with a lazy state initializer:
  ```ts
  const [spotlightPiece] = useState(() => getRandomArtPiece(artPieces));
  ```
  Later re-renders keep the stored piece. In development, StrictMode may call the initializer twice, but React keeps a single result, so the piece shown doesn't change.
- It renders `section.page` with a `page-header` (eyebrow "Today's highlight", `<h1>Spotlight</h1>`) followed by `<Spotlight artPiece={spotlightPiece} />`.
- If the array is empty (`spotlightPiece` is `undefined`), it renders a calm `status-message` paragraph ("The collection is empty.") instead of crashing.
- No `<ul>`/`<ol>` anywhere. This keeps the existing App test "does not display the gallery list on other routes" (which renders `/`) green without touching it.

### 3. Component: `src/components/Spotlight/Spotlight.tsx`

- Props: `{ artPiece: ArtPiece }`.
- Markup: `<figure className="spotlight">` containing:
  - `div.spotlight__frame` → `<img src alt="{name} by {artist}">`. The image loads eagerly (no `loading="lazy"`) because it is the hero above the fold.
  - `<figcaption className="spotlight__label">` → the artist as the prominent line (`p.spotlight__artist`) and the title as a smaller italic line (`p.spotlight__title`).
- Headings: the page `h1` is "Spotlight", and the caption uses paragraphs rather than headings, which keeps the outline simple.

### 4. Route: `src/App.tsx`

Add `<Route path="/" element={<SpotlightPage artPieces={artPieces} />} />` next to the `/art-pieces` route. Nothing else in `App` changes.

### 5. Styles: `src/styles.css`, Spotlight section only

- Replace the starter `.spotlight img { height: 28rem; }` with a hero layout:
  - a large matted frame (`--color-mat`, `--shadow-frame`, generous padding)
  - the image capped at `max-height: min(70vh, 40rem)` with `object-fit: contain`, so the whole work is visible whatever its proportions
  - centered on the wall
- Wall label below the frame:
  - the artist in the serif display font at `--text-lg` or larger
  - the title in muted italic
  - a thin `--color-rule` accent, echoing `.art-piece__label`
- Only existing tokens are used, and no other sections change.

## Files

| Action | File                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------ |
| Create | `src/utils/getRandomArtPiece.ts`, `src/utils/getRandomArtPiece.test.ts`                          |
| Create | `src/components/Spotlight/Spotlight.tsx`, `Spotlight.test.tsx`                                   |
| Create | `src/pages/SpotlightPage/SpotlightPage.tsx`, `SpotlightPage.test.tsx`                            |
| Modify | `src/App.tsx` (one `<Route>`), `src/App.test.tsx` (add new tests only; existing tests unchanged) |
| Modify | `src/styles.css` (Spotlight section)                                                             |

## Tests per acceptance criterion

The tests are written test-first, with inline fixtures of 2 pieces as in the existing tests. `afterEach(() => vi.restoreAllMocks())` wherever `Math.random` or `fetch` is mocked.

| AC   | Test                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `getRandomArtPiece`: with `Math.random` mocked to `0` it returns the first piece; with `0.99` it returns the last; with an empty array it returns `undefined`.                                                                                                                                                                                                                                                                            |
| 1    | `SpotlightPage`: with `Math.random` mocked, it shows the expected piece. After a `rerender` with the same props (and `Math.random` now returning a different value), it still shows the same piece. The test checks only that the selection stays the same across re-renders. It doesn't assert how many times `Math.random` or the initializer runs, because React StrictMode deliberately calls lazy initializers twice in development. |
| 2    | `Spotlight`: an `img` named "{name} by {artist}" with the correct `src`.                                                                                                                                                                                                                                                                                                                                                                  |
| 3    | `Spotlight`: the artist's name is shown, and so is the title.                                                                                                                                                                                                                                                                                                                                                                             |
| 2, 3 | `SpotlightPage`: the `h1` "Spotlight" plus the selected piece's image and artist.                                                                                                                                                                                                                                                                                                                                                         |
| edge | `SpotlightPage` with `[]`: shows the empty-collection message and no `img`.                                                                                                                                                                                                                                                                                                                                                               |
| 4    | `App` at `/` with `fetch` mocked and `Math.random` mocked: after loading, the spotlight image and artist of the expected piece are displayed.                                                                                                                                                                                                                                                                                             |
| 4    | Existing `App` test at `/` (no list rendered) keeps passing unchanged.                                                                                                                                                                                                                                                                                                                                                                    |

## Conventions to follow

- `.tsx` components, tests next to the code, Vitest globals (no imports for `test`, `expect` or `vi`).
- Strict TypeScript with no `any`. Props types live in their component files, and `types.ts` stays domain-only.
- Prettier style, and no nested ternaries (sonarjs).
- `App` tests use the existing `renderApp` / `SWRConfig` / `MemoryRouter` helpers in `src/App.test.tsx`.
- Branch `feature/5-spotlight-page`, one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`, and `npm run coverage` to confirm the new files are covered.
- Stage files by name, and never commit sandbox placeholder files.

## Out of scope

- Navigation between Spotlight and Gallery, and the "Page not found" route (#6).
- Linking the spotlight to the details page (#7).
- Favorite button on the spotlight (#8), color palette (#11).
- Keeping the same spotlight across navigation or sessions. Each visit to `/` picks again.
- A "shuffle" button, auto-rotation, animations beyond the existing hover/motion tokens.
- New fields on `ArtPiece`, context or a state library, new dependencies.

## Decisions

1. **Dedicated `Spotlight` component**, not a reused `ArtPiecePreview`. It's a hero layout with an eager image. (User choice.)
2. **Show artist and title**, with the artist prominent. (User choice.)
3. **Pick once with a lazy `useState` initializer** inside `SpotlightPage`, not `useMemo` (which React treats as a cache hint only) and not lifted into `App`.
4. **Empty collection** shows a message instead of crashing.

## Verification

- `npm run test:run`: all new and existing tests pass.
- `npm run check`, `npm run lint`, `npm run format:check`, `npm run build` all succeed. `npm run coverage` shows the new files covered.
- Manual check with `npm run dev`:
  - `/` shows one framed piece with its artist and title.
  - Reloading picks a (likely) different piece.
  - Resizing the window keeps the whole image visible.
  - `/art-pieces` still shows the gallery.
