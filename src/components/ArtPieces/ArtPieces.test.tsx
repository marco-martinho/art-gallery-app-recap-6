import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

import ArtPieces from "./ArtPieces";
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
    slug: "the-card-players",
    name: "The Card Players",
    artist: "Paul Cézanne",
    imageSource: "https://example.com/the-card-players.jpg",
    year: "1892",
    genre: "Genre Painting",
  },
];

test("displays all art pieces in a list", () => {
  render(
    <ArtPieces
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(3);
});

test("displays the title of every art piece", () => {
  render(
    <ArtPieces
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  for (const artPiece of artPieces) {
    expect(
      screen.getByRole("heading", { name: artPiece.name })
    ).toBeInTheDocument();
  }
});

test("displays a favorite button on every entry", () => {
  render(
    <ArtPieces
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  for (const item of within(screen.getByRole("list")).getAllByRole(
    "listitem"
  )) {
    expect(
      within(item).getByRole("button", { name: /^Favorite / })
    ).toBeInTheDocument();
  }
});

test("shows the favorite status of each art piece, found by its slug", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "rough-waves", isFavorite: true },
    { slug: "the-card-players", isFavorite: false },
  ];

  render(
    <ArtPieces
      artPieces={artPieces}
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("button", { name: "Favorite The Harvesters" })
  ).toHaveAttribute("aria-pressed", "false");
  expect(
    screen.getByRole("button", { name: "Favorite Rough Waves" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.getByRole("button", { name: "Favorite The Card Players" })
  ).toHaveAttribute("aria-pressed", "false");
});

test("toggles the art piece whose button is clicked, by its slug", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  render(
    <ArtPieces
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={onToggleFavorite}
    />,
    { wrapper: MemoryRouter }
  );

  await user.click(
    screen.getByRole("button", { name: "Favorite Rough Waves" })
  );

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(onToggleFavorite).toHaveBeenCalledWith("rough-waves");
});
