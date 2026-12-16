import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import GalleryPage from "./GalleryPage";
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

test("displays the Gallery heading", () => {
  render(
    <GalleryPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("heading", { level: 1, name: "Gallery" })
  ).toBeInTheDocument();
});

test("displays every art piece in a list", () => {
  render(
    <GalleryPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  expect(within(list).getByText("The Harvesters")).toBeInTheDocument();
  expect(within(list).getByText("Rough Waves")).toBeInTheDocument();
});

test("shows at most 24 art pieces at a time, with buttons for the next group", () => {
  const manyArtPieces: ArtPiece[] = Array.from({ length: 30 }, (_, index) => ({
    slug: `art-piece-${index + 1}`,
    name: `Art piece ${index + 1}`,
    artist: "An artist",
    imageSource: `https://example.com/art-piece-${index + 1}.jpg`,
    year: "1889",
    genre: "Painting",
  }));

  render(
    <GalleryPage
      artPieces={manyArtPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    within(screen.getByRole("list")).getAllByRole("listitem")
  ).toHaveLength(24);
  expect(
    screen.getAllByRole("navigation", { name: "Gallery pages" })
  ).toHaveLength(2);
});

test("shows the favorite status of every art piece and toggles it by slug", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "rough-waves", isFavorite: true },
  ];
  render(
    <GalleryPage
      artPieces={artPieces}
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("button", { name: "Favorite Rough Waves" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.getByRole("button", { name: "Favorite The Harvesters" })
  ).toHaveAttribute("aria-pressed", "false");

  await user.click(
    screen.getByRole("button", { name: "Favorite The Harvesters" })
  );
  expect(onToggleFavorite).toHaveBeenCalledWith("the-harvesters");
});
