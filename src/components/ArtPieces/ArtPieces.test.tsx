import { render, screen, within } from "@testing-library/react";

import ArtPieces from "./ArtPieces";
import type { ArtPiece } from "../../types";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
  },
  {
    slug: "rough-waves",
    name: "Rough Waves",
    artist: "Ogata Kōrin",
    imageSource: "https://example.com/rough-waves.jpg",
    year: "ca. 1704",
  },
  {
    slug: "the-card-players",
    name: "The Card Players",
    artist: "Paul Cézanne",
    imageSource: "https://example.com/the-card-players.jpg",
    year: "1892",
  },
];

test("displays all art pieces in a list", () => {
  render(<ArtPieces artPieces={artPieces} />);

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(3);
});

test("displays the title of every art piece", () => {
  render(<ArtPieces artPieces={artPieces} />);

  for (const artPiece of artPieces) {
    expect(
      screen.getByRole("heading", { name: artPiece.name })
    ).toBeInTheDocument();
  }
});
