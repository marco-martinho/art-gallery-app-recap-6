# Plan: Issue #6 – App Navigation Design

Status: approved

## Context

The app has two pages, Spotlight (`/`) and Gallery (`/art-pieces`), but no way to move between them. `src/App.tsx` renders a `site-header` with the "Art Gallery" wordmark, then `<main>` with `AppContent`. `AppContent` shows the error or loading message first and mounts `<Routes>` only once the data has arrived. There is no catch-all route, so an unknown URL renders an empty `<main>`.

Issue #6 adds a shared `Navigation` component and a "Page not found" route. By user decision, this issue also brings over the **Epoch** feature from Recap 5 ([PR #13](https://github.com/marco-martinho/art-gallery-app/pull/13)):

- an Epoch overview at `/epoch` with four art periods and one random representative artwork each
- a period detail page at `/art-periods/:period` listing every artwork of that period

The Recap 5 behaviour is kept, adapted to Recap 6's structure (`pages/` plus `components/`), its types and its design tokens.

No new dependencies are needed. `NavLink` and `useParams` come from `react-router`, which is already installed.

## User story

**As an** art enthusiast **I want to** switch between the Spotlight and Gallery views **so that** I can navigate the app easily.

## Acceptance criteria

From the issue:

1. A navigation link labeled "Spotlight" is displayed.
2. A navigation link labeled "Gallery" is displayed.
3. Clicking "Spotlight" shows the Spotlight page.
4. Clicking "Gallery" shows the Gallery page.
5. The link of the current page is visually highlighted.
6. Unknown URLs show a "Page not found" message.

Added by user decision (Epoch, from Recap 5):

7. A navigation link labeled "Epoch" is displayed, and clicking it shows the Epoch page at `/epoch`.
8. The Epoch page shows four periods: Historical Art (X–XVII), Early Modern Art (XVIII), Modern Art (XIX), Contemporary Art (XX–XXI).
9. Each period shows one randomly selected representative artwork from that period, picked once (not on every re-render).
10. Each period links to `/art-periods/:period`, which lists all artworks of that period.
11. An unknown period slug shows a "Historical period not found" message instead of crashing.

Tasks from the issue: create a `Navigation` component that renders all links, and render it only once so that it appears on all pages. The hint asks for `NavLink`, with `end` on the link to `/`.

## Implementation approach

### 1. Type: `src/types.ts`

Add `year: string` to `ArtPiece` as a **required** field (user decision). The API returns the year as a string. The live data has been verified: all 11 artworks contain a four-digit year, some with a "ca." prefix (for example `"ca. 1665"`) and some as a range (for example `"1503–1506"`).

Because the field is required, every typed `ArtPiece` fixture in the existing tests needs a `year` value added, or `npm run check` fails. This is accepted: only fixture data is added, and no existing assertion changes.

### 2. Period data and filtering: `src/utils/periods.ts`

Recap 5 copied the same `periods` array and filter into two components. Here they live in one small module that both pages import:

```ts
export type Period = {
  slug: string;
  title: string;
  centuries: string; // label, e.g. "X–XVII"
  centuryNumbers: number[];
};

export const PERIODS: Period[] = [
  {
    slug: "historical-art",
    title: "Historical Art",
    centuries: "X–XVII",
    centuryNumbers: [10, 11, 12, 13, 14, 15, 16, 17],
  },
  {
    slug: "early-modern-art",
    title: "Early Modern Art",
    centuries: "XVIII",
    centuryNumbers: [18],
  },
  {
    slug: "modern-art",
    title: "Modern Art",
    centuries: "XIX",
    centuryNumbers: [19],
  },
  {
    slug: "contemporary-art",
    title: "Contemporary Art",
    centuries: "XX–XXI",
    centuryNumbers: [20, 21],
  },
];

export function getArtPiecesOfPeriod(
  artPieces: ArtPiece[],
  period: Period
): ArtPiece[] {
  return artPieces.filter((artPiece) => {
    const year = Number(artPiece.year.match(/\d{4}/)?.[0]);
    return period.centuryNumbers.includes(Math.ceil(year / 100));
  });
}
```

