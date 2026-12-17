# Plan: Issue #10 – Comments for Art Pieces

Status: approved

## Context

Issue #8 put the app's own information on the art pieces in `App`: `artPiecesInfo` (`ArtPieceInfo[]`, each entry `{ slug, isFavorite }`, linked to an art piece by `slug`), changed only through the pure helpers in `src/utils/artPiecesInfo.ts` (`isFavorite`, `toggleFavorite`). `AppContent` hands `artPiecesInfo` and `onToggleFavorite` to every page as `favoriteProps`. The fetched `ArtPiece` objects are never changed.

`ArtPieceDetailsPage` (`/art-pieces/:slug`) reads the slug with `useParams`, finds the piece, shows "Art piece not found" for an unknown slug, and renders `BackButton` + `ArtPieceDetails` inside `section.page.details-page`. `ArtPieceDetails` is presentational: the artwork, the heart, and a label with the page's `h1` and the facts (`dl`).

`toggleFavorite` already copies an entry with `{ ...info, isFavorite: … }`, so any property added to `ArtPieceInfo` survives a toggle.

Existing details-page tests this plan must keep green without changes:

- "shows the title once, as the only level 1 heading": the piece's name may appear only once as text on the page.
- "displays the art piece of the slug in the URL": exactly one `img` on the page.
- "displays a message for an unknown slug": no heading at all for an unknown slug.

Existing `App` tests that query `role="status"` and `role="alert"` (loading and fetch error) only run before the routes mount or on other routes, so the new live regions on the details page don't collide with them.

**The design the comments must fit (from `src/styles.css`):**

