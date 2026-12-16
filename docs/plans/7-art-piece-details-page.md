# Plan: Issue #7 – Art Piece Details Page

Status: approved

## Context

The Gallery (`/art-pieces`) and the period pages (`/art-periods/:period`) list art pieces through `PaginatedArtPieces` → `ArtPieces` → `ArtPiecePreview`. A preview is a `figure.art-piece` with no link, so nothing leads to a single art piece yet. `App.tsx` mounts `<Routes>` only after SWR has loaded the collection, and passes `artPieces` to every page as a prop. `EpochDetailsPage` already shows the pattern this issue needs: read a slug with `useParams`, look it up, and render a `status-message` when it is unknown.

`PaginatedArtPieces` keeps the current page in `useState`. Leaving the Gallery unmounts it, so today any detail page would send the user back to page 1. This plan fixes that by moving the page into the URL (section 5).

No new dependencies are needed. `Link`, `useParams`, `useNavigate`, `useLocation` and `useSearchParams` all come from `react-router`, which is already installed.

## User story

**As an** art enthusiast **I want to** view detailed information about an art piece **so that** I can learn everything about it.

## Acceptance criteria

From the issue:

1. Clicking on an art piece from the list navigates to the detail page.
2. The details are available on the route `/art-pieces/:slug`, for example `/art-pieces/the-harvesters`.
3. The art piece's image is displayed.
4. The art piece's title is displayed.
5. The art piece's artist is displayed.
6. The art piece's year is displayed.
7. The art piece's genre is displayed.
8. A back button is displayed.
9. Clicking the back button navigates back to the list view.
10. An unknown `slug` shows an "Art piece not found" message instead of crashing.

Tasks from the issue: create a new component for displaying the art piece details, and create a **dynamic route** that renders it, reading the `slug` from the URL with `useParams`.

Added from the planning request (see decision 3):

11. Returning from a detail page shows the same Gallery (or period) page the user left, not page 1.

## Implementation approach

### 1. Type: `src/types.ts`

Add `genre: string` to `ArtPiece` as a **required** field, the same way `year` was added in #6.

**Checked against the live API (2026-12-16):** `https://example-apis.vercel.app/api/art` returns 11 art pieces. Every one has `genre` as a non-empty string: none is missing, `null`, empty or another type. The values are "Landscape Painting", "Portrait Painting", "Pointillist Painting", "Genre Painting", "Japanese Screen Painting", "Ukiyo-e Print", "Portrait Drawing" and "Linoprint". So the field is required, and no "Unknown" fallback is needed. If a later API change dropped `genre` from a piece, the rule would be: make the field optional (`genre?: string`) and show "Unknown".

Because the field is required, every typed `ArtPiece` fixture needs a `genre` value, or `npm run check` fails. That affects 12 test files (listed under **Files**). Only fixture data is added; no assertion changes.

### 2. Details component: `src/components/ArtPieceDetails/ArtPieceDetails.tsx`

The issue's "new component for displaying the art piece details". It's presentational only: props `{ artPiece: ArtPiece }`, with no router hooks, so its tests need no router.

```tsx
<article className="art-piece-details">
  <div className="art-piece-details__frame">
    <img src={imageSource} alt={`${name} by ${artist}`} />
  </div>
  <div className="art-piece-details__label">
    <dl className="art-piece-details__facts">
      <dt>Artist</dt>
      <dd>{artist}</dd>
      <dt>Year</dt>
      <dd>{year}</dd>
      <dt>Genre</dt>
      <dd>{genre}</dd>
    </dl>
  </div>
</article>
```

- **No title in the card.** The page's `h1` (section 3) is the only place the art piece's name appears as text, so the name isn't repeated. The card uses `name` only for the image's `alt`.
- The `alt` text follows `ArtPiecePreview` and `Spotlight` (`"{name} by {artist}"`).
- There's no `loading="lazy"`, because the image is the main content and is above the fold (like `Spotlight`).
- A `<dl>` gives artist, year and genre visible labels and lets the tests find each value by its term.
- `year` is shown as the API gives it (`"ca. 1665"`, `"1503–1506"`), without parsing.

### 3. Details page: `src/pages/ArtPieceDetailsPage/ArtPieceDetailsPage.tsx`

The route component. It follows `EpochDetailsPage`:

