# Plan: Issue #8 – Mark Art Pieces as Favorites

Status: approved

## Context

`App.tsx` fetches the collection with SWR, and `AppContent` mounts `<Routes>` once it has loaded. Every page gets `artPieces` as a prop. There is no app-level state yet.

The lists run `GalleryPage` / `EpochDetailsPage` → `PaginatedArtPieces` → `ArtPieces` → `ArtPiecePreview`. `ArtPiecePreview` wraps the whole card in a `<Link>`, which sets `state.from`. A `<button>` inside an `<a>` is invalid HTML, and a click on it would also open the details page, so the card's markup changes (section 6).

`Spotlight` and `ArtPieceDetails` are presentational and contain no links. `SpotlightPage` picks its random piece once, in a lazy `useState`. Leaving the page unmounts it, so today coming back picks a new piece.

The details page's Back button already returns through the browser history when `state.from` is set, and opens the Gallery otherwise. That makes Gallery → Details → Back and period list → Details → Back work already; both are covered by tests.

No new dependencies are needed.

## User story

**As an** art enthusiast **I want to** mark art pieces as favorites **so that** I can find them more easily.

## Acceptance criteria

From the issue:

1. The favorite button is displayed on each entry in the list view.
2. The favorite button is displayed on the details view.
3. The favorite button is displayed on the spotlight view.
4. Clicking the favorite button on a non-favorite piece saves it as a favorite and gives a visual indication.
5. Clicking the favorite button on a favorite piece removes it from the favorites and gives a visual indication.
6. Favorite art pieces are visually highlighted to clearly show their favorite status.

Tasks from the issue: create a new component for the favorite button, and store the favorite status in a state.

Added in planning (decisions 1–4):

7. A piece's favorite status is the same wherever it appears: Gallery, period lists, Spotlight and Details.
8. Spotlight → Details → Back returns to the Spotlight, showing the same piece.
9. A period page has a "Back" button that returns to the Epoch page.

## Agreed navigation flows

Every Back button reads just "Back"; where it goes follows from the navigation flow.

- Spotlight → Details → Back (to the Spotlight, same piece). **New.**
- Gallery → Details → Back (to the Gallery). Already works; kept.
- Epoch → Historical Art → Details → Back (to Historical Art) → Back (to Epoch). The first Back already works; the period page's Back is **new**.
- Favorites → Details → Back (to Favorites). The Favorites page is issue #9. Its cards reuse `ArtPieces` → `ArtPiecePreview`, which sets `state.from`, so this flow works through the shared Back logic once #9 adds the page. Nothing for it is built here.

## Implementation approach

The work is two commits on the same branch and PR: first Favorites (sections 1–6), then Navigation (section 7).

### 1. Type: `src/types.ts`

```ts
// The app's own information on an art piece, linked to it by its slug.
// The fetched ArtPiece objects are never changed.
export type ArtPieceInfo = {
  slug: string;
  isFavorite: boolean;
};
```

Issue #10 will later add `comments` to this type.

### 2. Helpers: `src/utils/artPiecesInfo.ts` (new)

- `isFavorite(artPiecesInfo, slug): boolean` returns `false` for a slug with no entry.
- `toggleFavorite(artPiecesInfo, slug): ArtPieceInfo[]` flips an existing entry or adds `{ slug, isFavorite: true }`. It always returns a new array and never mutates its input.

These are pure functions, so they get their own unit tests, and #9 can reuse `isFavorite`.

### 3. State in `App`: `src/App.tsx`

```ts
const [artPiecesInfo, setArtPiecesInfo] = useState<ArtPieceInfo[]>([]);

function handleToggleFavorite(slug: string) {
  setArtPiecesInfo((current) => toggleFavorite(current, slug));
}
```

`AppContent` passes `artPiecesInfo` and `onToggleFavorite` to `SpotlightPage`, `GalleryPage`, `ArtPieceDetailsPage` and `EpochDetailsPage`. The state is passed as props, following the issue's hint. No React Context.

For the lists, `PaginatedArtPieces` passes both props through. `ArtPieces` works out `isFavorite` for each piece, so `ArtPiecePreview` gets only `isFavorite: boolean` and `onToggleFavorite: () => void`. The Spotlight and Details pages work out `isFavorite` for their one piece and pass the same two props to `Spotlight` and `ArtPieceDetails`.

