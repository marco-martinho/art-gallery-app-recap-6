import { render, screen } from "@testing-library/react";

import ArtPiecePreview from "./ArtPiecePreview";
import type { ArtPiece } from "../../types";

const artPiece: ArtPiece = {
  slug: "wheat-field-with-cypresses",
  name: "Wheat Field with Cypresses",
  artist: "Vincent van Gogh",
  imageSource:
    "https://example-apis.vercel.app/assets/art/wheat-field-with-cypresses.jpg",
  year: "1889",
};

test("displays the image of the art piece", () => {
  render(<ArtPiecePreview artPiece={artPiece} />);

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", artPiece.imageSource);
});

test("displays the title of the art piece", () => {
  render(<ArtPiecePreview artPiece={artPiece} />);

  expect(
    screen.getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});

test("displays the artist's name", () => {
  render(<ArtPiecePreview artPiece={artPiece} />);

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});