- The page is white paper over the shattered-glass photo. Every art piece sits on a **dark glass card**: `--card-sheen` over `--card-black`, `--card-shadow`, `backdrop-filter: blur(6px) saturate(1.3)`, square corners, and a 1px black inner frame (`::after`, `inset: var(--card-line-inset)`, `border: var(--card-line)`). All of it is defined once, in one shared rule list (`.art-piece, .spotlight, .epoch-card, .art-piece-details`).
- On the details card, the text sits in a box with the same thin frame, `.art-piece-details__label` (`padding: var(--space-4)`, `border: var(--card-line)`). The small labels (`.art-piece-details__facts dt`) are `--text-xs`, `--weight-large`, `letter-spacing: 0.16em`, uppercase, in full white (`--card-text`). Values (`dd`) are `--text-md`, `line-height: 1.6`, white.
- `.details-page` is one centred column, `min(100%, 60rem)`. Back (`margin-bottom: var(--space-4)`) lines up with the card's left edge. The card uses `gap` and `padding` of `var(--space-4)`, and `var(--space-3)` on phones (`max-width: 40rem`).
- Buttons are small **glass tiles**: `.pager__button` and `.back-button` share one rule list (padding `var(--space-2) var(--space-3)`, `--text-sm`, `--weight-small`, white, card black, inner black frame at `inset: 3px`, a 2px hover lift with `--card-shadow-raised`, the white inner frame while pressed, and turned off under `prefers-reduced-motion`). Every control has the same focus ring: `outline: 2px solid var(--color-accent); outline-offset: 3px`.
- A favorite's state is shown with a 2px `--color-accent` line (`.art-piece-details--favorite::after`): accent red marks a state.
- An empty state on a dark card already exists: `.epoch-card__empty` (`margin: 0`, `--card-text-muted`).
- Comfortaa is the only font, with two weights; `font-synthesis: none`, and no italic face is loaded.
- **There is no input or textarea style yet,** and no visually-hidden utility. The field, its error state and the hidden announcement are built only from the treatments above (section 8).
- **Starter leftovers:** the end of `styles.css` still has the template's `.comments`, `.comments li`, `.comments time` and `.comment-form` rules (from the initial commit, used by no component). They use values outside the design system (`#666`, `#0002`, `0.8rem`, `0.5rem`, `max-width: 24rem`) and would apply to the new markup: `#666` dates on the dark glass would be unreadable. They are replaced by the new block. The starter's `.details img` and `.palette` rules stay (`.palette` belongs to #11).

**Platform checks:** `tsconfig.json` targets the `ES2020` lib, so `Array.prototype.toReversed` is not available (one reason the newest-first order comes from how comments are stored, section 2). `crypto.randomUUID()` is typed in the `DOM` lib, exists in jsdom (checked) and in every current browser in a secure context. The dev server runs on `localhost` and the deployed app on Vercel's `https`, so both count as secure.

The issue text was read from `.github/templates/10-comments-for-art-pieces.md` (the source of the GitHub issue); `gh issue view 10` could not reach GitHub from the sandbox.

No new dependencies are needed.

## User story

**As an** art enthusiast **I want to** write comments on art pieces **so that** I can note down my thoughts and ideas about the work.

## Acceptance criteria

From the issue:

1. The detail view includes a section labeled "Comments" displaying a list of comments for this art piece.
2. Each comment's text is displayed.
3. Each comment's date and time are displayed.
4. A form with a text field and a submit button is displayed.
5. Submitting the form adds the comment to the list of this art piece, and only to this art piece.
6. Empty comments cannot be submitted.

Tasks from the issue: create a `Comments` and a `CommentForm` component; type the comment (the issue's example is `{ text: string; date: string }`, extended here with an `id`); extend the information stored for each art piece with its comments.

Added in planning (see decisions):

7. With no comments yet, the section says so instead of showing an empty list.
8. A whitespace-only comment counts as empty.
9. Comments, like favorites, last for the session: they survive navigation, and a reload clears them (saving them is #12).
10. The newest comment is shown first.
11. The date and time are shown in the medium date style and short time style of the reader's locale, for example "17 Dec 2026, 15:05" (no seconds).
12. An empty or whitespace-only submit shows an inline message, "Please write a comment first.". It disappears as soon as the user types again.
13. After a comment is added, screen readers hear "Comment added" (a polite announcement).
14. Every comment has a unique `id`, used as its React key. Two comments with the same text and time are still two entries.

## Implementation approach

One `feat:` commit on `feature/10-comments-for-art-pieces`, after the `docs:` commit for this plan.

### 1. Types: `src/types.ts`

```ts
// One comment on an art piece. `id` tells comments apart, even two with the
// same text and time. `date` is an ISO 8601 string (toISOString()), so it can
// be stored as is (#12) and shown in the reader's own locale.
export type ArtPieceComment = {
  id: string;
  text: string;
  date: string;
};

export type ArtPieceInfo = {
  slug: string;
  isFavorite: boolean;
  // Newest first. Missing until the first comment is written.
  comments?: ArtPieceComment[];
};
```

**Why optional (decision 1).** With a required `comments`, `toggleFavorite` would have to create `{ slug, isFavorite: true, comments: [] }`. The existing test "toggling an art piece without an entry makes it a favorite" expects exactly `[{ slug: "the-harvesters", isFavorite: true }]` with `toEqual`, so it would fail, and CLAUDE.md forbids changing a test to make it pass. About 27 `ArtPieceInfo` fixtures in 8 test files would also need a `comments: []`. An optional property changes nothing that exists: `toggleFavorite`, every fixture and every assertion stay as they are. All reads go through one helper (`getComments`, section 2), so no component ever deals with `undefined`. It also suits #12: an entry saved before comments existed still parses.

**Why `id` is required.** `ArtPieceComment` is new, so no existing fixture has to change. Every comment is created in one place (`App`, section 3), which always sets it.

### 2. Helpers: `src/utils/artPiecesInfo.ts`

Two pure functions next to `isFavorite` and `toggleFavorite`:

```ts
// An art piece without an entry, or without comments, has none
export function getComments(
  artPiecesInfo: ArtPieceInfo[],
  slug: string
): ArtPieceComment[] {
  return artPiecesInfo.find((info) => info.slug === slug)?.comments ?? [];
}

// Returns a new list: React state must not be changed in place.
// The new comment goes first: the list is kept newest first.
export function addComment(
  artPiecesInfo: ArtPieceInfo[],
  slug: string,
  comment: ArtPieceComment
): ArtPieceInfo[] {
  const hasEntry = artPiecesInfo.some((info) => info.slug === slug);

  if (!hasEntry) {
    // Commenting is not marking: the new entry is no favorite
    return [...artPiecesInfo, { slug, isFavorite: false, comments: [comment] }];
  }

  return artPiecesInfo.map((info) =>
    info.slug === slug
      ? { ...info, comments: [comment, ...(info.comments ?? [])] }
      : info
  );
}
```

**How a comment finds its art piece (AC 5).** Through the slug, the same key the favorites use. The details page passes its own `artPiece.slug` (from the route) when it adds and reads comments; `addComment` changes only the entry with that slug, and `getComments` reads only that entry. A piece with no entry gets one, with `isFavorite: false`, so commenting never puts a piece on the Favorites page.

**Newest first (AC 10).** `addComment` puts the new comment at the front, so the stored order is the display order. The component renders the list as given, with no sorting or reversing at render time. That needs no `toReversed` (not in the ES2020 lib) and has no in-place `reverse()` (which sonarjs `no-misleading-array-reverse` flags). It doesn't depend on timestamps either, so two comments in the same millisecond keep their order.

`addComment` takes a finished comment (id and date included), so it stays pure and its tests need no clock and no random ids.

### 3. State in `App`: `src/App.tsx`

No new state: comments live in the existing `artPiecesInfo`, as the issue's hint asks ("consolidate related information into one state").

```ts
function handleAddComment(slug: string, text: string) {
  const comment: ArtPieceComment = {
    // Unique even for two comments with the same text in the same millisecond
    id: crypto.randomUUID(),
    text,
    date: new Date().toISOString(),
  };
  setArtPiecesInfo((current) => addComment(current, slug, comment));
}
```

- The id and the date are created in `App` when the comment is sent, not in a component. The form only knows the text.
- `crypto.randomUUID()` is built into the browser and jsdom: no dependency. Unlike `Math.random`, it is not flagged by sonarjs `pseudo-random`.
- `AppContent` gets a new prop `onAddComment: (slug: string, text: string) => void` and passes it **only** to `ArtPieceDetailsPage`, the one page with comments. `favoriteProps` and the other routes stay unchanged.

### 4. Details page: `src/pages/ArtPieceDetailsPage/ArtPieceDetailsPage.tsx`

New prop `onAddComment: (slug: string, text: string) => void`. After `ArtPieceDetails`, inside the same `section.details-page`:

```tsx
<Comments
  comments={getComments(artPiecesInfo, artPiece.slug)}
  onAddComment={(text) => onAddComment(artPiece.slug, text)}
/>
```

- The page binds the slug, as it does for `onToggleFavorite`, so `Comments` and `CommentForm` never see a slug.
- For an unknown slug the page returns "Art piece not found" before this point, so no comment section or form is shown (the existing "no heading" test stays true).
- The section sits below the art piece card, as in the wireframe (decision 7). `ArtPieceDetails` is not changed: comments are part of the page, not of the art piece's card.

### 5. Component: `src/components/Comments/Comments.tsx` (new)

Props: `{ comments: ArtPieceComment[]; onAddComment: (text: string) => void }`.

```tsx
// Medium date, short time, in the reader's locale: "17 Dec 2026, 15:05"
const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

<section className="comments" aria-labelledby="comments-title">
  {/* A framed box like the card's label: the title and what was written */}
  <div className="comments__entries">
    <h2 id="comments-title" className="comments__title">
      Comments
    </h2>
    {comments.length > 0 ? (
      <ul className="comments__list">
        {comments.map((comment) => (
          <li key={comment.id} className="comment">
            <p className="comment__text">{comment.text}</p>
            <time className="comment__date" dateTime={comment.date}>
              {new Date(comment.date).toLocaleString(undefined, DATE_FORMAT)}
            </time>
          </li>
        ))}
      </ul>
    ) : (
      <p className="comments__empty">No comments yet.</p>
    )}
  </div>
  {/* The second framed box */}
  <CommentForm onAddComment={onAddComment} />
</section>;
```

- **"A section labeled Comments" (AC 1):** a `section` named by its `h2`, so it is a `region` landmark named "Comments". The page keeps one `h1`; `h2` is the next level.
- **Text and date (AC 2, 3, 11):** each comment shows its text and a `<time>` with the machine-readable ISO date in `dateTime` and the medium/short local date and time as text (section 7).
- **Order (AC 10):** rendered as given; the list arrives newest first from `addComment`.
- **Key (AC 14):** `comment.id`. It is unique even for identical text sent in the same millisecond, which the timestamp is not. No array index (SonarQube S6479).
- **Empty state (AC 7):** "No comments yet." and no `ul`, like "No favorites yet." on Favorites.
- **Text as typed:** rendered as a React text node, so a comment containing HTML is shown literally, never interpreted. Line breaks are kept with `white-space: pre-line` (section 8).
- The section never repeats the art piece's name in visible text, so "shows the title once" stays true.
- `CommentForm` is rendered inside `Comments`, so the issue's two components keep their own jobs: `Comments` shows, `CommentForm` collects, validates and announces.

### 6. Component: `src/components/CommentForm/CommentForm.tsx` (new)

Props: `{ onAddComment: (text: string) => void }`.

```tsx
const fieldId = useId();
const errorId = useId();
const [text, setText] = useState("");
const [hasError, setHasError] = useState(false);
// What the polite live region says; empty until a comment is added
const [announcement, setAnnouncement] = useState("");

function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
  setText(event.target.value);
  // Typing again clears the message and the last announcement, so the next
  // "Comment added" is a change and is announced again
  setHasError(false);
  setAnnouncement("");
}

function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const trimmed = text.trim();
  // Whitespace only counts as empty: nothing is added (AC 6, 8, 12)
  if (!trimmed) {
    setHasError(true);
    setAnnouncement("");
    return;
  }
  onAddComment(trimmed);
  setText("");
  setAnnouncement("Comment added");
}

<form className="comment-form" onSubmit={handleSubmit} noValidate>
  <label htmlFor={fieldId} className="comment-form__label">
    Add comment
  </label>
  <textarea
    id={fieldId}
    className="comment-form__field"
    value={text}
    onChange={handleChange}
    rows={3}
    aria-required="true"
    aria-invalid={hasError}
    aria-describedby={hasError ? errorId : undefined}
  />
  {hasError && (
    <p id={errorId} className="comment-form__error" role="alert">
      Please write a comment first.
    </p>
  )}
  <button type="submit" className="comment-form__submit">
    Send
  </button>
  {/* Always in the page, so the screen reader is already listening when
      the text changes */}
  <p className="visually-hidden" role="status">
    {announcement}
  </p>
</form>;
```

- **Labels from the wireframe:** "Add comment" for the field and "Send" for the button. The ids come from `useId()`, so they never clash.
- **A text field (AC 4):** a `textarea`, since thoughts on a work are often longer than one line. Its accessible role is still `textbox`.
- **Empty comments (AC 6, 8, 12):**
  - The `trim()` check in `handleSubmit` is the one guard: an empty or whitespace-only submit adds nothing.
  - It shows the inline message "Please write a comment first." between the field and Send. The field gets `aria-invalid="true"` and `aria-describedby` pointing to the message, so a screen reader reads it with the field too.
  - The message has `role="alert"`, so it is announced as soon as it appears. Focus stays on Send, where the user is; the message is announced without moving them.
  - **Cleared when typing resumes:** the first change to the field removes the message, `aria-invalid` and `aria-describedby`.
  - A second empty submit while the message is shown leaves it in place.
  - **No native validation:** there is no `required` attribute, and the form has `noValidate`. Otherwise the browser's own "Please fill out this field" bubble would block the submit before `handleSubmit` runs, and the inline message would never show for an empty field. `aria-required="true"` still tells screen readers the field is needed.
  - The button stays enabled: a disabled button gives no reason and is skipped by screen readers.
- **Announcement (AC 13):** after a successful submit, the visually hidden `role="status"` region (a polite live region) says "Comment added". The region is always rendered, empty at first, because a live region that appears together with its text is often not announced. Typing clears it, so every new comment is a fresh change that is announced again. An empty submit clears it too, so "Comment added" never stays next to an error.
- **Stored text:** trimmed, so leading and trailing blank lines are not saved.
- **After sending:** the field is cleared, and focus stays where it was.
- **Keyboard:** Tab to the field, type, Tab to "Send", Enter. Enter in a `textarea` adds a line break, as users expect, and does not submit.

### 7. Date and time display

- **Stored:** `new Date().toISOString()`, for example `"2026-12-17T14:05:09.123Z"` (UTC), as the issue's hint says.
- **Shown (AC 11):** `new Date(date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })`. That is the reader's language and time zone, a medium date and a short time without seconds. For example: "17 Dec 2026, 15:05" (en-GB), "Dec 17, 2026, 3:05 PM" (en-US), "17.12.2026, 15:05" (de-DE). Both date and time are shown, as AC 3 asks.
- **Machine-readable:** `<time dateTime="2026-12-17T14:05:09.123Z">`.
- The options live in one constant, `DATE_FORMAT`, in `Comments`. The tests use the same options (see Tests).

### 8. Visual integration: `src/styles.css`

_Approved. 8a–8h are unchanged except for the sketch, which now shows newest first and the new date format. 8i adds the error state and the hidden announcement, built on the same principle._

**Principle.** The comment section is a second glass card under the art piece card, built the way that card is built. Wherever an existing rule already does the job, the new class **joins that rule's selector list** instead of copying its values. That way the panel, the labels and the button stay the same as the rest of the app if a shared rule ever changes. The few new rules only set layout, and they use the existing tokens and the values the details card already uses. There are no new colours, fonts, radii, shadows or custom properties, and no existing component is restyled.

**What the details page looks like afterwards**, top to bottom in the 60rem column:

```
[ Back ]                                   ← unchanged
┌─ art piece card (unchanged) ──────────────┐
│  artwork · heart · label (h1 + facts)     │
└───────────────────────────────────────────┘
        ↕ var(--space-4)
┌─ comments card: same glass, same frame ───┐
│ ┌ framed box ───────────────────────────┐ │
│ │ COMMENTS                              │ │  ← like the ARTIST / YEAR labels
│ │ The light on the wheat…               │ │  ← newest first
│ │ 17 Dec 2026, 15:12                    │ │
│ │ ───────────────────────────────────── │ │  ← thin black line, like the frames
│ │ I love this piece!                    │ │
│ │ 17 Dec 2026, 15:05                    │ │
│ └───────────────────────────────────────┘ │
│ ┌ framed box ───────────────────────────┐ │
│ │ ADD COMMENT                           │ │
│ │ ┌───────────────────────────────────┐ │ │
│ │ │ textarea                          │ │ │  ← 2px accent line when invalid (8i)
│ │ └───────────────────────────────────┘ │ │
│ │ Please write a comment first.         │ │  ← only after an empty submit (8i)
│ │                              [ Send ] │ │  ← a pager-style glass tile
│ └───────────────────────────────────────┘ │
└───────────────────────────────────────────┘
```

**8a. The panel: joins the shared glass card rules**

| Existing rule (unchanged values)                                                | Change                                                                                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `.art-piece, .spotlight, .epoch-card, .art-piece-details` (glass base)          | add `.comments`: sheen over card black, card shadow, the same blur, square corners, white text, flex column |
| `.art-piece::after, … .art-piece-details::after` (1px black inner frame at 6px) | add `.comments::after`                                                                                      |
| `@media (max-width: 40rem) { .art-piece-details { padding: var(--space-3) } }`  | add `.comments`, so both cards get narrower padding together on phones                                      |

New layout rule, with the details card's own values:

```css
/* A second card under the art piece, in the same column: not clickable, so,
   like the details card, no hover lift or click effect */
.comments {
  gap: var(--space-4);
  margin-top: var(--space-4);
  padding: var(--space-4);
}
```

- **Width and alignment:** a block in `.details-page`, so it has exactly the card's width and left edge, and Back, the card and the comments line up on one edge at every screen size. No `width` or `max-width` of its own.
- **Spacing:** `var(--space-4)` between the cards, the same as Back to card and the card's inner gap, so the page keeps one rhythm.
- **Favorite frame:** the red inner frame (`--favorite`) stays on the art piece card only. The comments belong to the piece; they are not the piece.

**8b. The two framed boxes: like the card's label**

`.comments__entries` and `.comment-form` each get the treatment of `.art-piece-details__label`: `padding: var(--space-4)` and `border: var(--card-line)`. They don't get its `text-align: center`, because comments are reading text and can run to several lines, so the panel is left-aligned (decision 9). The boxes repeat the card's structure: inside the card frame, the content in its own thin frame.

**8c. Text: joins the existing type rules**

| Element                                                 | Treatment                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `h2.comments__title` "Comments", `.comment-form__label` | Added to the `.art-piece-details__facts dt` rule: `--text-xs`, `--weight-large`, `letter-spacing: 0.16em`, uppercase, full white. They read exactly like ARTIST / YEAR / GENRE, as strong small labels (no muted or red small text on the dark glass). Own margins: title `0 0 var(--space-3)`, label `display: block; margin-bottom: var(--space-2)` |
| `.comment__text`                                        | The `dd` values' type: `--text-md`, `line-height: 1.6`, `--card-text`, `margin: 0`. Plus `white-space: pre-line` (keeps the writer's line breaks) and `overflow-wrap: anywhere` (a long link wraps inside the box)                                                                                                                                    |
| `time.comment__date`                                    | The card titles' small type (`.art-piece__title`): `--text-xs`, `--weight-small`, `line-height: 1.8`, `--card-text` (full white, since it is small). `display: block; margin-top: var(--space-1)`                                                                                                                                                     |
| `.comments__empty`                                      | The existing dark-card empty state, `.epoch-card__empty`: `margin: 0`, `--card-text-muted` (at `--text-md`, so muted is still readable). Left-aligned, like the comments it stands in for. Not italic: no italic face is loaded, and `font-synthesis: none` would ignore it anyway                                                                    |

**8d. The list**

- `.comments__list`: `margin: 0; padding: 0; list-style: none`, like `.art-list`.
- `.comment`: `padding: var(--space-3) 0`. `.comment + .comment` gets `border-top: var(--card-line)`, the same thin black line as the frames, so entries are separated the way the card separates its parts: quietly. The first entry has no top padding (`.comment:first-child { padding-top: 0 }`), so it sits under the title like a `dd` under its `dt`. The same goes for the bottom padding of the last entry.

**8e. The field: built from existing treatments only** _(the muted-white border is approved)_

There is no input style to reuse, so the textarea takes each property from an existing control or card:

```css
.comment-form__field {
  display: block;
  width: 100%;
  padding: var(--space-2) var(--space-3); /* the glass tiles' padding */
  font: inherit; /* Comfortaa, as on the buttons */
  font-size: var(--text-md);
  line-height: 1.6; /* the dd values' type */
  color: var(--card-text);
  background: transparent; /* the panel's glass shows through, like the label boxes */
  border: 1px solid var(--card-text-muted);
  border-radius: 0; /* square, like every card and tile */
  resize: vertical;
  transition: border-color var(--duration-base) var(--ease-out);
}

.comment-form__field:hover {
  border-color: var(--card-text);
}

.comment-form__field:focus-visible {
  outline: 2px solid var(--color-accent); /* the ring every control has */
  outline-offset: 3px;
  border-color: var(--card-text);
}
```

- **Why the border isn't `--card-line`:** a 1px black line on near-black glass is almost invisible. That is fine for decoration, but a text field's edge has to be found (WCAG 1.4.11 asks for 3 : 1). `--card-text-muted`, the existing muted white, gives about 10 : 1 and is already used on cards. Hover and focus turn it full white (`--card-text`), as the card lines turn white when a card is pressed.
- **Focus ring:** the same accent ring as the hearts, links, Back and pager. On the dark panel it measures about 3 : 1, the minimum. The field's border also turns white on focus, so focus never depends on the red alone.
- `rows={3}` sets the starting height; no fixed height in CSS.
- The `prefers-reduced-motion` block turns its transition off, like the other controls.

**8f. Send: joins the glass tile rules**

`.comment-form__submit` is added to each existing `.pager__button` selector list: the base tile (sheen and card black, padding, `--text-sm`, `--weight-small`, white, `min-width: 3.5rem`), its `::after` inner frame, `:hover` (2px lift, raised shadow), `:focus-visible` (the accent ring) and the `prefers-reduced-motion` block. It is also added to the Back button's click rules (`::after` transition and `:active::after { border-color: #fff }`), so pressing it flashes the inner frame white like every tile and card.

- **Why the pager variant and not Back's:** Back drops the sheen because it sits on the white page. Send sits on the dark panel, where the sheen and the tile's top highlight (`--card-shadow`) are what make its edge visible. Its label is full white, so the button is always readable.
- **Placement:** `.comment-form` is `display: grid; gap: var(--space-3)`; the button has `justify-self: end`, on the right like the pager's buttons (`justify-content: flex-end`).

**8g. Replaced and untouched**

- **Removed:** the starter's `.comments`, `.comments li`, `.comments time` and `.comment-form` rules at the end of the file, replaced by the block above. No component uses them, and they would override the new markup.
- **New block:** "Comments", right after the Details block and its phone media query, with a header comment like the other blocks.
- **Untouched:** every existing rule's values, the art piece card, Back, the heart, the nav, `.details img` and `.palette`.

**8h. Responsive**

- Desktop and tablet: the panel fills the 60rem column under the card.
- Phones (`max-width: 40rem`): the panel's padding drops to `var(--space-3)` with the card's (8a). The framed boxes keep `var(--space-4)`, as the card's label does. Field and button stay in one column, the button on the right. No new breakpoint.

**8i. Validation message and announcement: existing tokens only**

```css
/* An empty submit: the field's edge becomes a 2px accent line, the line a
   favorite card gets. The inset shadow adds the second pixel without moving
   the layout. After the hover and focus rules, so it stays visible on focus. */
.comment-form__field[aria-invalid="true"] {
  border-color: var(--color-accent);
  box-shadow: inset 0 0 0 1px var(--color-accent);
}

/* The message: the artist line's type (.art-piece__artist), in full white */
.comment-form__error {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: var(--weight-large);
  line-height: 1.7;
  color: var(--card-text);
}
```

- **Colour:** the message text is full white, not red. `--color-accent` on the dark glass is about 3 : 1, too little for small text (and the design preferences ask for strong contrast). The red is used only for the field's edge (3 : 1 is enough for a UI boundary), the way it marks a favorite's frame. The error is therefore shown three ways: the message itself, the red edge and `aria-invalid`. It never depends on colour alone.
- **Place:** in the form's grid, between the field and Send, with the form's existing `gap: var(--space-3)`. When it appears, Send moves down by one line. There are no icons or new shapes.
- **Clearing:** when the message is removed on the next keystroke, the field returns to its muted-white edge, or white while focused.
- **Visually hidden announcement:** a `.visually-hidden` utility is added to the Base block, with the standard pattern: `position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0`. These are the technique's fixed values, not design values. Nothing is visible; the text stays in the accessibility tree, so "Comment added" is announced without changing the approved look.

## Files

| Action | File                                                                                                                                                                                                                                                     |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `src/components/Comments/Comments.tsx`, `Comments.test.tsx`                                                                                                                                                                                              |
| Create | `src/components/CommentForm/CommentForm.tsx`, `CommentForm.test.tsx`                                                                                                                                                                                     |
| Modify | `src/types.ts` (`ArtPieceComment` with `id`, `text`, `date`; optional `comments` on `ArtPieceInfo`)                                                                                                                                                      |
| Modify | `src/utils/artPiecesInfo.ts` (`getComments`, `addComment` newest first), `artPiecesInfo.test.ts` (new tests only)                                                                                                                                        |
| Modify | `src/App.tsx` (`handleAddComment` with `crypto.randomUUID()` and `toISOString()`, `onAddComment` to the details route), `App.test.tsx` (new tests only)                                                                                                  |
| Modify | `src/pages/ArtPieceDetailsPage/ArtPieceDetailsPage.tsx` (renders `Comments`), `ArtPieceDetailsPage.test.tsx` (new tests; the two existing `render` calls gain `onAddComment={vi.fn()}`, setup only)                                                      |
| Modify | `src/styles.css` (section 8: new classes join the glass card, `dt`, empty-state and tile selector lists; a new "Comments" block with the field, its invalid state and the message; `.visually-hidden` in Base; the unused starter comment rules removed) |

`ArtPieceDetails`, `FavoriteButton`, the lists, the other pages and `toggleFavorite` do not change. No existing assertion is changed or removed. The only change to existing test code is the required new prop in the details page's two `render` calls, as #8 did for its new props.

## Tests per acceptance criterion

Test-first, with small inline fixtures, queries by role and name, and `@testing-library/user-event` for typing and clicks. Components render without a router (neither has links); the page and `App` tests use the existing `MemoryRouter` and `renderApp` setups. Fixtures give each comment a readable fixed `id` (`"c1"`, `"c2"`).

**Deterministic dates.** Where a test needs a known time, it fakes only the clock: `vi.useFakeTimers({ toFake: ["Date"] })` and `vi.setSystemTime(…)`, so `user-event`'s timers stay real. Expected text is computed in the test with `new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })`, so the tests pass in any CI locale and time zone; the `dateTime` attribute is checked against the exact ISO string. `vi.useRealTimers()` runs in `afterEach`.

**Ids in `App` tests.** They use jsdom's real `crypto.randomUUID()`; no test depends on the id's value, only on the entries being distinct.

| AC     | Test file                      | Test                                                                                                                                                                                                                |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5      | `artPiecesInfo.test.ts`        | `getComments` returns `[]` for a slug with no entry, and for an entry without `comments`                                                                                                                            |
| 5      | `artPiecesInfo.test.ts`        | `getComments` returns only the comments of the given slug                                                                                                                                                           |
| 5      | `artPiecesInfo.test.ts`        | `addComment` on a slug with no entry adds `{ slug, isFavorite: false, comments: [comment] }`                                                                                                                        |
| 5, 10  | `artPiecesInfo.test.ts`        | `addComment` puts the new comment **first** in an existing entry's comments and keeps its `isFavorite`; an entry without `comments` gets a list                                                                     |
| 5      | `artPiecesInfo.test.ts`        | `addComment` changes only the given slug; the other entries are the same objects                                                                                                                                    |
| 5      | `artPiecesInfo.test.ts`        | `addComment` does not change the given list, its entries or their comment arrays                                                                                                                                    |
| 9      | `artPiecesInfo.test.ts`        | `toggleFavorite` keeps an entry's comments                                                                                                                                                                          |
| 1      | `Comments.test.tsx`            | A region named "Comments" with an `h2` "Comments"                                                                                                                                                                   |
| 1, 2   | `Comments.test.tsx`            | With two comments: a list of two items showing each text, in the order given (newest first)                                                                                                                         |
| 3, 11  | `Comments.test.tsx`            | Each comment shows `toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })` of its date in a `time` whose `dateTime` is the stored ISO string                                                       |
| 11     | `Comments.test.tsx`            | The seconds are not shown: a date at `…T14:05:47.000Z` shows no "47"                                                                                                                                                |
| 14     | `Comments.test.tsx`            | Two comments with the same text and the same date but different ids are both shown, and React logs no duplicate-key warning (`console.error` spy)                                                                   |
| 7      | `Comments.test.tsx`            | With no comments: "No comments yet." and no list; the form is still shown                                                                                                                                           |
| 2      | `Comments.test.tsx`            | A comment with HTML in it (`<b>hi</b>`) is shown as literal text                                                                                                                                                    |
| 4      | `CommentForm.test.tsx`         | A textbox labeled "Add comment" (`toBeRequired()` via `aria-required`) and a "Send" submit button                                                                                                                   |
| 5      | `CommentForm.test.tsx`         | Type "Lovely light", click Send → `onAddComment` called once with "Lovely light"; the field is empty again                                                                                                          |
| 5      | `CommentForm.test.tsx`         | Leading and trailing spaces and line breaks are trimmed from the submitted text; line breaks inside are kept                                                                                                        |
| 6, 12  | `CommentForm.test.tsx`         | Send with an empty field → `onAddComment` not called; an alert "Please write a comment first." is shown; the field has `aria-invalid="true"` and that message as its accessible description                         |
| 6, 8   | `CommentForm.test.tsx`         | Send with only spaces and line breaks → not called; the same message and invalid state                                                                                                                              |
| 12     | `CommentForm.test.tsx`         | After the message, typing one character removes it, `aria-invalid` is `false` and the field has no description                                                                                                      |
| 12     | `CommentForm.test.tsx`         | Without an empty submit, no message is shown and the field is not invalid                                                                                                                                           |
| 13     | `CommentForm.test.tsx`         | Before any submit, the status region exists and is empty                                                                                                                                                            |
| 13     | `CommentForm.test.tsx`         | After a valid submit, the status region says "Comment added"; typing again empties it; a second valid submit says "Comment added" again                                                                             |
| 13     | `CommentForm.test.tsx`         | An empty submit after a successful one empties the status region (no "Comment added" next to the error)                                                                                                             |
| 4      | `CommentForm.test.tsx`         | Keyboard only: Tab to the field, type, Tab to Send, Enter → called                                                                                                                                                  |
| 1      | `ArtPieceDetailsPage.test.tsx` | The details page shows the "Comments" region below the art piece, with "No comments yet."                                                                                                                           |
| 2, 5   | `ArtPieceDetailsPage.test.tsx` | With `artPiecesInfo` holding comments for two pieces, the page shows only the comments of the piece in the URL                                                                                                      |
| 5      | `ArtPieceDetailsPage.test.tsx` | Submitting the form calls `onAddComment` with the piece's slug and the text                                                                                                                                         |
| 1      | `ArtPieceDetailsPage.test.tsx` | An unknown slug shows no comment section and no form                                                                                                                                                                |
| 1–6,11 | `App.test.tsx`                 | Open `/art-pieces/the-harvesters` with the clock set → write a comment → Send → it appears with its text and the medium/short date of the set clock; the field is empty; the status says "Comment added"            |
| 5      | `App.test.tsx`                 | Comment on The Harvesters → open Rough Waves (through the Gallery) → "No comments yet."; comment there → back to The Harvesters → only its own comment                                                              |
| 10     | `App.test.tsx`                 | Two comments on one piece, at two set clock times → the newer one is the first list item                                                                                                                            |
| 14     | `App.test.tsx`                 | With the clock frozen, send the same text twice → two list items                                                                                                                                                    |
| 6, 12  | `App.test.tsx`                 | Send with an empty field, and with only spaces → still "No comments yet.", and the inline message is shown; typing removes it                                                                                       |
| 9      | `App.test.tsx`                 | Comment on a piece → Back to the Gallery → open it again → the comment is still there                                                                                                                               |
| 9      | `App.test.tsx`                 | Comment on a piece that is not a favorite → it is not marked, and Favorites still shows "No favorites yet."; mark it as a favorite and unmark it → the comment is still there                                       |
| —      | all                            | All existing tests pass unchanged; in particular "shows the title once", "exactly one `img`" and "no heading for an unknown slug" on the details page, and the loading-state `status` and fetch-error `alert` tests |

## Conventions to follow

- `.tsx` components in their own folder, tests next to them, Vitest globals.
- Strict TypeScript, no `any`. Props types in the component files; only the shared domain type `ArtPieceComment` goes into `types.ts`.
- State stays in `App` and is passed as props; no React Context (as in #8 and #9). The form's own UI state (text, error, announcement) stays in `CommentForm`.
- Pure helpers that return new arrays; state is never changed in place; no in-place `reverse()`.
- Prettier style; no nested ternaries (sonarjs `no-nested-conditional`); no array index as a key (SonarQube); no `Math.random` (sonarjs `pseudo-random`).
- Visual consistency (section 8, approved): reuse first. A new class joins an existing rule's selector list rather than copying its values. New rules use only existing tokens and values the details card already uses, with no new colours, fonts, radii, shadows, custom properties or breakpoints. Comfortaa only; small text in full white on the glass; square corners; the accent focus ring on every control; `prefers-reduced-motion` respected.
- Comments explain why, as in the existing code.
- Branch `feature/10-comments-for-art-pieces`, one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check`, and `npm run coverage` to confirm the new code is covered.
- Stage files by name; never commit sandbox placeholder files.

## Out of scope

- Saving comments (or favorites) in `localStorage` (#12): a reload clears them.
- Deleting or editing a comment (the "delete a comment" and "edit a comment" ideas). The `id` added here is what they will build on, but nothing uses it beyond the React key yet.
- Author names, a character limit or counter, and comment counts on cards or in the nav.
- Comments anywhere but the details page (Spotlight, lists, Favorites).
- The colour palette on the details page (#11).
- Moving focus after sending or after an error; the live regions carry the feedback.
- A choice of sort order, or relative times ("5 minutes ago").
- Restyling any existing component, rule or token (the art piece card, Back, the pager, the heart, the nav), and any new colour, font, radius, shadow or breakpoint.
- New dependencies (no date or id library), React Context or a state library.

## Decisions

1. **State:** `comments` stays an optional property of `ArtPieceInfo` in the existing `artPiecesInfo` state, read through `getComments`. Required would break an existing `toggleFavorite` assertion and touch about 27 fixtures in 8 test files. _(Confirmed.)_
2. **Association:** by slug, through the pure `addComment` / `getComments` helpers. A first comment creates an entry with `isFavorite: false`.
3. **Empty comments:** a `trim()` check on submit; whitespace only counts as empty; the stored text is trimmed; the button stays enabled. An empty submit shows the inline message "Please write a comment first." (`role="alert"`, `aria-invalid`, `aria-describedby`, and the accent edge on the field), cleared by the next keystroke. No native `required` bubble (`noValidate`, `aria-required`). _(Confirmed.)_
4. **Announcement:** "Comment added" in an always-present, visually hidden `role="status"` (polite) region, cleared when typing resumes or on an empty submit. _(Confirmed.)_
5. **Order:** newest first, by `addComment` putting the new comment at the front; rendered as stored. _(Confirmed.)_
6. **Key:** a unique `id` on every comment, from `crypto.randomUUID()` in `App`, used as the React key. Not the timestamp. _(Confirmed.)_
7. **Placement and wording:** below the art piece card on the details page; `h2` "Comments", field label "Add comment", button "Send" (from the wireframe), empty text "No comments yet."
8. **Date:** stored with `toISOString()`, shown with `toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })` in a `<time dateTime>`; the timestamp is taken in `App` when the comment is sent. _(Confirmed.)_
9. **Look:** a second dark glass card under the art piece card, in the same column and on the same left edge. It holds two thin-framed boxes, like the card's label: the comments, then the form. Titles look like the facts' labels, comment text like their values, Send like a pager tile. The text is left-aligned for reading. The starter's unused comment CSS is replaced. _(Approved.)_
10. **Field border:** muted white (`--card-text-muted`), white on hover and focus. _(Approved.)_
11. **Error styling:** white message text, a 2px accent edge on the field (the favorite's line), placed between the field and Send. Only existing tokens are used.

## Open questions

None. All earlier questions are resolved by decisions 1, 3, 4, 5, 6, 8 and 10.

## Verification

1. `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check` and `npm run coverage` all pass.
2. In `npm run dev`:
   - A details page shows "Comments" below the card, with "No comments yet." and the form.
   - Write a comment and press Send: it appears at the top with its text and a date like "17 Dec 2026, 15:05" (no seconds); the field clears.
   - Write a second one: it appears above the first.
   - Send the same text twice quickly: two entries.
   - Send with an empty field, then with spaces only: nothing is added, and "Please write a comment first." appears under the field, whose edge turns red. No browser bubble appears. Type one character: the message and the red edge disappear.
   - Comment on one piece, open another: its comments are separate. Go back: the first comment is still there.
   - Commenting does not mark a piece as favorite; toggling the heart keeps the comments.
   - A comment with several lines keeps its line breaks; a very long word or link wraps inside the panel.
   - Keyboard only: Tab reaches the field and Send; Enter on Send submits; the focus ring is visible.
   - Phone width: the section, field, message and button fit in one column, and both cards narrow their padding together.
3. Screen reader (VoiceOver or NVDA):
   - After Send, "Comment added" is announced once, politely, without moving focus. Each later comment is announced again.
   - After an empty Send, "Please write a comment first." is announced. Moving to the field reads it as invalid, with the message as its description.
   - The section is announced as the "Comments" region with a level 2 heading.
4. Visual check against the existing Details page, side by side with the art piece card:
   - Same glass (sheen, blur, shadow), same 1px inner frame, same width and left edge as the card and Back. The comments card has no red frame when the piece is a favorite.
   - "COMMENTS" and "ADD COMMENT" match "ARTIST / YEAR / GENRE"; comment text matches the facts' values; dates are small and full white.
   - Send looks, lifts, flashes and shows its focus ring exactly like the pager's `<<` / `>>`.
   - The field's edge is clearly visible on the glass; hover and focus turn it white; the accent ring shows on focus. In the error state the edge is a 2px red line, like a favorite's frame, also while focused.
   - The error message reads as clearly as the artist line on the cards; nothing else on the page moves except Send.
   - The hidden announcement leaves no visible trace or gap.
   - Over light and dark parts of the background photo, all text stays readable.
   - With reduced motion turned on in the OS, nothing lifts or transitions.
   - DevTools shows no rule from the removed starter CSS on the new elements, and no colour outside the tokens.