### 4. Component: `src/components/FavoriteButton/FavoriteButton.tsx` (new)

Props: `{ isFavorite: boolean; onToggleFavorite: () => void; artPieceName: string }`.

```tsx
<button
  type="button"
  className="favorite-button"
  aria-label={`Favorite ${artPieceName}`}
  aria-pressed={isFavorite}
  onClick={onToggleFavorite}
>
  <span className="favorite-button__fill" aria-hidden="true" />
  <span className="favorite-button__outline" aria-hidden="true" />
</button>
```

- **Keyboard:** a native button, so Tab, Enter and Space work without extra code.
- **Name and state:** the label names the piece, so the buttons in a list of 24 are told apart. `aria-pressed` carries the state, and a screen reader says "Favorite The Harvesters, toggle button, pressed". The label never changes, so the state is not announced twice.
- **Icon:** two decorative layers, hidden from screen readers (section 5).
- **Size:** at least 44 × 44 px (2.75rem), a comfortable touch target.

### 5. The heart: `public/` and `src/styles.css`

**Assets.** The user supplied two 512 × 512 PNGs, which are renamed so their URLs have no spaces:

| Now                       | Renamed to                | Contents                                |
| ------------------------- | ------------------------- | --------------------------------------- |
| `public/heart border.png` | `public/heart-border.png` | Black outline heart, transparent inside |
| `public/heart red.png`    | `public/heart-red.png`    | Solid heart in `#F44336`                |

`public/heart.png` (24 × 24) has been removed and is not used. No other icon is created or downloaded.

**Colours.** The PNGs are used as shapes only, through CSS `mask-image` (with `-webkit-mask-image`). CSS paints them in the existing tokens:

- Outline: `--color-glass` (`#3b7bbf`), the blue of the line under the nav.
- Fill: `--color-accent` (`#b3261e`), the red of the nav letters.

**Layers.** Both layers always sit in the button at the same spot, in a single grid cell. The red fill is underneath, the blue outline on top, so the blue line stays around the red heart. Clicking only changes the fill's opacity. The heart keeps its size and position, and nothing around it moves.

**Fit.** The two files are slightly different hearts. Drawn at the same size, the red tip sticks out below the blue tip. Measured on the 512 px masks: drawn at **96 %**, centred, the red layer has no pixel outside the outline and leaves no unfilled pixel inside it. The fill layer gets `mask-size: 96%`, centred. A preview of both states on the card colour was checked during planning.

**States.** The CSS styles `.favorite-button[aria-pressed="true"]`, so the look always matches the accessible state.

- **Not a favorite:** the blue outline, with no fill, on a small dark glass tile like the pager and Back buttons.
- **Favorite:** the same outline filled with the nav red.
- **Card highlight (AC 6):** the card's thin inner frame line (`::after`) turns `--color-accent`. The list card wrapper, Spotlight and Details cards get a `--favorite` modifier class from their `isFavorite` prop.
- The heart is about 24 px, scaled down from 512 px, so it stays sharp on high-DPI screens.

**Interaction.** A small scale on hover, the same `--color-accent` focus ring as the other buttons (`outline-offset: 3px`), and a short "pop" scale when a piece becomes a favorite. Transitions and the pop are turned off under `prefers-reduced-motion`.

**Contrast.** The blue outline on the near-black card is about 4.5 : 1, above the 3 : 1 minimum for UI components. The filled or empty state is also carried by `aria-pressed`, so it never depends on colour alone.

### 6. Card markup: `ArtPiecePreview` and `Spotlight`

A button can't sit inside the card's link. Each card becomes a wrapper with the link and the heart side by side:

```tsx
<div className={`art-piece-card${isFavorite ? " art-piece-card--favorite" : ""}`}>
  <Link className="art-piece__link" to={`/art-pieces/${slug}`} state={{ from }}>
    <figure className="art-piece">…unchanged…</figure>
  </Link>
  <FavoriteButton … />
</div>
```

- The wrapper is `position: relative`. The heart is absolutely positioned over the top-right corner of the artwork frame. Spotlight and Details use the same spot.
- The link still contains the image and the title, so the existing test "links the whole card to the details page" keeps passing unchanged.
- The hover lift and scale move from `.art-piece` to the wrapper, so the heart lifts with its card. The click effect (white lines) stays on the link.
- Tab order per card: the card link, then its heart.
- `Spotlight` gets the same structure in the navigation commit (section 7). In the Favorites commit its heart sits in the figure, which has no link yet.
- `ArtPieceDetails` has no link. The heart goes into the artwork frame's corner.

