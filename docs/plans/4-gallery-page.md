# Plan: Issue #4 – Gallery Page

Status: approved

## Context

`src/App.tsx` is still the starter placeholder: no components, types or tests yet. `react-router` v8 and `swr` are already installed, so no dependencies are needed. `src/styles.css` contains starter rules for `.art-list` and `.art-piece` as well as rules for later issues (`nav`, `.favorite-button`, `.palette`, `.comments`, `.spotlight`, `.details`).

The live API (`https://example-apis.vercel.app/api/art`) returns 11 art pieces. Every piece has all 8 properties: `slug`, `artist`, `name`, `imageSource`, `year` (always a string, sometimes a range like `"ca. 1830–32"`), `genre`, `colors` (5 hex strings) and `dimensions` (`height`, `width`, `type`). The image shapes vary a lot, from 1920×1283 landscape to 1920×2786 portrait.

The app should become more sophisticated and visually distinctive than the earlier Art Gallery App (recap 5). This issue lays a visual foundation for that without adding features beyond its scope.

## User story

**As an** art enthusiast **I want to** see a list of all art pieces **so that** I can get an overview of each one.

## Acceptance criteria

1. All art pieces are displayed in a list.
2. Each art piece's image is displayed.
3. Each art piece's title is displayed.
4. Each art piece's artist's name is displayed.
5. The list is available on the route `/art-pieces`.

The issue's tasks also ask for an `ArtPiece` type, a typed `fetcher`, `useSWR`, loading and error states, a list component and a preview component.

## Implementation approach

### 1. `ArtPiece` type (`src/types.ts`)

Only the properties used now:

```ts
export type ArtPiece = {
  slug: string; // React key now; route param in #7, favorites/comments in #8/#10
  name: string;
  artist: string;
  imageSource: string;
};
```

Later issues add properties as they use them (`year` and `genre` in #7, `colors` in #11). `types.ts` holds only shared domain types. Each component's props type lives in the component's own file.

### 2. Fetcher (`src/fetcher.ts`)

```ts
export async function fetcher(url: string): Promise<ArtPiece[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load art pieces (${response.status})`);
  }
  const data: ArtPiece[] = await response.json();
  return data;
}
```

It has its own module so it can be unit-tested on its own.

### 3. Fetch once in `App.tsx`, with an app shell that always renders

- `const { data, error, isLoading } = useSWR<ArtPiece[], Error>(ART_API_URL, fetcher);`, where `ART_API_URL` is a module constant.
- The shell always renders: a `<header>` with the wordmark and a `<main>`. Only the content inside `<main>` switches. This leaves room for the `Navigation` in #6, which then stays visible while the data loads.
- The content of `<main>`:
  - When there is an `error`: `<p role="alert">` with a friendly message.
  - While there is no data yet: `<p role="status">Loading the collection…</p>`.
  - Otherwise: `<Routes>` with `<Route path="/art-pieces" element={<GalleryPage artPieces={data} />} />`.
- The switch is written with `if` statements in a small helper, not nested ternaries, because sonarjs flags those.
- Later issues extend this: #5, #7 and #9 each add a `<Route>` that receives `artPieces` as props, and the favorite state for #8 also lives in `App`. No context and no custom hook.

### 4. Components

| Component                                            | Props (typed in its file)   | Renders                                                                                                                        |
| ---------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `src/pages/GalleryPage/GalleryPage.tsx`              | `{ artPieces: ArtPiece[] }` | Page header (`<h1>Gallery</h1>`) and `<ArtPieces>`                                                                             |
| `src/components/ArtPieces/ArtPieces.tsx`             | `{ artPieces: ArtPiece[] }` | `<ul>` with one `<li key={slug}>` per piece, each containing `<ArtPiecePreview>`                                               |
| `src/components/ArtPiecePreview/ArtPiecePreview.tsx` | `{ artPiece: ArtPiece }`    | `<figure>` with `<img alt="{name} by {artist}" loading="lazy">` and a `<figcaption>` holding the title (`<h2>`) and the artist |

- `ArtPieces` has no heading, so #9 (Favorites) can reuse it under a different page.
- `ArtPiecePreview` takes the whole `artPiece`, so #7 (a link via `slug`) and #8 (a favorite button) can build on it without changing its props.
- `GalleryPage` is thin. It sets up the pattern of one page component per route for #5, #7 and #9.

### 5. Visual foundation (CSS only, in `src/styles.css`, no new dependencies)

The look is a "museum wall" rather than app cards:

- **Design tokens** as `:root` custom properties:
  - colors: a warm wall `#f3efe7`, ink, muted ink, one accent, a mat color
  - font stacks: a serif display stack (`"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`) for titles and the system sans stack for UI text
  - a type scale, a spacing scale, a shadow, motion durations
