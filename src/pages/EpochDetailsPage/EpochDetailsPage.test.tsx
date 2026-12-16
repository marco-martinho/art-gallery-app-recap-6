import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";

import EpochDetailsPage from "./EpochDetailsPage";
import type { ArtPiece, ArtPieceInfo } from "../../types";

// No art piece from the Contemporary Art period (XX–XXI).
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
    slug: "wheat-field-with-cypresses",
    name: "Wheat Field with Cypresses",
    artist: "Vincent van Gogh",
    imageSource: "https://example.com/wheat-field-with-cypresses.jpg",
    year: "1889",
    genre: "Landscape Painting",
  },
  {
    slug: "the-blue-boy",
    name: "The Blue Boy",
    artist: "Thomas Gainsborough",
    imageSource: "https://example.com/the-blue-boy.jpg",
    year: "1770",
    genre: "Painting",
  },
  {
    slug: "impression-sunrise",
    name: "Impression, Sunrise",
    artist: "Claude Monet",
    imageSource: "https://example.com/impression-sunrise.jpg",
    year: "1872",
    genre: "Painting",
  },
];

// Shows where the router is, for every route other than the period page
function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname}</p>;
}

function renderEpochDetailsPage(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route
          path="/art-periods/:period"
          element={
            <EpochDetailsPage
              artPieces={artPieces}
              artPiecesInfo={[]}
              onToggleFavorite={vi.fn()}
            />
          }
        />
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

test("displays the title and centuries of the period", () => {
  renderEpochDetailsPage("/art-periods/modern-art");

  expect(
    screen.getByRole("heading", { level: 1, name: "Modern Art (XIX)" })
  ).toBeInTheDocument();
});

test("lists only the art pieces of the period", () => {
  renderEpochDetailsPage("/art-periods/modern-art");

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  expect(
    within(list)
      .getAllByRole("heading")
      .map((heading) => heading.textContent)
  ).toEqual(["Wheat Field with Cypresses", "Impression, Sunrise"]);
});

test("lists the art pieces of another period", () => {
  renderEpochDetailsPage("/art-periods/early-modern-art");

  expect(
    screen.getByRole("heading", { level: 1, name: "Early Modern Art (XVIII)" })
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("list"))
      .getAllByRole("heading")
      .map((heading) => heading.textContent)
  ).toEqual(["The Blue Boy"]);
});

test("displays a message instead of a list for a period without art pieces", () => {
  renderEpochDetailsPage("/art-periods/contemporary-art");

  expect(
    screen.getByRole("heading", { level: 1, name: "Contemporary Art (XX–XXI)" })
  ).toBeInTheDocument();
  expect(
    screen.getByText("No artworks from this period yet.")
  ).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("displays a message for an unknown period", () => {
  renderEpochDetailsPage("/art-periods/unknown");

  expect(screen.getByText("Historical period not found")).toBeInTheDocument();
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("shows at most 24 art pieces of the period at a time", () => {
  const manyArtPieces: ArtPiece[] = Array.from({ length: 30 }, (_, index) => ({
    slug: `art-piece-${index + 1}`,
    name: `Art piece ${index + 1}`,
    artist: "An artist",
    imageSource: `https://example.com/art-piece-${index + 1}.jpg`,
    year: "1889",
    genre: "Painting",
  }));

  render(
    <MemoryRouter initialEntries={["/art-periods/modern-art"]}>
      <Routes>
        <Route
          path="/art-periods/:period"
          element={
            <EpochDetailsPage
              artPieces={manyArtPieces}
              artPiecesInfo={[]}
              onToggleFavorite={vi.fn()}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );

  expect(
    within(screen.getByRole("list")).getAllByRole("listitem")
  ).toHaveLength(24);
  expect(
    screen.getAllByRole("navigation", { name: "Modern Art pages" })
  ).toHaveLength(2);
});

test("shows the favorite status of the period's art pieces and toggles it by slug", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "impression-sunrise", isFavorite: true },
  ];
  render(
    <MemoryRouter initialEntries={["/art-periods/modern-art"]}>
      <Routes>
        <Route
          path="/art-periods/:period"
          element={
            <EpochDetailsPage
              artPieces={artPieces}
              artPiecesInfo={artPiecesInfo}
              onToggleFavorite={onToggleFavorite}
            />
          }
        />
      </Routes>
    </MemoryRouter>
  );

  expect(
    screen.getByRole("button", { name: "Favorite Impression, Sunrise" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.getByRole("button", { name: "Favorite Wheat Field with Cypresses" })
  ).toHaveAttribute("aria-pressed", "false");

  await user.click(
    screen.getByRole("button", { name: "Favorite Wheat Field with Cypresses" })
  );
  expect(onToggleFavorite).toHaveBeenCalledWith("wheat-field-with-cypresses");
});

test.each(["/art-periods/modern-art", "/art-periods/unknown"])(
  "displays a Back button that opens the Epoch page when %s was opened directly",
  async (route) => {
    const user = userEvent.setup();
    renderEpochDetailsPage(route);

    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByTestId("location")).toHaveTextContent(/^\/epoch$/);
  }
);
