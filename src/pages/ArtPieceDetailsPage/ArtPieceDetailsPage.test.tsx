import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  type InitialEntry,
} from "react-router";

import ArtPieceDetailsPage from "./ArtPieceDetailsPage";
import type { ArtPiece, ArtPieceInfo } from "../../types";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
    genre: "Landscape Painting",
  },
  {
    slug: "rough-waves",
    name: "Rough Waves",
    artist: "Ogata Kōrin",
    imageSource: "https://example.com/rough-waves.jpg",
    year: "ca. 1704",
    genre: "Japanese Screen Painting",
  },
];

// Shows where the router is, for every route other than the details page
function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderDetailsPage(entries: InitialEntry[]) {
  return render(
    <MemoryRouter initialEntries={entries}>
      <Link to="/art-pieces/rough-waves">Open Rough Waves</Link>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              artPieces={artPieces}
              artPiecesInfo={[]}
              onToggleFavorite={vi.fn()}
              onAddComment={vi.fn()}
              onDeleteComment={vi.fn()}
            />
          }
        />
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

// A details page reached by clicking a card in the list at `from`
function fromList(from: string): InitialEntry[] {
  return [from, { pathname: "/art-pieces/the-harvesters", state: { from } }];
}

let scrollTo: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  // jsdom does not implement scrolling, so the browser API is stubbed
  scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("displays the art piece of the slug in the URL", () => {
  renderDetailsPage(["/art-pieces/the-harvesters"]);

  expect(
    screen.getByRole("heading", { level: 1, name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toHaveAttribute("src", "https://example.com/the-harvesters.jpg");
  expect(screen.getAllByRole("img")).toHaveLength(1);
  expect(screen.getByText("Landscape Painting")).toBeInTheDocument();
});

test("shows the title once, as the only level 1 heading", () => {
  renderDetailsPage(["/art-pieces/the-harvesters"]);

  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getAllByText("The Harvesters")).toHaveLength(1);
});

test("displays a message for an unknown slug", () => {
  renderDetailsPage(["/art-pieces/unknown"]);

  expect(screen.getByText("Art piece not found")).toBeInTheDocument();
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

test("displays a Back button", () => {
  renderDetailsPage(["/art-pieces/the-harvesters"]);

  expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
});

test("goes back to the Gallery page the user came from", async () => {
  const user = userEvent.setup();
  renderDetailsPage(fromList("/art-pieces?page=2"));

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent(
    "/art-pieces?page=2"
  );
});

test("goes back to the period page the user came from", async () => {
  const user = userEvent.setup();
  renderDetailsPage(fromList("/art-periods/modern-art?page=2"));

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent(
    "/art-periods/modern-art?page=2"
  );
});

test("returns through the browser history, not to the URL in state.from", async () => {
  const user = userEvent.setup();
  renderDetailsPage([
    "/art-periods/modern-art?page=2",
    {
      pathname: "/art-pieces/the-harvesters",
      state: { from: "/art-pieces?page=3" },
    },
  ]);

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent(
    "/art-periods/modern-art?page=2"
  );
});

test("goes to the Gallery when the page was opened directly", async () => {
  const user = userEvent.setup();
  renderDetailsPage(["/art-pieces/the-harvesters"]);

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent(/^\/art-pieces$/);
});

test("scrolls to the top when it opens and when the art piece changes", async () => {
  const user = userEvent.setup();
  renderDetailsPage(["/art-pieces/the-harvesters"]);

  expect(scrollTo).toHaveBeenCalledTimes(1);
  expect(scrollTo).toHaveBeenLastCalledWith(0, 0);

  await user.click(screen.getByRole("link", { name: "Open Rough Waves" }));

  expect(
    screen.getByRole("heading", { level: 1, name: "Rough Waves" })
  ).toBeInTheDocument();
  expect(scrollTo).toHaveBeenCalledTimes(2);
  expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
});

test("shows the favorite status of the art piece and toggles it by slug", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true },
  ];
  render(
    <MemoryRouter initialEntries={["/art-pieces/the-harvesters"]}>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              artPieces={artPieces}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={onToggleFavorite}
              onAddComment={vi.fn()}
              onDeleteComment={vi.fn()}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );

  const button = screen.getByRole("button", {
    name: "Favorite The Harvesters",
  });
  expect(button).toHaveAttribute("aria-pressed", "true");

  await user.click(button);
  expect(onToggleFavorite).toHaveBeenCalledWith("the-harvesters");
});

function renderWithComments(
  artPiecesInfo: ArtPieceInfo[],
  onAddComment = vi.fn()
) {
  render(
    <MemoryRouter initialEntries={["/art-pieces/the-harvesters"]}>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              artPieces={artPieces}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={vi.fn()}
              onAddComment={onAddComment}
              onDeleteComment={vi.fn()}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );
  return onAddComment;
}

test("shows the Comments section below the art piece", () => {
  renderWithComments([]);

  const comments = screen.getByRole("region", { name: "Comments" });
  const card = screen.getByRole("article");
  expect(
    card.compareDocumentPosition(comments) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy();
  expect(within(comments).getByText("No comments yet.")).toBeInTheDocument();
});

test("shows only the comments of the art piece in the URL", () => {
  renderWithComments([
    {
      slug: "the-harvesters",
      isFavorite: false,
      comments: [
        { id: "c1", text: "Golden fields", date: "2026-12-17T14:05:00.000Z" },
      ],
    },
    {
      slug: "rough-waves",
      isFavorite: false,
      comments: [
        { id: "c2", text: "Wild water", date: "2026-12-17T14:10:00.000Z" },
      ],
    },
  ]);

  const comments = screen.getByRole("region", { name: "Comments" });
  expect(within(comments).getByText("Golden fields")).toBeInTheDocument();
  expect(within(comments).queryByText("Wild water")).not.toBeInTheDocument();
});

test("adds a comment to the art piece in the URL", async () => {
  const user = userEvent.setup();
  const onAddComment = renderWithComments([]);

  await user.type(
    screen.getByRole("textbox", { name: "Add comment" }),
    "Golden fields"
  );
  await user.click(screen.getByRole("button", { name: "Send" }));

  expect(onAddComment).toHaveBeenCalledTimes(1);
  expect(onAddComment).toHaveBeenCalledWith("the-harvesters", "Golden fields");
});

test("shows no comment section for an unknown slug", () => {
  renderDetailsPage(["/art-pieces/unknown"]);

  expect(
    screen.queryByRole("region", { name: "Comments" })
  ).not.toBeInTheDocument();
  expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
});

test("displays the color palette of the art piece in the URL", () => {
  const piecesWithColors: ArtPiece[] = [
    { ...artPieces[0], colors: ["#37412E", "#8D7332"] },
    { ...artPieces[1], colors: ["#718F98"] },
  ];
  render(
    <MemoryRouter initialEntries={["/art-pieces/the-harvesters"]}>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              artPieces={piecesWithColors}
              artPiecesInfo={[]}
              onToggleFavorite={vi.fn()}
              onAddComment={vi.fn()}
              onDeleteComment={vi.fn()}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );

  const palette = screen.getByRole("list", { name: "Color palette" });
  expect(
    within(palette)
      .getAllByRole("listitem")
      .map((item) => item.textContent)
  ).toEqual(["#37412E", "#8D7332"]);
  expect(screen.queryByText("#718F98")).not.toBeInTheDocument();
});

test("deletes a comment of the art piece in the URL, by its id", async () => {
  const user = userEvent.setup();
  const onDeleteComment = vi.fn();
  const date = "2026-12-17T14:05:00.000Z";
  render(
    <MemoryRouter initialEntries={["/art-pieces/the-harvesters"]}>
      <Routes>
        <Route
          path="/art-pieces/:slug"
          element={
            <ArtPieceDetailsPage
              artPieces={artPieces}
              artPiecesInfo={[
                {
                  slug: "the-harvesters",
                  isFavorite: false,
                  comments: [{ id: "c1", text: "Golden fields", date }],
                },
                {
                  slug: "rough-waves",
                  isFavorite: false,
                  comments: [{ id: "c2", text: "Wild water", date }],
                },
              ]}
              onToggleFavorite={vi.fn()}
              onAddComment={vi.fn()}
              onDeleteComment={onDeleteComment}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );

  const comments = screen.getByRole("region", { name: "Comments" });
  await user.click(
    within(comments).getByRole("button", { name: /^Delete comment from/ })
  );

  expect(onDeleteComment).toHaveBeenCalledTimes(1);
  expect(onDeleteComment).toHaveBeenCalledWith("the-harvesters", "c1");
});