- The century logic is exactly Recap 5's: take the first four-digit number in `year`, then `Math.ceil(year / 100)`. So 1700 is the 17th century and 1701 the 18th. A "ca." prefix is skipped, and a range counts by its start year. Every artwork in the live data has a four-digit year, so every artwork falls into a period. There's no date-parsing abstraction beyond this one line.
- Field names follow Recap 5 (`title`, `slug`). `years` is renamed to `centuries` and `centuries` to `centuryNumbers`, so the names say what they hold. See open question 3.

### 3. Navigation: `src/components/Navigation/Navigation.tsx`

```tsx
<nav className="site-nav" aria-label="Main">
  <NavLink to="/" end>
    Spotlight
  </NavLink>
  <NavLink to="/art-pieces">Gallery</NavLink>
  <NavLink to="/epoch">Epoch</NavLink>
</nav>
```

- `NavLink` adds the `active` class and `aria-current="page"` to the current link. `end` keeps Spotlight from being active on every page.
- **No `<ul>`/`<li>`**: the existing `App` tests call `findByRole("list")` on `/art-pieces`, which fails if a second list exists, and check that no list is rendered on `/`. Plain links inside `<nav>` keep those tests green without touching them.
- Styles go in `src/styles.css`, not a separate `Navigation.css` as in Recap 5, following the Recap 6 convention of one stylesheet.

### 4. App layout and routes: `src/App.tsx`

- Render `<Navigation />` once, inside `<header className="site-header">` below the wordmark, outside `AppContent`. That way it also shows while loading and on error. Recap 5 placed it below the title as well.
- Add three routes inside the existing `<Routes>`:
  ```tsx
  <Route path="/epoch" element={<EpochPage artPieces={artPieces} />} />
  <Route path="/art-periods/:period" element={<EpochDetailsPage artPieces={artPieces} />} />
  <Route path="*" element={<p className="status-message">Page not found</p>} />
  ```
- Because routes mount only after loading, an unknown URL first shows "Loading the collection…" and then "Page not found". If the fetch fails, the error message shows instead. This keeps the existing loading and error behaviour.

### 5. Epoch overview: `src/pages/EpochPage/EpochPage.tsx`

- Props: `{ artPieces: ArtPiece[] }`, the same pattern as the other pages.
- Picks the representatives once with a lazy state initializer, as `SpotlightPage` and Recap 5 do, reusing the existing `getRandomArtPiece`:
  ```ts
  const [representatives] = useState(() =>
    PERIODS.map((period) => ({
      period,
      artPiece: getRandomArtPiece(getArtPiecesOfPeriod(artPieces, period)),
    }))
  );
  ```
- **Empty array:** `getRandomArtPiece` already handles it safely. Its return type is `ArtPiece | undefined`. For an empty array, `Math.floor(Math.random() * 0)` is `0` and `[][0]` is `undefined`, so it returns `undefined` without throwing. The existing test "returns undefined for an empty collection" covers it. The helper stays unchanged. `EpochPage` only has to check `artPiece` before rendering the image, and TypeScript enforces that check.
- Renders `section.page` with a `page-header` (eyebrow "Through the centuries", `<h1>Epoch</h1>`), then a `div.epoch-list` grid with one `article.epoch-card` per period:
  - a `Link` to `/art-periods/{slug}` wrapping the framed image (`alt="{name} by {artist}"`, `loading="lazy"`) and an `<h2>` "{title} ({centuries})"
- **Empty period:** Recap 5 rendered an empty card. Here the card still shows the period title link, with a short "No artworks from this period yet." in place of the image, so all four periods always appear. See open question 2.
- No `<ul>` here either, matching Recap 5's `section`/`article` structure.

### 6. Period detail: `src/pages/EpochDetailsPage/EpochDetailsPage.tsx`

- Reads `period` with `useParams` and looks it up in `PERIODS`.
- Unknown slug: renders `<p className="status-message">Historical period not found</p>`, Recap 5's text.
- Known slug: `section.page` with a `page-header` (eyebrow "Epoch", `<h1>` "{title} ({centuries})"), then **the existing `ArtPieces` component** with the filtered pieces. That component renders `ArtPiecePreview` for each piece, so the detail page looks exactly like the Gallery.
- Empty period: "No artworks from this period yet." instead of an empty list.
- Recap 5's `epoch-art-list` two-column variant is dropped, since the Gallery grid is already responsive.