```tsx
const { slug } = useParams();
const artPiece = artPieces.find((piece) => piece.slug === slug);

if (!artPiece) {
  return <p className="status-message">Art piece not found</p>;
}
```

- Props: `{ artPieces: ArtPiece[] }`, like every other page.
- Known slug: `section.page` with a `page-header` (eyebrow "The collection", `<h1>` the art piece's name), then the back button, then `<ArtPieceDetails artPiece={artPiece} />`. The `h1` is the page's **single title**: the card below it has no heading of its own (section 2).
- **Back button**, labelled **"Back"** (`<button type="button" className="back-button">Back</button>`). The short label also fits when the user came from a period page, not the Gallery. See section 5:

  ```ts
  const navigate = useNavigate();
  const location = useLocation();
  const cameFromList = hasFrom(location.state);

  function goBack() {
    if (cameFromList) {
      navigate(-1);
    } else {
      navigate("/art-pieces");
    }
  }
  ```

  `location.state` is `unknown`. A small type guard in the page file, `hasFrom(state): state is { from: string }`, checks for an object with a string `from`, so there's no `any` and no unchecked cast.

  The two parts have separate jobs:
  - **`state.from` only identifies** that the user reached this page by clicking a card in a list in this app. The button checks that it's there; it never navigates to its value.
  - **`navigate(-1)` does the actual return**, through browser history. That history entry already holds the exact list URL, `?page=N` included, so the button doesn't have to rebuild it.
  - Without `state.from` (a pasted link, a new tab, a reload), there may be no in-app entry to go back to, and `navigate(-1)` could leave the app. So the button goes to `/art-pieces` instead.

- **Unknown slug:** only the message, like "Historical period not found". The main navigation stays visible, so the user isn't stuck.
- **Scroll to the top on entry** (accepted): a single-page app keeps the scroll position when the route changes. A card clicked in the last row would open the detail page already scrolled down past its header. The page runs `useEffect(() => window.scrollTo(0, 0), [slug])`. It only runs on the detail page, so it doesn't affect how the browser restores the list's scroll position when the user goes back.

### 4. Route: `src/App.tsx`

Add one route next to the Gallery:

```tsx
<Route
  path="/art-pieces/:slug"
  element={<ArtPieceDetailsPage artPieces={artPieces} />}
/>
```

- `/art-pieces` (Gallery) and `/art-pieces/:slug` don't conflict: React Router ranks the static and dynamic paths separately.
- Because routes mount only after loading, a direct visit or a reload of `/art-pieces/the-harvesters` first shows "Loading the collection…" and then the details. `vercel.json` already rewrites every path to `index.html`, so deep links also work after deployment.
- "Art piece not found" appears only once the data has loaded, never while it's loading.

### 5. Links from the list and the Gallery position (investigation)

#### Linking the cards: `src/components/ArtPiecePreview/ArtPiecePreview.tsx`

The card becomes a link, the same way `EpochPage` wraps its cards in a `Link`:

```tsx
const location = useLocation();

<Link
  className="art-piece__link"
  to={`/art-pieces/${slug}`}
  state={{ from: location.pathname + location.search }}
>
  <figure className="art-piece">…unchanged…</figure>
</Link>;
```

- Putting the link in `ArtPiecePreview` makes every list link (Gallery **and** period pages) without changing `ArtPieces` or the pages.
- `<figure>` inside `<a>` is valid HTML. The existing `figure`/`figcaption` structure, the classes and therefore the card styles stay the same.
- `state.from` (path plus `?page=`) marks the navigation as coming from a list. How the back button uses it is described in section 3.
- `ArtPiecePreview` now needs a router. Its four router-less test files (`ArtPiecePreview`, `ArtPieces`, `PaginatedArtPieces`, `GalleryPage`) must render inside `<MemoryRouter>`. That changes only the test setup, with no assertion changed (decision 2).

#### Why the page is lost today

`PaginatedArtPieces` keeps `page` in `useState`. The detail page replaces the Gallery route, so `PaginatedArtPieces` unmounts and its state is gone. Coming back mounts it fresh on page 1.

#### Options compared

| Option                                             | Survives back | Survives reload / shared link | Browser back/forward | Changes                                                        |
| -------------------------------------------------- | ------------- | ----------------------------- | -------------------- | -------------------------------------------------------------- |
| **A. `?page=N` in the URL (`useSearchParams`)**    | yes           | yes                           | yes                  | `PaginatedArtPieces` only                                      |
| B. Lift `page` state into `App`                    | yes           | no                            | no                   | `App`, `GalleryPage`, `EpochDetailsPage`, `PaginatedArtPieces` |
| C. Pass the page in `location.state` and read back | yes           | no                            | partly               | preview, details page, `PaginatedArtPieces`                    |
| D. `sessionStorage`                                | yes           | yes                           | no                   | `PaginatedArtPieces`, plus storage handling                    |

**Recommendation: A.** The page lives in the URL like the slug does. That's the React Router way of keeping UI position, it needs no new state in `App` and no storage, and the Gallery and every period page get it at once, because both use `PaginatedArtPieces`.

#### Option A in `src/components/PaginatedArtPieces/PaginatedArtPieces.tsx`

- Replace `useState(0)` with `useSearchParams()`. The URL holds a **1-based** page (`/art-pieces?page=2`), and the component keeps working with a 0-based index inside.
- Parsing: `Number(searchParams.get("page"))`. A missing, non-integer or `< 1` value means page 1. A value past the end is clamped to the last page by the existing `currentPage` clamp. So `?page=abc`, `?page=0` and `?page=99` never crash or show an empty list.
- `goToPage` sets `page` and keeps any other search params. Page 1 **removes** the param, so the plain `/art-pieces` URL stays clean.
- Every page change **pushes** a history entry (default `setSearchParams`), so the browser's back button steps back through the pages. That matches how the URL now describes the page.
- The existing `scrollIntoView` call on a page change stays as it is.
- `EpochDetailsPage` keeps `key={period.slug}`. Moving to another period via a link has no `?page=`, so it starts on page 1 anyway; the key does no harm.

#### The back button and history

The back button's logic is in section 3. What that means for the lists:

- Because `navigate(-1)` returns to the history entry the user left, `?page=N` comes back with it. Browsers with the default `history.scrollRestoration = "auto"` usually also restore the scroll position of that entry, because the list re-renders synchronously from data already in memory. This is checked manually, not promised (see **Verification**).
- From a period page, back returns to that period's list, including its `?page=N`. That's "the list view" the user came from. Period pages use `PaginatedArtPieces` too, so they get the same behavior as the Gallery.

### 6. Styles: `src/styles.css`

New **Details** section, built only from existing tokens and the existing glass-card look:

- `.art-piece-details` joins the shared glass-card rules (dark glossy glass, square corners, inner 1px black frame) by adding it to the **base, `::after`, frame and image selectors only**. It's **not** added to the `:hover` lift or `:active` rules, because the card isn't clickable.
- Layout: two columns on wide screens (artwork left in a large frame, label right), one column up to 40rem. The artwork is contained in its frame (never cropped), with a max height so a portrait painting fits the screen.
- `.art-piece-details__facts`: `dt` as small uppercase labels like the eyebrows (`--text-xs`, weight 600, `0.16em` spacing) in white on the card, with `dd` values in `--text-md`. Small labels use strong contrast (white on near-black), following the design feedback from #6.
- `.back-button`: the same small glass tile as `.pager__button` (shared rule). It sits on the left above the card, with a red `:focus-visible` outline and no motion under `prefers-reduced-motion`.
- `.art-piece__link`: `display: flex`, `color: inherit`, `text-decoration: none` and a red `:focus-visible` outline like `.epoch-card__link`. `.art-list > li > .art-piece` becomes `.art-list > li > .art-piece__link > .art-piece` (or the link gets `flex: 1`), so the cards stay identical in height.
- The unused starter `.details img` rule stays untouched, and the new class names avoid it.

## Files

| Action | File                                                                                                                                                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `src/components/ArtPieceDetails/ArtPieceDetails.tsx`, `ArtPieceDetails.test.tsx`                                                                                                                                                                                                      |
| Create | `src/pages/ArtPieceDetailsPage/ArtPieceDetailsPage.tsx`, `ArtPieceDetailsPage.test.tsx`                                                                                                                                                                                               |
| Modify | `src/App.tsx` (one route), `src/App.test.tsx` (new tests; existing tests only get `genre` in fixtures)                                                                                                                                                                                |
| Modify | `src/types.ts` (`genre: string`)                                                                                                                                                                                                                                                      |
| Modify | `src/components/ArtPiecePreview/ArtPiecePreview.tsx` (card link with `state.from`)                                                                                                                                                                                                    |
| Modify | `src/components/PaginatedArtPieces/PaginatedArtPieces.tsx` (`?page=` via `useSearchParams`)                                                                                                                                                                                           |
| Modify | `src/styles.css` (Details section, back button, card link)                                                                                                                                                                                                                            |
| Modify | `genre` added to fixtures only: `fetcher.test.ts`, `Spotlight.test.tsx`, `SpotlightPage.test.tsx`, `EpochPage.test.tsx`, `EpochDetailsPage.test.tsx`, `getRandomArtPiece.test.ts`, `periods.test.ts`                                                                                  |
| Modify | `genre` in fixtures **and** a `MemoryRouter` wrapper, no assertion changed (decision 2): `ArtPiecePreview.test.tsx`, `ArtPieces.test.tsx`, `PaginatedArtPieces.test.tsx`, `GalleryPage.test.tsx`; new tests are added to `ArtPiecePreview.test.tsx` and `PaginatedArtPieces.test.tsx` |

## Tests per acceptance criterion

Tests are written test-first with small inline fixtures. Router-dependent components render inside `MemoryRouter`, and route components inside `Routes` with their path pattern, as `EpochDetailsPage.test.tsx` does. Clicks use `@testing-library/user-event`. `afterEach(() => vi.restoreAllMocks())` wherever `fetch` or `window.scrollTo` is mocked.

| AC       | Test                                                                                                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3        | `ArtPieceDetails`: the image named "{name} by {artist}" has the art piece's `src`.                                                                                                                                                      |
| 4        | `ArtPieceDetailsPage`: the art piece's name is the page's only heading at level 1, and appears once as visible text. `ArtPieceDetails` on its own renders no heading.                                                                   |
| 5–7      | `ArtPieceDetails`: the terms "Artist", "Year" and "Genre" are each followed by the right value (`dt` → next `dd`), including a year with a prefix such as `"ca. 1704"` shown unchanged.                                                 |
| 2        | `ArtPieceDetailsPage` at `/art-pieces/the-harvesters` (inside `Routes` with `/art-pieces/:slug`): the `h1` "The Harvesters" and that piece's image, and no other piece's.                                                               |
| 10       | `ArtPieceDetailsPage` at `/art-pieces/unknown`: "Art piece not found", no `h1`, no image, no crash.                                                                                                                                     |
| 8        | `ArtPieceDetailsPage`: a button named "Back".                                                                                                                                                                                           |
| 9        | `ArtPieceDetailsPage` with history `["/art-pieces?page=2", { pathname: "/art-pieces/x", state: { from: "/art-pieces?page=2" } }]`: clicking Back shows the list route with `?page=2` (checked with a small location probe route).       |
| 9        | `ArtPieceDetailsPage` with history `["/art-periods/modern-art?page=2", { pathname: "/art-pieces/x", state: { from: "/art-periods/modern-art?page=2" } }]`: clicking Back shows `/art-periods/modern-art?page=2`.                        |
| 9        | `ArtPieceDetailsPage` with `state.from` set to a **different** list than the previous history entry: Back still shows the previous entry. This proves `from` only identifies the case and `navigate(-1)` does the return.               |
| 9        | `ArtPieceDetailsPage` opened directly (single entry, no state): clicking Back shows `/art-pieces`.                                                                                                                                      |
| —        | `ArtPieceDetailsPage`: with `window.scrollTo` stubbed (jsdom doesn't implement it), it's called with `(0, 0)` on mount, and again when the slug changes.                                                                                |
| 1        | `ArtPiecePreview`: the card is a link with `href="/art-pieces/{slug}"`; the image and heading are inside it.                                                                                                                            |
| 11       | `PaginatedArtPieces` at `?page=2`: shows pieces 25–30. Clicking `>>` from page 1 sets `?page=2`; `<<` back to page 1 removes the param. `?page=abc`, `?page=0` show page 1; `?page=99` shows the last page.                             |
| 1, 9, 11 | `App` **Gallery**: on `/art-pieces` with 30 pieces, go to page 2, click a card → its `h1` is shown; click Back → page 2 of the Gallery is shown again (pieces 25–30).                                                                   |
| 1, 9, 11 | `App` **period page**: 30 pieces dated in the 19th century (for example `year: "1850"`), on `/art-periods/modern-art`, go to page 2, click a card → its `h1` is shown; click Back → page 2 of Modern Art is shown again (pieces 25–30). |
| 2        | `App` at `/art-pieces/the-harvesters` directly: "Loading the collection…", then the details. Added to the existing "exactly one navigation" `test.each` as a new row.                                                                   |
| 10       | `App` at `/art-pieces/unknown`: "Art piece not found" after loading, and the navigation is still there.                                                                                                                                 |
| —        | All existing tests keep passing. Their only changes are `genre` in fixtures and, in four files, the `MemoryRouter` wrapper.                                                                                                             |

The back-navigation tests cover **both** list kinds with pagination: the Gallery (`/art-pieces?page=2`) and a period page (`/art-periods/modern-art?page=2`). Each is covered once in the page unit test and once end to end in `App`.

## Conventions to follow

- `.tsx` components, tests next to the code, Vitest globals (no imports for `test`, `expect` or `vi`).
- Strict TypeScript with no `any`. Props types live in their component files, and `types.ts` stays domain-only.
- Prettier style, and no nested ternaries (sonarjs).
- `App` tests use the existing `renderApp` / `SWRConfig` / `MemoryRouter` helpers in `src/App.test.tsx`.
- Branch `feature/7-art-piece-details-page` (already checked out), one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`, and `npm run coverage` to confirm the new files are covered.
- Stage files by name, and never commit sandbox placeholder files or the untracked assets in `public/`.

## Out of scope

- Favorites, the favorite button, the color palette and comments on the details page (#8 onward; the starter `.favorite-button`, `.palette` and `.comments` CSS stays untouched).
- Linking the Spotlight or the Epoch overview cards to the details page. The issue asks for "an art piece from the list". The Epoch cards already link to their period.
- Previous / next art piece navigation on the details page.
- Restoring the exact scroll position by hand (for example by scrolling to the clicked card). The browser's own restoration is relied on and checked manually.
- New dependencies, context or a state library.

## Decisions

1. **`genre` is required** on `ArtPiece`, because the live API has it as a non-empty string on all 11 pieces (section 1). `genre` values are added to fixtures in 12 test files (no assertion changes), as `year` was in #6.
2. **The card link lives in `ArtPiecePreview`**, so four existing router-less test files get a `MemoryRouter` wrapper. Only the render setup changes, not an assertion. The alternative, putting the link in `ArtPieces`, would still need the same wrappers in three of the four files, so it saves nothing.
3. **Gallery position via `?page=N`** (option A). `state.from` identifies a navigation that started in a list; `navigate(-1)` performs the return through browser history. Without `state.from`, the button goes to `/art-pieces`.
4. **One title:** the page's `h1` is the only title. The details card doesn't repeat the name.
5. **Scroll to the top** on entering a detail page is accepted.
6. **Back button label:** "Back".

## Open questions

None. All earlier questions are resolved above (genre: decision 1, title: decision 4, scroll: decision 5, label: decision 6).

## Verification

- `npm run test:run`: all new and existing tests pass.
- `npm run check`, `npm run lint`, `npm run format:check`, `npm run build` all succeed. `npm run coverage` shows the new files covered.
- Manual check with `npm run dev`:
  - Clicking a Gallery card opens `/art-pieces/{slug}` with image, title, artist, year and genre.
  - Gallery page 2 → a card → Back returns to `/art-pieces?page=2`, showing the same group, ideally at the same scroll position (note whether the browser restores it).
  - The same from a period page (`/art-periods/modern-art`) returns to that period. The live data has only 11 pieces (one page), so `?page=2` is checked by the `App` tests, not by hand.
  - A card in the last row opens the detail page at the top, with the `h1` visible.
  - Reloading `/art-pieces?page=2` stays on page 2; the browser's back button steps through the Gallery pages.
  - Opening `/art-pieces/the-harvesters` in a new tab, Back goes to `/art-pieces`, not out of the app.
  - `/art-pieces/unknown` shows "Art piece not found"; `?page=abc` and `?page=99` don't break the Gallery.
  - Keyboard: cards are focusable links with a visible focus ring; the Back button is reachable and visible on focus; the details layout stacks cleanly on a phone width.
