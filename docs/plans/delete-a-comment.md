# Plan: Delete a Comment

Status: approved

Bonus idea `.github/templates/ideas/delete-a-comment.md`, without its own issue. It ships on `feature/logo-home-link`, in one pull request with the logo link.

## Context

Comments live in `artPiecesInfo` in `App`, newest first, and every comment already has a unique `id` (`crypto.randomUUID()`). `App` saves the whole list to `localStorage` in a `useEffect` after every change, so a deletion is saved and survives a reload without new storage code. `ArtPieceDetailsPage` binds the slug; `Comments` only sees the comments of its art piece.

## Acceptance criteria

1. Every comment has a small square glass button with an X in its top-right corner, styled and behaving like the other glass buttons (Back, Send, pager).
2. No delete button is shown when there are no comments.
3. Comment text and date never run under the X: the space beside the button is reserved at every screen size. Long comments wrap.
4. Hovering the X (mouse or pen) or focusing it with the keyboard shows a glass warning card with exactly: "Delete comment? This action cannot be undone."
5. The warning stays visible while the pointer is in the hover area (the comment, the card and the gap between them) and hides when it leaves, on blur and on Escape.
6. Wide screens: the card sits to the right of the Comments card, level with the comment. Narrower screens: it sits below the comment, right-aligned, in the flow. It never covers comment text, an X or any other control.
7. The switch between the two placements is measured: the free space right of the Comments card, against the card's width, gap and page margin.
8. Clicking or tapping the X deletes that comment at once. Touch shows no warning and asks for no second tap.
9. Only that comment is removed, even with the same text and time; other art pieces are unchanged. The deletion survives a reload.
10. Keyboard and screen readers: every X has a unique name and the warning as its description; after a delete, focus moves to the next X, the previous one, or the Comments heading. What the screen reader reads there is the feedback: no "Comment deleted" announcement, because the page keeps a single status region (`CommentForm`'s), as the existing tests expect.

## Implementation

- `src/utils/artPiecesInfo.ts`: `deleteComment(artPiecesInfo, slug, commentId)`, a new list, `filter` by id. The last delete leaves `comments: []`.
- `src/App.tsx`: `handleDeleteComment(slug, id)`, passed down as `onDeleteComment`.
- `ArtPieceDetailsPage.tsx`: binds the slug.
- `Comments.tsx`: the X buttons, the warning state (`commentId`, `placement`, `offset`), the measurement, Escape and resize listeners while it shows, and focus handling. The warning text is in a visually hidden element that every X references with `aria-describedby`; the visible card is `aria-hidden`.
- `src/styles.css`: `--comment-delete-size` (2rem, 2.75rem on coarse pointers), `--warning-width`, `--warning-gap`, `--warning-margin`; the X joins the shared glass-button rules; the card reuses the card tokens.

### Hover area

The card is rendered inside the comment's `<li>`, so moving from the X to the card never leaves the `<li>` in the DOM. On the side, an invisible bridge (`::before`) fills the gap between the `<li>` and the card, so the pointer stays inside the area on its way across. The warning hides when the pointer leaves the `<li>` (which includes the card and the bridge).

## Tests

- `artPiecesInfo.test.ts`: removes only the id (twins too), keeps order and favorite, other pieces unchanged, last delete leaves `[]`, unknown id or slug changes nothing, no mutation.
- `Comments.test.tsx`: buttons only with comments, unique names, the right id on click, warning on hover and keyboard focus, hidden on leave, blur and Escape, stays while moving to the card, none on touch, accessible description, placement side or below by measurement and on resize, focus after delete.
- `ArtPieceDetailsPage.test.tsx`: the slug in the URL and the comment's id.
- `App.test.tsx`: deletes the right comment, other pieces unchanged, the form still works after the last delete, saved in `localStorage` and still gone after a reload.
- By hand: the layout at 375, 768, 1024, 1280, 1440 and 1920px.

## Out of scope

Editing comments, undo, a confirmation dialog, any change to the form, the date format or the storage.
