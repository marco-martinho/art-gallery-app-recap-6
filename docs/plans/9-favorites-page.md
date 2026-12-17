# Plan: Issue #9 – Favorites Page

Status: approved

## Context

Issue #8 put the favorites in `App`: `artPiecesInfo` (`ArtPieceInfo[]`, linked to the art pieces by `slug`) and `handleToggleFavorite`. `AppContent` gives both to every page that shows art pieces as `favoriteProps`. `src/utils/artPiecesInfo.ts` already has `isFavorite(artPiecesInfo, slug)`, the function the issue's hint suggests.

The lists run `GalleryPage` / `EpochDetailsPage` → `PaginatedArtPieces` → `ArtPieces` → `ArtPiecePreview`. `ArtPieces` works out `isFavorite` for each piece, and `ArtPiecePreview` shows the image, title, artist and the `FavoriteButton`. Its card link sets `state.from` to the current URL.

`BackButton` (from #8) calls `navigate(-1)` when `state.from` is set, and opens `fallbackTo` otherwise. The details page uses it with `fallbackTo="/art-pieces"`. Plan #8 already noted that Favorites → Details → Back works through this logic as soon as the Favorites page lists its cards with `ArtPiecePreview`. Nothing about Back has to be built here.

`Navigation` has three `NavLink`s (Spotlight, Gallery, Epoch) without a list, inside `nav.site-nav` (`flex-wrap: wrap`). The wireframe puts Favorites last.

There is no `/favorites` route yet: it shows "Page not found" today.

No new dependencies are needed.

## User story

**As an** art enthusiast **I want to** see a list of all my favorite art pieces **so that** I can have an overview of my saved favorites.

## Acceptance criteria

From the issue:

1. A navigation link labeled "Favorites" is displayed.
2. Clicking "Favorites" shows the Favorites page on the route `/favorites`.
3. All **favorite** art pieces are displayed in a list format.
4. Each art piece's image, title and artist's name are displayed.
5. Each art piece has an active favorite button.

Task from the issue: reuse an existing component to display only the favorite art pieces.

Added in planning:

6. Favorites → Details → Back returns to the Favorites page (agreed navigation flow).
7. With no favorites, the page says so instead of showing an empty list.

## Agreed navigation flows

- Favorites → Details → Back (to Favorites). **New**, but it needs no new code: the cards come from `ArtPiecePreview`, which sets `state.from: "/favorites"`, so the details page's `BackButton` returns through the history (`?page=` included, should there be one).
- A details page opened directly still goes Back to the Gallery (`fallbackTo="/art-pieces"`). Unchanged.
- Spotlight, Gallery and Epoch flows: unchanged.

What happens on the way back:

- A piece unmarked on its details page is gone from the list after Back, because the page filters the shared state again.
- A piece unmarked on the Favorites page leaves the list at once (section 3).

## Implementation approach

One `feat:` commit on `feature/9-favorites-page`, after the `docs:` commit for this plan.

### 1. Page: `src/pages/FavoritesPage/FavoritesPage.tsx` (new)

Props are the same as `GalleryPage`'s: `{ artPieces: ArtPiece[]; artPiecesInfo: ArtPieceInfo[]; onToggleFavorite: (slug: string) => void }`.

```tsx
// Collection order, not the order in which the pieces were marked
const favoriteArtPieces = artPieces.filter((artPiece) =>
  isFavorite(artPiecesInfo, artPiece.slug)
);

<section className="page favorites-page">
  <header className="page-header">
    <p className="page-header__eyebrow">The collection</p>
    <h1 className="page-header__title">Favorites</h1>
  </header>
  {favoriteArtPieces.length > 0 ? (
    <PaginatedArtPieces
      artPieces={favoriteArtPieces}
      label="Favorites"
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />
  ) : (
    <p className="status-message">No favorites yet.</p>
  )}
</section>;
```

- **Reuse (task):** the page only filters. Display, pagination, card links, `state.from` and the hearts all come from `PaginatedArtPieces` → `ArtPieces` → `ArtPiecePreview`, as in the Gallery. No component is copied or changed.
- **The hint's function:** the existing `isFavorite` from `src/utils/artPiecesInfo.ts`. No new helper.
- **Only favorites:** filtering `artPieces` (not `artPiecesInfo`) keeps the collection order, and an entry whose slug is not in the collection, or whose `isFavorite` is `false`, is never shown.
- **Active heart (AC 5):** every listed piece is a favorite, so `ArtPieces` gives each card `isFavorite: true`: the heart is filled and `aria-pressed="true"`, and the card has the `--favorite` frame from #8.
- **Why `PaginatedArtPieces` and not `ArtPieces` directly:** the page then behaves like the Gallery and the period pages. Up to 24 favorites it shows no pager at all; with more, it pages, and `?page=` survives a visit to a details page. The live API has 11 pieces, so in practice it is one page.
- **Empty state (AC 7):** a `status-message`, like "No artworks from this period yet." on a period page. No list is rendered then.

### 2. Route: `src/App.tsx`

One route, next to the others:

```tsx
<Route
  path="/favorites"
  element={<FavoritesPage artPieces={artPieces} {...favoriteProps} />}
/>
```

The state stays in `App`, as in #8. Because the routes mount only after loading, a direct visit to `/favorites` first shows "Loading the collection…". Favorites are not saved yet (#12), so a reload starts with an empty list.

### 3. Unmarking on the Favorites page

Clicking a heart calls `onToggleFavorite`. The piece is no favorite any more, so the next render filters it out and its card disappears. That is what "a list of all my favorite art pieces" means, and it needs no extra code.

- With the last favorite gone, the empty message appears.
- On page 2 of more than 24 favorites, removing the last piece of that page is handled by the existing clamp in `PaginatedArtPieces`: the last remaining page is shown.
- **Focus:** the focused heart disappears with its card, so the browser moves focus to the page body. This is accepted for this issue, and no focus management is added (decision 8).

### 4. Navigation: `src/components/Navigation/Navigation.tsx`

Add a fourth link, after Epoch, as in the wireframe:

```tsx
<NavLink to="/favorites">Favorites</NavLink>
```

- `NavLink` gives it `active` and `aria-current="page"` on `/favorites`, so the existing nav styles (red letters, blue bar) apply without any CSS change.
- Still no `<ul>`: the existing tests check that the nav renders no list.
- A details page opened from Favorites highlights no nav link, like one opened from the Gallery today.

### 5. Styles: `src/styles.css`

No new rules are planned. The page uses `.page`, `.page-header` and `.status-message`, and the cards and hearts use their existing styles. `.favorites-page` is only a hook, like `.epoch-details-page`.

One manual check: the nav now has four links. On a phone width (`flex-wrap: wrap` and `--space-4` gaps) it must still fit cleanly on its line under the logo, or wrap tidily. A CSS fix only if it doesn't.

## Files

| Action | File                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| Create | `src/pages/FavoritesPage/FavoritesPage.tsx`, `FavoritesPage.test.tsx`                                            |
| Modify | `src/App.tsx` (one route), `src/App.test.tsx` (new tests, and one new row in the "exactly one navigation" table) |
| Modify | `src/components/Navigation/Navigation.tsx` (one link), `Navigation.test.tsx` (new tests only)                    |

No existing component, helper or type changes. No existing assertion is changed or removed.

## Tests per acceptance criterion

Test-first, with small inline fixtures. `FavoritesPage` renders inside `MemoryRouter` (its cards are links and the pager reads `useSearchParams`). Clicks use `@testing-library/user-event`. `App` tests use the existing `renderApp`, `mockFetchSuccess` and `getFavoriteButton` helpers. The favorites start empty, so `App` tests mark pieces in the Gallery first and then follow the nav link.

| AC   | Test file                | Test                                                                                                                                                |
| ---- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `Navigation.test.tsx`    | A link named "Favorites" with `href="/favorites"`, after the Epoch link                                                                             |
| 1    | `Navigation.test.tsx`    | On `/favorites` only Favorites is active (`active` class, `aria-current="page"`); on `/`, `/art-pieces` and `/epoch` Favorites is not               |
| 3    | `FavoritesPage.test.tsx` | With three pieces and two marked: exactly those two are listed, in collection order, and the third is not                                           |
| 3    | `FavoritesPage.test.tsx` | An entry with `isFavorite: false`, and one whose slug is not in the collection, show nothing                                                        |
| 4    | `FavoritesPage.test.tsx` | Each listed piece shows its image ("{name} by {artist}"), its title as a heading and its artist                                                     |
| 5    | `FavoritesPage.test.tsx` | Each listed piece has a "Favorite {name}" button with `aria-pressed="true"`; clicking one calls `onToggleFavorite` with its slug                    |
| 6    | `FavoritesPage.test.tsx` | Each card links to `/art-pieces/{slug}`                                                                                                             |
| 7    | `FavoritesPage.test.tsx` | With no favorites: the `h1` "Favorites", the message "No favorites yet." and no list                                                                |
| —    | `FavoritesPage.test.tsx` | The page's `h1` is "Favorites"                                                                                                                      |
| 2    | `App.test.tsx`           | New row `{ route: "/favorites", pageText: "Favorites" }` in "renders exactly one navigation on $route"                                              |
| 1–5  | `App.test.tsx`           | Mark two pieces in the Gallery → click the "Favorites" link → the `h1` "Favorites", only those two listed, both hearts pressed                      |
| 3, 5 | `App.test.tsx`           | On Favorites, click a heart → that card is gone, the other stays; unmark the last → "No favorites yet."; then the Gallery shows both as not pressed |
| 6    | `App.test.tsx`           | Mark a piece → Favorites → click its card → its details page with a pressed heart → Back → the `h1` "Favorites" with the piece still listed         |
| 6    | `App.test.tsx`           | Favorites → Details → unmark there → Back → the Favorites page without that piece                                                                   |
| —    | all                      | All existing tests pass unchanged                                                                                                                   |

## Conventions to follow

- `.tsx` components, tests next to the code, Vitest globals.
- Strict TypeScript with no `any`. Props types in the component file; `types.ts` unchanged.
- Prettier style; no nested ternaries (sonarjs).
- Comments explain why, as in the existing code.
- State passed as props from `App`, no React Context (as in #8).
- Branch `feature/9-favorites-page`, one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, and `npm run coverage` to confirm the new page is covered.
- Stage files by name; never commit sandbox placeholder files.

## Out of scope

- Saving favorites in `localStorage` (#12): a reload empties the Favorites page.
- Comments (#10) and the color palette (#11).
- A favorites counter in the nav, sorting or filtering favorites, or an undo for an unmarked piece.
- A link to the Gallery in the empty state.
- Focus management after a card is removed on the Favorites page (decision 8).
- Changes to `BackButton`, its fallback, or the details page.
- New dependencies, React Context or a state library.

## Decisions

1. **Reuse:** `FavoritesPage` filters with the existing `isFavorite` and hands the result to `PaginatedArtPieces`, the Gallery's paginated list, not `ArtPieces` on its own. No list component is copied or changed.
2. **Order:** collection order, not the order of marking.
3. **Nav:** "Favorites" is the fourth link, after Epoch, as in the wireframe.
4. **Back:** Favorites → Details → Back works through the existing `state.from` and `BackButton`; no new navigation code.
5. **Unmarking on Favorites** removes the card at once.
6. **Empty state:** "No favorites yet." as a `status-message`.
7. **Header:** eyebrow "The collection", `h1` "Favorites", like the Gallery.
8. **Focus:** when a card is removed on the Favorites page, the browser's default focus behaviour is accepted. No focus management is added for this issue.

## Open questions

None. The earlier questions are resolved: focus (decision 8), the paginated list (decision 1), the wording (decisions 6 and 7).

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check` and `npm run coverage` all pass.
2. In `npm run dev`:
   - The nav shows Spotlight, Gallery, Epoch, Favorites; Favorites is highlighted on `/favorites`.
   - With nothing marked, Favorites shows "No favorites yet."
   - Mark pieces in the Gallery, on the Spotlight and on a period page; all of them are on Favorites, in collection order, with filled hearts and red frames.
   - Favorites → a card → Details → Back returns to Favorites.
   - Unmark on Details → Back: the piece is gone from Favorites.
   - Unmark on Favorites: the card disappears; the last one leaves the empty message.
   - Keyboard: Tab reaches each card and then its heart; Enter and Space unmark it.
   - Phone width: the four nav links fit or wrap cleanly under the logo.
