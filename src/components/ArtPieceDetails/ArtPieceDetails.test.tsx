import { render, screen } from "@testing-library/react";

import ArtPieceDetails from "./ArtPieceDetails";
import type { ArtPiece } from "../../types";

const artPiece: ArtPiece = {
  slug: "rough-waves",
  name: "Rough Waves",
  artist: "Ogata Kōrin",
  imageSource: "https://example.com/rough-waves.jpg",
  year: "ca. 1704",
  genre: "Japanese Screen Painting",
};

// The value (dd) that directly follows a term (dt) in the facts list
function getValueOf(term: string) {
  return screen.getByText(term, { selector: "dt" }).nextElementSibling;
}

test("displays the image of the art piece", () => {
  render(<ArtPieceDetails artPiece={artPiece} />);

  expect(
    screen.getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toHaveAttribute("src", artPiece.imageSource);
});

// The year is shown as the API gives it, prefix included
test.each([
  { term: "Artist", expected: "Ogata Kōrin" },
  { term: "Year", expected: "ca. 1704" },
  { term: "Genre", expected: "Japanese Screen Painting" },
])("displays the $term as $expected", ({ term, expected }) => {
  render(<ArtPieceDetails artPiece={artPiece} />);

  const value = getValueOf(term);
  expect(value?.tagName).toBe("DD");
  expect(value).toHaveTextContent(expected);
});

test("does not repeat the title, which the page shows as its heading", () => {
  render(<ArtPieceDetails artPiece={artPiece} />);

  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(screen.queryByText("Rough Waves")).not.toBeInTheDocument();
});