- **Matted frames, not cropped cards.** Each image sits in a fixed-ratio frame (for example 4:5) with a mat-colored inset and `object-fit: contain`. The whole artwork is visible, the grid stays even and the space is reserved while images load. Corners are square.
- **Wall-label captions.** The title is set in serif italic. The artist is set in small caps, in letter-spaced sans and muted ink.
- **Page header.** A large serif `h1` with generous whitespace.
- **Grid.** A responsive grid (`repeat(auto-fill, minmax(16rem, 1fr))`) with airy gaps.
- **Hover.** A subtle lift and a deeper shadow, turned off under `prefers-reduced-motion`.
- **Loading and error states.** Calm, centered serif notes.
- **Which starter rules change.** Only `body`, `main`, `.art-list` and `.art-piece` are restyled, and the tokens, header and page-header rules are added. The rules for `nav`, `.favorite-button`, `.palette`, `.comments`, `.spotlight` and `.details` stay as they are for their own issues.

## Files

| Action | File                                                              |
| ------ | ----------------------------------------------------------------- |
| Create | `src/types.ts`                                                    |
| Create | `src/fetcher.ts`, `src/fetcher.test.ts`                           |
| Create | `src/components/ArtPieces/ArtPieces.tsx`, `.test.tsx`             |
| Create | `src/components/ArtPiecePreview/ArtPiecePreview.tsx`, `.test.tsx` |
| Create | `src/pages/GalleryPage/GalleryPage.tsx`, `.test.tsx`              |
| Create | `src/App.test.tsx`                                                |
| Modify | `src/App.tsx`, `src/styles.css`                                   |

## Tests per acceptance criterion

The tests are written test-first, one criterion at a time. Each test file defines its own fixtures of 2–3 pieces inline.

| AC      | Test                                                                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2, 3, 4 | `ArtPiecePreview`: an `img` named "Wheat Field with Cypresses by Vincent van Gogh" with the correct `src`, a heading with the title, and the artist's name.                 |
| 1       | `ArtPieces`: a `list` with one `listitem` per piece, and every title is shown.                                                                                              |
| 1       | `GalleryPage`: the "Gallery" heading and every piece are rendered.                                                                                                          |
| 5, 1    | `App` in `MemoryRouter initialEntries={["/art-pieces"]}`, with `fetch` mocked via `vi.spyOn`: all pieces appear after loading, and `fetch` is called once with the API URL. |
| loading | `App`: the `status` "Loading the collection…" is shown before the data resolves.                                                                                            |
| error   | `App`: when `fetch` returns `ok: false`, the `alert` message is shown and no list is rendered.                                                                              |
| 5       | `App` at `/`: the gallery list is not rendered (it exists only on `/art-pieces`).                                                                                           |
| fetcher | Returns the parsed array when `ok`, and throws an `Error` when not `ok`.                                                                                                    |

The `App` tests wrap the app in `<SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}>`. This gives each test its own cache and stops error retries. The wrapper lives only in the tests, not in the app.

Before the PR: `npm run check`, `npm run lint`, `npm run test:run`, `npm run format:check` and `npm run build`, plus `npm run coverage` to confirm the new files are covered.

## Conventions to follow

- Components are `.tsx` files, and tests sit next to the code. Vitest globals: no imports for `test`, `expect` or `vi`.
- Prettier style, strict TypeScript, no `any`.
- Branch `feature/4-gallery-page`, one PR, conventional commits (`docs:` for the plan, `feat:` for the code).
- Stage files by name (the sandbox creates placeholder files such as `.bashrc` in the repo; never commit them).

## Out of scope

- The Spotlight page at `/`, and any redirect from `/` (#5).
- Navigation and the "Page not found" message (#6).
- Links to the details page (#7), favorites (#8), color palettes (#11).
- Retry button, skeleton loaders, search, sort, filter, dark mode, web fonts.
- Context or a state library, and new dependencies.

## Decisions (open questions, resolved)

1. **Fields in `ArtPiece`.** Only the properties used now (`slug`, `name`, `artist`, `imageSource`). Later issues add the others.
2. **CSS location.** One `src/styles.css` with tokens and sections, as in the starter.
3. **The `/` route.** Left empty until #5. No redirect.
4. **Fonts.** System font stacks only, no external font requests.
5. **`GalleryPage`.** A thin page component that renders `<ArtPieces>`, so #9 can reuse the list.
