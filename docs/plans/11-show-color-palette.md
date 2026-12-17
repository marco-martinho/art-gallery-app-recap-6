# Plan: Issue #11 – Show Color Palette

Status: approved

## Context

Every art piece from `https://example-apis.vercel.app/api/art` has a `colors` field: a list of hex values, for example `["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"]` (the README's example). The `ArtPiece` type in `src/types.ts` does not type it yet, so nothing in the app reads it. The project has no colour data or colour utilities of its own.

`ArtPieceDetailsPage` (`/art-pieces/:slug`) renders `BackButton`, `ArtPieceDetails` and `Comments` inside `section.page.details-page`. `ArtPieceDetails` is presentational and already receives the whole `artPiece`: the artwork frame (`.art-piece-details__frame`), the heart, and the framed label (`.art-piece-details__label`) with the page's `h1` and the facts (`dl`). The card is a flex column with `gap: var(--space-4)`.

The wireframe (`docs/wireframes.excalidraw.png`) shows the colour circles directly under the artwork, above the artist line.

**Reference:** the Recap 5 gallery's `ColorPalette` (commit `bc574aa`, in `recap-project5-typescript/art-gallery-app`) rendered a `<div>` of empty `<span>`s with the hex value only in `title`, styled by its own `ColorPalette.css`. The idea is kept; the markup is not (empty spans are invisible to screen readers), and the styles go into `src/styles.css`, this project's only stylesheet.

**Starter leftovers:** the end of `styles.css` still has the template's `.palette` and `.palette li` rules, used by no component. They use values outside the design system (`0.5rem`, `border: 1px solid #0003`); that border would be almost invisible on the dark glass card. They are removed (decision 4), as #10 removed the starter `.comments` rules. `.details img` stays (not part of this issue).

**Existing tests this plan must keep green without changes:**

- `ArtPieceDetailsPage`: "displays the art piece of the slug in the URL" expects exactly one `img` on the page. The swatches are `span`s without an image role, so this stays true.
- `App`: the tests that expect no `list` on the page run only on `/`, `/art-pieces` (loading, error) and Favorites, never on the details route.
- Every existing `ArtPiece` fixture (about 35 in 15 test files) has no `colors`. With an optional field (decision 1) none of them change.

**Not verified:** fetching the API from the sandbox was denied, so it is not confirmed that every piece has colours or that no piece repeats a colour. The component handles both cases (missing or empty list: nothing shown; repeated colour: unique keys, decision 5).

No new dependencies are needed.

## User story

**As an** art enthusiast **I want to** see the color palette of an art piece **so that** I can find color inspiration.

## Acceptance criteria

From the issue:

1. The art piece detail page displays a list of all colors used in the image.
2. Colors are displayed visually, for example in circles or squares.

Task from the issue: create a new component for displaying the color palette.

Added in planning (see decisions):

3. The palette sits directly under the artwork, above the title and facts, as in the wireframe.
4. Each colour shows its hex code as visible text under its circle.
5. The colours appear in the API's original order: no sorting, deduplicating or other transformation.
6. A piece without colours (missing or empty `colors`) shows no palette and no empty list.

## Decisions

1. **`colors` is optional:** `colors?: string[]`. A required field would make about 35 existing fixtures fail the type check until each got a `colors` list. Same reasoning as `comments?` in #10.
2. **Position (a):** inside the details card, between the artwork frame and the label, as in the wireframe. It keeps the palette visually connected to the artwork.
3. **Visible hex codes:** yes, so a colour can be reused, not only admired.
4. **Remove the unused starter `.palette` rules:** yes.
5. **React keys:** the index and the colour together, ``key={`${index}-${color}`}``, so a repeated colour causes no duplicate-key warning. The colour alone could repeat; the index alone says nothing about the item. The list is static, never reordered, so an index in the key is safe. (`eslint-plugin-sonarjs` in this project has no index-key rule.)
6. **API order preserved:** the component maps over `colors` as given.

## Implementation approach

One `feat:` commit on `feature/11-show-color-palette`, after the `docs:` commit for this plan.

### 1. Type: `src/types.ts`

```ts
export type ArtPiece = {
  // ...existing fields
  // The artwork's palette as hex values ("#37412E"), in the API's order.
  // Optional so fixtures that don't need it can leave it out.
  colors?: string[];
};
```

### 2. Component: `src/components/ColorPalette/ColorPalette.tsx` (new)

Props: `{ colors: string[] }`.

```tsx
type ColorPaletteProps = {
  // Hex values, shown in the order given
  colors: string[];
};

// The artwork's colours as circles, each with its hex code below it
export default function ColorPalette({ colors }: ColorPaletteProps) {
  if (colors.length === 0) {
    return null;
  }

  return (
    <ul className="color-palette" aria-label="Color palette">
      {colors.map((color, index) => (
        // A piece may list the same colour twice: the index keeps keys unique
        <li key={`${index}-${color}`} className="color-palette__color">
          <span
            className="color-palette__swatch"
            style={{ backgroundColor: color }}
          />
          <span className="color-palette__code">{color}</span>
        </li>
      ))}
    </ul>
  );
}
```

- **A named list.** Screen readers announce "Color palette, list, 5 items" and read each hex code; the circle itself is decorative (an empty `span`, no role), so the visible code is its text alternative.
- **No heading.** In position (a) the palette comes before the page's `h1` (in the label), so an `h2` would break the heading order. `aria-label` names the list instead.
- **Inline `backgroundColor`.** The colour is data, so it can't live in the stylesheet.
- **No transformation.** The hex value is shown exactly as the API gives it (CSS uppercases it visually, decision in section 4); the order is the API's.
- **Nothing to show, nothing rendered:** an empty list returns `null`.

### 3. Details card: `src/components/ArtPieceDetails/ArtPieceDetails.tsx`

Between the frame and the `FavoriteButton`/label:

```tsx
const { name, artist, imageSource, year, genre, colors = [] } = artPiece;
// ...
<div className="art-piece-details__frame">…</div>
{/* Directly under the artwork, as in the wireframe */}
<ColorPalette colors={colors} />
<FavoriteButton … />
<div className="art-piece-details__label">…</div>
```

The `FavoriteButton` is absolutely positioned in the card's corner, so its place in the DOM doesn't move it; the palette goes right after the frame so the reading order is artwork, palette, heart, title and facts. (If keeping the heart directly after the frame in the DOM is preferred, the palette can follow the heart instead; the visual result is the same.)

The page (`ArtPieceDetailsPage.tsx`) and `App.tsx` are not changed: the card already receives `artPiece`.

### 4. Styles: `src/styles.css`

A new block in the Details section, after the `.art-piece-details__facts dd` rule and before the phone media query; the phone sizes go into the existing `@media (max-width: 40rem)` block. The starter `.palette` and `.palette li` rules at the end of the file are deleted.

```css
/* The artwork's colours, centred under it: each circle above its hex code.
   Not clickable, so, like the card, no hover or motion. */
.color-palette {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.color-palette__color {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

/* A muted white ring, the comment field's edge: a dark colour would
   otherwise disappear into the near-black glass */
.color-palette__swatch {
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid var(--card-text-muted);
  border-radius: 50%;
}
```

The hex code joins the shared small-label rule list (`.art-piece-details__facts dt, .comments__title, .comment-form__label`): `--text-xs`, `--weight-large`, `letter-spacing: 0.16em`, uppercase, full white `--card-text`. Small labels need strong contrast, so not muted.

Phones (`max-width: 40rem`): `.color-palette__swatch` is `2rem` and `.color-palette` `gap: var(--space-2)`, so five colours still fit on one row.

The card's existing `gap: var(--space-4)` spaces the palette from the artwork and the label; no extra margins.

## Tests

New tests only; no existing test is changed.

### `src/components/ColorPalette/ColorPalette.test.tsx` (new)

Fixture: `["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"]`.

- shows a list named "Color palette" with one item per colour (AC 1)
- shows the colours in the order given (AC 5): the items' text equals the fixture, in order
- shows each colour as a filled circle (AC 2): each swatch `toHaveStyle({ backgroundColor })`
- shows each colour's hex code (AC 4)
- shows a colour listed twice twice, without a duplicate-key warning (decision 5): two items, and `console.error` not called (spied)
- shows nothing for an empty list (AC 6): no `list` role

### `src/components/ArtPieceDetails/ArtPieceDetails.test.tsx`

- shows the palette of the art piece (`{ ...artPiece, colors: [...] }`): the "Color palette" list holds its colours
- shows no palette for an art piece without colours (the existing fixture): no "Color palette" list

### `src/pages/ArtPieceDetailsPage/ArtPieceDetailsPage.test.tsx`

- shows the palette of the art piece in the URL (a fixture with `colors`; the other piece's colours are not shown)

### Before the PR

`npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`.

## Conventions followed

- Component in `src/components/ColorPalette/ColorPalette.tsx`, test next to it as `ColorPalette.test.tsx`; Vitest globals, React Testing Library queries by role and name.
- All styles in `src/styles.css`, built from the existing tokens (`--space-*`, `--text-*`, `--weight-*`, `--card-text*`); no per-component CSS file.
- Prettier style (double quotes, semicolons, `es5` trailing commas).
- One branch, one PR: `feature/11-show-color-palette`.

## Out of scope

- Copy-to-clipboard, colour names, contrast information or any interaction with the swatches.
- Showing the palette anywhere but the details page (Gallery, Spotlight, Favorites cards).
- Sorting, grouping or deduplicating colours.
- Making `colors` required or adding it to existing fixtures.
- Persisting anything (#12), other starter CSS (`.details img`).
