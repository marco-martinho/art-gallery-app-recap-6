import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import ArtPiecePreview from "./ArtPiecePreview";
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
  render(<ArtPiecePreview artPiece={artPiece} />, { wrapper: MemoryRouter });

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", artPiece.imageSource);
});

test("displays the title of the art piece", () => {
  render(<ArtPiecePreview artPiece={artPiece} />, { wrapper: MemoryRouter });

  expect(
    screen.getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});

test("displays the artist's name", () => {
  render(<ArtPiecePreview artPiece={artPiece} />, { wrapper: MemoryRouter });

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});

test("links the whole card to the details page of the art piece", () => {
  render(<ArtPiecePreview artPiece={artPiece} />, { wrapper: MemoryRouter });

  const link = screen.getByRole("link");
  expect(link).toHaveAttribute(
    "href",
    "/art-pieces/wheat-field-with-cypresses"
  );
  expect(
    within(link).getByRole("img", {
      name: "Wheat Field with Cypresses by Vincent van Gogh",
    })
  ).toBeInTheDocument();
  expect(
    within(link).getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});
