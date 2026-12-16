import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";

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
  render(
    <ArtPiecePreview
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

test("displays the title of the art piece", () => {
  render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});

test("displays the artist's name", () => {
  render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(screen.getByText("Vincent van Gogh")).toBeInTheDocument();
});

test("links the whole card to the details page of the art piece", () => {
  render(
    <ArtPiecePreview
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
  expect(
    within(link).getByRole("img", {
      name: "Wheat Field with Cypresses by Vincent van Gogh",
    })
  ).toBeInTheDocument();
  expect(
    within(link).getByRole("heading", { name: "Wheat Field with Cypresses" })
  ).toBeInTheDocument();
});

test("displays a favorite button for the art piece", () => {
  render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={true}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(
    screen.getByRole("button", {
      name: "Favorite Wheat Field with Cypresses",
      pressed: true,
    })
  ).toBeInTheDocument();
});

test("keeps the favorite button outside the link to the details page", () => {
  render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  // A button inside a link is invalid HTML, and its click would also navigate
  expect(screen.getByRole("link")).not.toContainElement(
    screen.getByRole("button")
  );
});

test("toggles the favorite without opening the details page", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  render(
    <MemoryRouter initialEntries={["/art-pieces"]}>
      <Routes>
        <Route
          path="/art-pieces"
          element={
            <ArtPiecePreview
              artPiece={artPiece}
              isFavorite={false}
              onToggleFavorite={onToggleFavorite}
            />
          }
        />
        <Route path="/art-pieces/:slug" element={<p>Details page</p>} />
      </Routes>
    </MemoryRouter>
  );

  await user.click(
    screen.getByRole("button", { name: "Favorite Wheat Field with Cypresses" })
  );

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Details page")).not.toBeInTheDocument();
});

test("marks the card of a favorite, for its highlight", () => {
  const { container } = render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={true}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(container.firstElementChild).toHaveClass("art-piece-card--favorite");
});

test("does not mark the card of a non-favorite", () => {
  const { container } = render(
    <ArtPiecePreview
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />,
    { wrapper: MemoryRouter }
  );

  expect(container.firstElementChild).toHaveClass("art-piece-card");
  expect(container.firstElementChild).not.toHaveClass(
    "art-piece-card--favorite"
  );
});