### 7. Styles: `src/styles.css`

- **Replace** the starter `nav { position: fixed; bottom: 0; background: #222 }`, `nav a` and `nav a.active` rules with a `.site-nav` section built from existing tokens:
  - links in the UI font, small caps or small uppercase in `--color-ink-muted`
  - hover darkens to `--color-ink`
  - `.active` uses `--color-ink` with an `--color-accent` underline bar, like a wall label marker
  - visible `:focus-visible` outline
  - transitions guarded by `prefers-reduced-motion`
- `.site-header` lays out the logo and the nav; its final grid layout is described under **Header** in section 8.
- **Epoch section:** `.epoch-list` and `.epoch-card` styles; the final card look (shared with `.art-piece` and `.spotlight`) and grid are described under **Cards** and **Grid and pages** in section 8.
- The rest of the visual design was added to this issue later; see **8. Design** below.

### 8. Design (added to the issue's scope after review)

The issue covers navigation **and** design. The design was iterated in a static preview and approved before it went into the app:

- **Assets:** only `public/BG2.png`, `public/font2.png`, `public/Comfortaa-Light.ttf` and `public/Comfortaa-SemiBold.ttf` are used.
- **Font:** Comfortaa everywhere, loaded with two `@font-face` rules: `Comfortaa-Light.ttf` as weight 300 (`--weight-small`, smaller text and body) and `Comfortaa-SemiBold.ttf` as weight 600 (`--weight-large`, titles, labels, nav, artist names). `font-synthesis: none` so no bold or italic is faked; the cards use no italic.
- **Colors:** white paper (`--color-paper: #fefefe`, the white of BG2.png), ink text (`--color-ink: #1f1c18`), red accent (`--color-accent: #b3261e`) for the subtitle and nav links, and the steel blue of the broken glass (`--color-glass: #3b7bbf`) for the nav marker.
- **Logo:** `public/font2.png` (1538×225, transparent) replaces the text wordmark as an `<img className="site-header__logo" alt="Art Gallery" width={1538} height={225}>`, upper-left, on the white band with no box behind it, keeping its proportions (`height: auto`). Width `clamp(27rem, 54vw, 45rem)` on desktop, `clamp(25.5rem, 69vw, 36rem)` up to 64rem, `min(100%, 30rem)` up to 40rem (phones).
- **Header:** `.site-header` is a two-column grid (`1fr auto`) at the content width (72rem). The logo spans its own row; the nav sits in the right column of the next row, with a 4rem gap (`--logo-gap`, 2.5rem on phones) below the logo. The page's `.page-header` is lifted by one nav-line height (`--nav-line`) so its red subtitle ("The collection", …) shares the nav's line. On phones the nav gets its own left-aligned line under the logo and the subtitle follows 2.5rem below it. Page titles are `clamp(1.75rem, 4vw, 2.75rem)`.
- **Navigation:** small uppercase links (`--text-xs`, weight 600, `0.16em` letter spacing) in the accent red; a 2px glass-blue bar grows from the left under the hovered link and stays under the `.active` one; red `:focus-visible` outline; transitions off under `prefers-reduced-motion`.
- **Background:** `public/BG2.png` (1080×1920, pure white for its top 12%) on every page via `body::before`. It fits the screen width exactly (never stretched, `aspect-ratio: 1080 / 1920`), scrolls with the page so the photo can be scrolled to its end, and is shifted so its white band is just tall enough for the logo and nav (`--header-white`: 14.5rem, 13rem up to 64rem, 10rem up to 40rem). Where a page is longer than the photo, its last 6% fades into the page white.
- **Cards:** Gallery and period pages (`.art-piece`), Spotlight (`.spotlight`) and Epoch overview (`.epoch-card`) share one style: dark glossy glass (86% opaque near-black with a diagonal white sheen, `backdrop-filter: blur(6px) saturate(1.3)`), square corners, a polished top edge and cast shadow, and a 1px black inner frame 6px inside the edge. The image area has a fixed ratio (4:5 for `.art-piece` and `.spotlight`, 4:3 for `.epoch-card`); artworks are contained in it (never cropped or stretched) with a 1px black border. The card text sits in its own 1px black frame in white: title in Light, artist larger in SemiBold. On hover the card lifts 10px, scales to 1.03 with a deeper shadow and the artwork slowly zooms to 1.045; while pressed, the three lines (inner frame, artwork border, text frame) turn white. With reduced motion the card only scales, without lift or zoom. The Spotlight card is centered, at most 32rem wide.
- **Grid and pages:** `.art-list` is a grid of identical cards (`grid-auto-rows: 1fr`), each at least 14rem and at most 4 per row (4 at the widest layout, 3 on tablets, 1 on phones), with a 4rem row gap and 2.5rem column gap. `.epoch-list` has two columns (one up to 40rem) with the same gaps. Gallery and period pages show at most 24 art pieces at a time (`PAGE_SIZE`); with more, `<<` and `>>` glass buttons (`PaginatedArtPieces`, styled like the cards) appear on the right, above and below the cards. The page is kept in component state, so the existing component tests need no router.
- Markup changes: the logo `<img>`, and `PaginatedArtPieces` in `GalleryPage` and `EpochDetailsPage`. Everything else is CSS.

