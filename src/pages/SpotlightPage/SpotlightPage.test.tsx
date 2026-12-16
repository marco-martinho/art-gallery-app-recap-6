import { render, screen } from "@testing-library/react";

import SpotlightPage from "./SpotlightPage";
import type { ArtPiece } from "../../types";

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

afterEach(() => {
  vi.restoreAllMocks();
});

test("displays the Spotlight heading", () => {
  render(<SpotlightPage artPieces={artPieces} />);

  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
});

test("displays the image and artist of a randomly selected art piece", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  render(<SpotlightPage artPieces={artPieces} />);

  expect(
    screen.getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toHaveAttribute("src", "https://example.com/rough-waves.jpg");
  expect(screen.getByText("Ogata Kōrin")).toBeInTheDocument();
});

test("keeps the same art piece after a re-render", () => {
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);

  const { rerender } = render(<SpotlightPage artPieces={artPieces} />);
  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();

  randomSpy.mockReturnValue(0.99);
  rerender(<SpotlightPage artPieces={artPieces} />);

  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();
  expect(screen.queryByText("Ogata Kōrin")).not.toBeInTheDocument();
});

test("displays a message instead of an image when the collection is empty", () => {
  render(<SpotlightPage artPieces={[]} />);

  expect(screen.getByText("The collection is empty.")).toBeInTheDocument();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
