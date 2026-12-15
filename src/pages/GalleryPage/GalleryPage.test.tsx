import { render, screen, within } from "@testing-library/react";

import GalleryPage from "./GalleryPage";
import type { ArtPiece } from "../../types";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
  },
  {
    slug: "rough-waves",
    name: "Rough Waves",
    artist: "Ogata Kōrin",
    imageSource: "https://example.com/rough-waves.jpg",
  },
];

test("displays the Gallery heading", () => {
  render(<GalleryPage artPieces={artPieces} />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Gallery" })
  ).toBeInTheDocument();
});

test("displays every art piece in a list", () => {
  render(<GalleryPage artPieces={artPieces} />);

  const list = screen.getByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  expect(within(list).getByText("The Harvesters")).toBeInTheDocument();
  expect(within(list).getByText("Rough Waves")).toBeInTheDocument();
});
