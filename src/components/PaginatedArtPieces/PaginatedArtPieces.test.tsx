import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";

import PaginatedArtPieces from "./PaginatedArtPieces";
import type { ArtPiece, ArtPieceInfo } from "../../types";

function createArtPieces(count: number): ArtPiece[] {
  return Array.from({ length: count }, (_, index) => ({
    slug: `art-piece-${index + 1}`,
    name: `Art piece ${index + 1}`,
    artist: "An artist",
    imageSource: `https://example.com/art-piece-${index + 1}.jpg`,
    year: "1889",
    genre: "Painting",
  }));
}

function getTitles() {
  return within(screen.getByRole("list"))
    .getAllByRole("heading")
    .map((heading) => heading.textContent);
}

function titles(from: number, to: number) {
  return Array.from(
    { length: to - from + 1 },
    (_, index) => `Art piece ${from + index}`
  );
}

test("shows every art piece and no page buttons for 24 art pieces", () => {
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(24)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(getTitles()).toEqual(titles(1, 24));
  expect(
    screen.queryByRole("button", { name: /^(Next|Previous) page$/ })
  ).not.toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test("shows the first 24 art pieces and a next button above and below them", () => {
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(25)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(getTitles()).toEqual(titles(1, 24));
  expect(screen.getAllByRole("button", { name: "Next page" })).toHaveLength(2);
  expect(
    screen.queryByRole("button", { name: "Previous page" })
  ).not.toBeInTheDocument();
});

test("labels the page buttons >> and << and groups them in navigations", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(30)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const [topPages, bottomPages] = screen.getAllByRole("navigation", {
    name: "Gallery pages",
  });
  expect(
    within(topPages).getByRole("button", { name: "Next page" })
  ).toHaveTextContent(">>");

  await user.click(
    within(bottomPages).getByRole("button", { name: "Next page" })
  );

  expect(
    within(screen.getAllByRole("navigation")[0]).getByRole("button", {
      name: "Previous page",
    })
  ).toHaveTextContent("<<");
});

test("places one group of page buttons above the list and one below it", () => {
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(30)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const [topPages, bottomPages] = screen.getAllByRole("navigation");
  const list = screen.getByRole("list");

  expect(
    topPages.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy();
  expect(
    bottomPages.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_PRECEDING
  ).toBeTruthy();
});

test("shows the next group of art pieces when >> is clicked", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(30)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(titles(25, 30));
  expect(
    screen.queryByRole("button", { name: "Next page" })
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: "Previous page" })).toHaveLength(
    2
  );
});

test("goes back to the previous group when << is clicked", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(30)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[1]);
  await user.click(screen.getAllByRole("button", { name: "Previous page" })[1]);

  expect(getTitles()).toEqual(titles(1, 24));
});

test("shows both buttons on a page in the middle", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(49)}
      label="Gallery"
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(titles(25, 48));
  expect(screen.getAllByRole("button", { name: "Next page" })).toHaveLength(2);
  expect(screen.getAllByRole("button", { name: "Previous page" })).toHaveLength(
    2
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(["Art piece 49"]);
});

test("brings the start of the new group into view after a page change", async () => {
  const user = userEvent.setup();
  // jsdom does not implement scrolling, so the browser API is stubbed
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;

  try {
    render(
      <PaginatedArtPieces
        artPieces={createArtPieces(30)}
        label="Gallery"
        artPiecesInfo={[]}
        onToggleFavorite={vi.fn()}
      />,
      { wrapper: MemoryRouter }
    );

    await user.click(screen.getAllByRole("button", { name: "Next page" })[1]);

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getAllByRole("navigation")[0].parentElement
    );
  } finally {
    // @ts-expect-error -- restore jsdom's original (missing) implementation
    delete Element.prototype.scrollIntoView;
  }
});

// Shows the URL next to the list, so the tests can check the ?page= param
function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderAt(url: string, count: number) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <PaginatedArtPieces
                artPieces={createArtPieces(count)}
                label="Gallery"
                artPiecesInfo={[]}
                onToggleFavorite={vi.fn()}
              />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

test("shows the page given in the URL", () => {
  renderAt("/art-pieces?page=2", 30);

  expect(getTitles()).toEqual(titles(25, 30));
});

test("puts the page into the URL, and removes it again for page 1", async () => {
  const user = userEvent.setup();
  renderAt("/art-pieces", 30);

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);
  expect(screen.getByTestId("location")).toHaveTextContent(
    "/art-pieces?page=2"
  );

  await user.click(screen.getAllByRole("button", { name: "Previous page" })[0]);
  expect(screen.getByTestId("location")).toHaveTextContent(/^\/art-pieces$/);
  expect(getTitles()).toEqual(titles(1, 24));
});

test.each(["abc", "0", "-1", "1.5"])(
  "shows the first page for the invalid page %s",
  (page) => {
    renderAt(`/art-pieces?page=${page}`, 30);

    expect(getTitles()).toEqual(titles(1, 24));
  }
);

test("shows the last page for a page past the end", () => {
  renderAt("/art-pieces?page=99", 30);

  expect(getTitles()).toEqual(titles(25, 30));
});

test("passes the favorite status and the toggle to the cards of the page", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "art-piece-2", isFavorite: true },
  ];
  render(
    <PaginatedArtPieces
      artPieces={createArtPieces(3)}
      label="Gallery"
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("button", { name: "Favorite Art piece 2" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.getByRole("button", { name: "Favorite Art piece 1" })
  ).toHaveAttribute("aria-pressed", "false");

  await user.click(
    screen.getByRole("button", { name: "Favorite Art piece 3" })
  );
  expect(onToggleFavorite).toHaveBeenCalledWith("art-piece-3");
});