## Files

| Action | File                                                                                                                                                                                                    |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `src/components/Navigation/Navigation.tsx`, `Navigation.test.tsx`                                                                                                                                       |
| Create | `src/utils/periods.ts`, `periods.test.ts`                                                                                                                                                               |
| Create | `src/pages/EpochPage/EpochPage.tsx`, `EpochPage.test.tsx`                                                                                                                                               |
| Create | `src/pages/EpochDetailsPage/EpochDetailsPage.tsx`, `EpochDetailsPage.test.tsx`                                                                                                                          |
| Modify | `src/App.tsx` (Navigation plus three routes), `src/App.test.tsx` (new tests; existing tests only get `year` in fixtures)                                                                                |
| Modify | `src/types.ts` (`year: string`)                                                                                                                                                                         |
| Modify | `src/styles.css` (replace starter `nav` rules, header layout, Epoch section, design)                                                                                                                    |
| Modify | `year` added to fixtures only: `fetcher.test.ts`, `ArtPiecePreview.test.tsx`, `ArtPieces.test.tsx`, `Spotlight.test.tsx`, `GalleryPage.test.tsx`, `SpotlightPage.test.tsx`, `getRandomArtPiece.test.ts` |

## Tests per acceptance criterion

Tests are written test-first with small inline fixtures. Router-dependent components render inside `MemoryRouter`. `afterEach(() => vi.restoreAllMocks())` wherever `Math.random` or `fetch` is mocked. Clicks use `@testing-library/user-event`, which is already installed.

| AC      | Test                                                                                                                                                                                                                                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1, 2, 7 | `Navigation`: links named "Spotlight", "Gallery" and "Epoch" with `href` `/`, `/art-pieces` and `/epoch`.                                                                                                                               |
| 5       | `Navigation` at `/`: Spotlight has class `active` and `aria-current="page"`; the others don't.                                                                                                                                          |
| 5       | `Navigation` at `/art-pieces`: Gallery is active and **Spotlight is not** (tests `end`). At `/epoch`: Epoch is active.                                                                                                                  |
| 1–4     | `App`: exactly one `navigation` landmark. Clicking "Gallery" shows the `h1` "Gallery"; clicking "Spotlight" then shows the `h1` "Spotlight".                                                                                            |
| 7       | `App`: clicking "Epoch" shows the `h1` "Epoch".                                                                                                                                                                                         |
| 6       | `App` at `/does-not-exist`: "Page not found" is shown once loading is done, and the navigation is still there.                                                                                                                          |
| layout  | `App` during loading and on error: the navigation is rendered.                                                                                                                                                                          |
| 8–10    | `getArtPiecesOfPeriod`: every century boundary year lands in the expected period (see the table below), a year with a prefix (`"ca. 1665"` → Historical Art), and a range counted by its start year (`"1799–1801"` → Early Modern Art). |
| 8       | `EpochPage`: four `h2` headings with the period titles and centuries, each inside a link to `/art-periods/{slug}`.                                                                                                                      |
| 9       | `EpochPage` with `Math.random` mocked: each period shows the expected representative image, and only pieces from that period. After a `rerender`, with `Math.random` returning a different value, the same pieces stay.                 |
| 9       | `EpochPage` with a period that has no pieces: the period title still shows, with the empty message.                                                                                                                                     |
| 10      | `EpochDetailsPage` at `/art-periods/modern-art` (inside `Routes` with the `:period` path): the `h1` shows the period, and the list holds only that period's pieces.                                                                     |
| 10      | `EpochDetailsPage` with a known period that has no pieces: the empty message, no list.                                                                                                                                                  |
| 11      | `EpochDetailsPage` at `/art-periods/unknown`: "Historical period not found".                                                                                                                                                            |
| —       | All existing tests keep passing. Their only change is the added `year` in fixtures.                                                                                                                                                     |