### 7. Navigation (second commit)

**7a. Shared `BackButton`: `src/components/BackButton/BackButton.tsx` (new)**

The Back logic moves out of `ArtPieceDetailsPage` (`hasFrom` and `goBack`), so all pages share one behaviour:

```tsx
type BackButtonProps = {
  // Where to go when the page was opened directly, not from inside the app
  fallbackTo: string;
  children?: ReactNode; // default label: "Back"
};
```

- With `state.from` set, it calls `navigate(-1)`. That returns to the exact history entry, `?page=` included.
- Without it, it calls `navigate(fallbackTo)`, so going back can't leave the app.
- Rendered as `button.back-button`, so the existing styles apply.

`ArtPieceDetailsPage` uses `<BackButton fallbackTo="/art-pieces" />`. Its existing Back tests must still pass unchanged.

**7b. Spotlight → Details → Back to Spotlight**

- The Spotlight card becomes a link to `/art-pieces/{slug}` with `state={{ from: "/" }}`, in the card structure from section 6. The details page's Back then returns to `/`.
- **Same piece (decision 2).** The chosen slug moves up to `App`, which survives the page unmounting:
  - `App`: `const [spotlightSlug, setSpotlightSlug] = useState<string>()`, passed to `SpotlightPage` with `onSpotlightPick`.
  - `SpotlightPage`: its lazy `useState` initializer first looks up `spotlightSlug` in `artPieces`. Only if there is none does it call `getRandomArtPiece`. A `useEffect` reports a newly picked slug to `App` with `onSpotlightPick`. The first render already shows the piece, so there is no flash.
  - The piece stays the same for the session: also when the user returns through the nav link, not only through Back. A page reload picks a new piece.

**7c. Epoch → Historical Art → Back to Epoch**

- Each card link in `EpochPage` sets `state={{ from: "/epoch" }}`.
- `EpochDetailsPage` shows `<BackButton fallbackTo="/epoch">Back to Epoch</BackButton>` above its page header, and also on the "Historical period not found" message.
- Going back from a details page to the period list restores that entry's own history state, so "Back to Epoch" still returns through the history afterwards.
- Coming back to Epoch remounts it, so its representative pieces are picked again. That is existing behaviour and not part of this plan.

## Files

**New**

