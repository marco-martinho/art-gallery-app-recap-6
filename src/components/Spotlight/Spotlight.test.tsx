import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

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
  render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const image = screen.getByRole("img", {
    name: "Wheat Field with Cypresses by Vincent van Gogh",
  });
  expect(image).toHaveAttribute("src", artPiece.imageSource);
});

test("displays the artist's name", () => {
  render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});

test("displays the title of the art piece", () => {
  render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(screen.getByText("Wheat Field with Cypresses")).toBeInTheDocument();
});

test.each([
  { isFavorite: false, pressed: "false" },
  { isFavorite: true, pressed: "true" },
])(
  "displays a favorite button that is pressed only for a favorite (isFavorite: $isFavorite)",
  ({ isFavorite, pressed }) => {
    render(
      <Spotlight
        artPiece={artPiece}
        isFavorite={isFavorite}
        onToggleFavorite={vi.fn()}
      />,
      { wrapper: MemoryRouter }
    );

    expect(
      screen.getByRole("button", {
        name: "Favorite Wheat Field with Cypresses",
      })
    ).toHaveAttribute("aria-pressed", pressed);
  }
);

test("calls onToggleFavorite when the favorite button is clicked", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={onToggleFavorite}
    />,
    { wrapper: MemoryRouter }
  );

  await user.click(screen.getByRole("button"));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test("marks the card of a favorite, for its highlight", () => {
  const { container } = render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={true}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(container.firstElementChild).toHaveClass("spotlight-card--favorite");
});

test("links the card to the details page of the art piece", () => {
  render(
    <Spotlight
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  const link = screen.getByRole("link");
  expect(link).toHaveAttribute(
    "href",
    "/art-pieces/wheat-field-with-cypresses"
  );
  expect(link).toContainElement(
    screen.getByRole("img", {
      name: "Wheat Field with Cypresses by Vincent van Gogh",
    })
  );
  // A button inside a link is invalid HTML
  expect(link).not.toContainElement(screen.getByRole("button"));
});
