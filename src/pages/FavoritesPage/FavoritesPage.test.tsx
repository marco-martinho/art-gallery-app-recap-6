import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import FavoritesPage from "./FavoritesPage";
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
  {
    slug: "starry-night",
    name: "The Starry Night",
    artist: "Vincent van Gogh",
    imageSource: "https://example.com/starry-night.jpg",
    year: "1889",
    genre: "Landscape Painting",
  },
];

function renderFavoritesPage(
  artPiecesInfo: ArtPieceInfo[],
  onToggleFavorite = vi.fn()
) {
  return render(
    <FavoritesPage
      artPieces={artPieces}
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />,
    { wrapper: MemoryRouter }
  );
}

function getListTitles() {
  return within(screen.getByRole("list"))
    .getAllByRole("heading")
    .map((heading) => heading.textContent);
}

test("displays the Favorites heading", () => {
  renderFavoritesPage([]);

  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
});

test("lists only the favorite art pieces, in collection order", () => {
  // Marked in a different order than the collection
  renderFavoritesPage([
    { slug: "starry-night", isFavorite: true },
    { slug: "the-harvesters", isFavorite: true },
  ]);

  expect(getListTitles()).toEqual(["The Harvesters", "The Starry Night"]);
  expect(screen.queryByText("Rough Waves")).not.toBeInTheDocument();
});

test("ignores unmarked entries and slugs that are not in the collection", () => {
  renderFavoritesPage([
    { slug: "rough-waves", isFavorite: false },
    { slug: "not-in-the-collection", isFavorite: true },
    { slug: "the-harvesters", isFavorite: true },
  ]);

  expect(getListTitles()).toEqual(["The Harvesters"]);
});

test("displays the image, title and artist of each favorite", () => {
  renderFavoritesPage([
    { slug: "the-harvesters", isFavorite: true },
    { slug: "rough-waves", isFavorite: true },
  ]);

  const list = screen.getByRole("list");
  expect(
    within(list).getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toHaveAttribute("src", "https://example.com/the-harvesters.jpg");
  expect(
    within(list).getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(
    within(list).getByText("Pieter Bruegel the Elder")
  ).toBeInTheDocument();
  expect(
    within(list).getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toHaveAttribute("src", "https://example.com/rough-waves.jpg");
  expect(
    within(list).getByRole("heading", { name: "Rough Waves" })
  ).toBeInTheDocument();
  expect(within(list).getByText("Ogata Kōrin")).toBeInTheDocument();
});

test("gives each favorite an active favorite button that toggles it by slug", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  renderFavoritesPage(
    [
      { slug: "the-harvesters", isFavorite: true },
      { slug: "rough-waves", isFavorite: true },
    ],
    onToggleFavorite
  );

  const harvestersButton = screen.getByRole("button", {
    name: "Favorite The Harvesters",
  });
  expect(harvestersButton).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.getByRole("button", { name: "Favorite Rough Waves" })
  ).toHaveAttribute("aria-pressed", "true");

  await user.click(harvestersButton);
  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(onToggleFavorite).toHaveBeenCalledWith("the-harvesters");
});

test("links each favorite to its details page", () => {
  renderFavoritesPage([{ slug: "rough-waves", isFavorite: true }]);

  expect(screen.getByRole("link", { name: /Rough Waves/ })).toHaveAttribute(
    "href",
    "/art-pieces/rough-waves"
  );
});

test("shows a message and no list when there are no favorites", () => {
  renderFavoritesPage([{ slug: "rough-waves", isFavorite: false }]);

  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
  expect(screen.getByText("No favorites yet.")).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});