- `src/components/FavoriteButton/FavoriteButton.tsx`, `FavoriteButton.test.tsx`
- `src/components/BackButton/BackButton.tsx`, `BackButton.test.tsx`
- `src/utils/artPiecesInfo.ts`, `artPiecesInfo.test.ts`
- `public/heart-border.png`, `public/heart-red.png` (renamed from the user's files)

**Modified**

- `src/types.ts`, `src/App.tsx`, `src/styles.css`
- Components: `ArtPieces`, `ArtPiecePreview`, `PaginatedArtPieces`, `Spotlight`, `ArtPieceDetails`
- Pages: `GalleryPage`, `SpotlightPage`, `ArtPieceDetailsPage`, `EpochPage`, `EpochDetailsPage`

**Existing tests (setup only).** The new props are required, so existing `render(...)` calls pass `isFavorite` or `artPiecesInfo` and a `vi.fn()`. `Spotlight` and `SpotlightPage` tests also need a router wrapper, now that the card is a link. No existing assertion is changed or removed.

**Not committed:** the other untracked files in `public/` (`BG1.png`, `BG3.png`, `font1.png`, the Comfortaa variable font and the MuseoModerno fonts).

## Tests per acceptance criterion

| AC      | Test file                                                | Test                                                                                                                                                                                                                                                                                           |
| ------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4, 5, 7 | `artPiecesInfo.test.ts`                                  | An unknown slug is not a favorite; toggling adds a favorite; toggling twice removes it; only the given slug changes; the input array is not mutated                                                                                                                                            |
| 4, 5    | `FavoriteButton.test.tsx`                                | Named "Favorite {name}"; `aria-pressed` follows `isFavorite`; a click calls `onToggleFavorite` once; Tab then Enter, and Tab then Space, call it; both icon layers are `aria-hidden`                                                                                                           |
| 1       | `ArtPiecePreview.test.tsx`                               | Has a favorite button; the button is not inside the link; clicking it calls the handler and does not open the details page                                                                                                                                                                     |
| 1, 7    | `ArtPieces.test.tsx`                                     | Every entry has a favorite button; each shows its own piece's state (one pressed, one not)                                                                                                                                                                                                     |
| 3       | `Spotlight.test.tsx`                                     | Has a favorite button; its state follows the prop; a click calls the handler                                                                                                                                                                                                                   |
| 2       | `ArtPieceDetails.test.tsx`                               | Has a favorite button; its state follows the prop; a click calls the handler                                                                                                                                                                                                                   |
| 2, 3    | `SpotlightPage.test.tsx`, `ArtPieceDetailsPage.test.tsx` | The page's button reflects `artPiecesInfo` for its piece                                                                                                                                                                                                                                       |
| 4–7     | `App.test.tsx`                                           | Favorite in the Gallery → open its details → pressed. Unfavorite on Details → Back → not pressed in the Gallery. Favorite on the Spotlight → pressed in the Gallery and on its period page. Toggling one piece leaves the others unchanged. The Spotlight piece does not change after a toggle |
| 8       | `SpotlightPage.test.tsx`                                 | Shows the piece of `spotlightSlug` when given; otherwise picks a random one and reports it with `onSpotlightPick`                                                                                                                                                                              |
| 8       | `Spotlight.test.tsx`                                     | The card links to `/art-pieces/{slug}`                                                                                                                                                                                                                                                         |
| 8       | `App.test.tsx`                                           | Spotlight → click the card → Details → Back → the Spotlight shows the same piece, with `Math.random` changed in between                                                                                                                                                                        |
| 9       | `BackButton.test.tsx`                                    | Goes back through the history when `state.from` is set; otherwise opens `fallbackTo`; shows "Back" by default or its children                                                                                                                                                                  |
| 9       | `EpochDetailsPage.test.tsx`                              | Shows a "Back to Epoch" button; opened directly, it opens `/epoch`                                                                                                                                                                                                                             |
| 9       | `App.test.tsx`                                           | Epoch → period → Details → Back → period list → Back to Epoch → Epoch page                                                                                                                                                                                                                     |

AC 6 (the highlight) is CSS that follows `aria-pressed` and the `--favorite` modifier. The tests check those, and the look is checked by hand in `npm run dev`.

## Conventions to follow

- Components are `.tsx` files, with tests next to them.
- Vitest globals; React Testing Library queries by role and name.
- Prettier style (double quotes, semicolons, `es5` trailing commas).
- Comfortaa as the only font. Existing design tokens; no new colours.
- Comments explain why, as in the existing code.
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`.
- Two commits for the code: Favorites first, then Navigation. One PR for the branch.

## Out of scope

- The Favorites page, its route and its nav link (#9). Its Back flow comes from the shared Back logic.
- Saving favorites in `localStorage` (#12).
- Comments (#10) and a favorites counter in the nav.
- New dependencies, including `lucide-react`.
- React Context or another state library.
- Keeping the Epoch representatives the same after going back.

## Decisions

1. **Heart icon:** the user's `heart border.png` and `heart red.png`, renamed to `heart-border.png` and `heart-red.png`. The outline is painted in the nav-line blue (`--color-glass`) and the fill in the nav-letter red (`--color-accent`). The blue outline stays around the red fill, and the heart doesn't move or resize when toggled.
2. **Spotlight:** Back from Details returns to the same piece. The slug is kept in `App` for the session.
3. **Period page:** its Back button reads "Back to Epoch".
4. **Scope:** the navigation work is part of issue #8, on the same branch and in the same PR, as a separate commit after Favorites.
5. **Hearts everywhere:** shown on every view of an art piece, including period lists. The state is shared, so a favorite stays marked wherever the piece appears.

## Open questions

None.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run` and `npm run format:check` all pass.
2. In `npm run dev`:
   - Mark a piece in the Gallery; it is marked on its Details page, on its period page and on the Spotlight when it appears there.
   - Unmark it on Details; Back shows it unmarked in the Gallery, on the same page.
   - The heart stays in place when toggled: blue outline, red fill.
   - Keyboard only: Tab reaches each heart after its card, and Enter and Space toggle it.
   - Spotlight → Details → Back shows the same piece.
   - Epoch → period → Details → Back → period → Back to Epoch.
   - A details page or period page opened directly: Back goes to the Gallery or to Epoch.