### Century boundary expectations

`getArtPiecesOfPeriod` uses `Math.ceil(year / 100)`, so a year ending in `00` still belongs to the century before. Each of these years is a test expectation: the piece appears in the listed period and in no other.

| Year     | Century | Period                    |
| -------- | ------- | ------------------------- |
| `"1700"` | 17      | Historical Art (X–XVII)   |
| `"1701"` | 18      | Early Modern Art (XVIII)  |
| `"1800"` | 18      | Early Modern Art (XVIII)  |
| `"1801"` | 19      | Modern Art (XIX)          |
| `"1900"` | 19      | Modern Art (XIX)          |
| `"1901"` | 20      | Contemporary Art (XX–XXI) |
| `"2000"` | 20      | Contemporary Art (XX–XXI) |
| `"2001"` | 21      | Contemporary Art (XX–XXI) |

## Conventions to follow

- `.tsx` components, tests next to the code, Vitest globals (no imports for `test`, `expect` or `vi`).
- Strict TypeScript with no `any`. Props types live in their component files, and `types.ts` stays domain-only.
- Prettier style, and no nested ternaries (sonarjs).
- `App` tests use the existing `renderApp` / `SWRConfig` / `MemoryRouter` helpers in `src/App.test.tsx`.
- Branch `feature/6-app-navigation-design`, one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, `npm run build`, and `npm run coverage` to confirm the new files are covered.
- Stage files by name, and never commit sandbox placeholder files.

## Out of scope

- The art piece details page and links from previews to `/art-pieces/:slug` (#7). Recap 5's Epoch cards linked there; here `ArtPiecePreview` stays as it is.
- A Favorites link (#9 adds it along with the page).
- Recap 5's other changes in the same PR: the two-piece Spotlight, its background image and global restyle (replaced by the design in section 8) and the `epoch-art-list` variant.
- Parsing years beyond "first four-digit number", BCE dates, or periods before the 10th century.
- Removing the other unused starter CSS (`.favorite-button`, `.details`, `.palette`, `.comments`).
- New dependencies, context or a state library.

## Decisions

1. **`year` is required** on `ArtPiece`. Adding `year` values to the fixtures of the 8 existing test files is accepted; no existing assertion changes.
2. **`getRandomArtPiece` stays unchanged.** It already returns `undefined` for an empty array, and that is tested.
3. **API year formats are verified:** all 11 artworks have a four-digit year, including "ca." prefixes and ranges.
4. **Design is part of this issue** (section 8), approved from the preview. Only `BG2.png` and `font2.png` are used; the other supplied PNGs are not.

## Open questions

There are no outstanding open questions; the implementation has resolved them all.

## Verification

- `npm run test:run`: all new and existing tests pass.
- `npm run check`, `npm run lint`, `npm run format:check`, `npm run build` all succeed. `npm run coverage` shows the new files covered.
- Manual check with `npm run dev`:
  - The nav shows on every page, including while loading; the current link is highlighted, and Spotlight is not highlighted on `/art-pieces`.
  - `/epoch` shows four periods with one artwork each; reloading likely changes the picks.
  - Each period link opens a list of that period's artworks only.
  - `/art-periods/unknown` shows "Historical period not found"; `/nowhere` shows "Page not found".
  - Keyboard focus is visible on the nav links, and the header wraps cleanly on a narrow screen.
