import { render, screen } from "@testing-library/react";

import Spotlight from "./Spotlight";
import type { ArtPiece } from "../../types";

const artPiece: ArtPiece = {
  slug: "wheat-field-with-cypresses",
  name: "Wheat Field with Cypresses",
  artist: "Vincent van Gogh",
  imageSource:
    "https://example-apis.vercel.app/assets/art/wheat-field-with-cypresses.jpg",
  year: "1889",
  genre: "Landscape Painting",
};

test("displays the image of the art piece", () => {
  render(<Spotlight artPiece={artPiece} />);

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", artPiece.imageSource);
});

test("displays the artist's name", () => {
  render(<Spotlight artPiece={artPiece} />);

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});

test("displays the title of the art piece", () => {
  render(<Spotlight artPiece={artPiece} />);

  expect(screen.getByText("Wheat Field with Cypresses")).toBeInTheDocument();
});
