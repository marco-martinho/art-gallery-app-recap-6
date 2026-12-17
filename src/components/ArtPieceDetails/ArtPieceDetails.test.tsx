import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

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
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />
  );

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
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />
  );

  const value = getValueOf(term);
  expect(value?.tagName).toBe("DD");
  expect(value).toHaveTextContent(expected);
});

test("does not repeat the title, which the page shows as its heading", () => {
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  expect(screen.queryByText("Rough Waves")).not.toBeInTheDocument();
});

test.each([
  { isFavorite: false, pressed: "false" },
  { isFavorite: true, pressed: "true" },
])(
  "displays a favorite button that is pressed only for a favorite (isFavorite: $isFavorite)",
  ({ isFavorite, pressed }) => {
    render(
      <ArtPieceDetails
        artPiece={artPiece}
        isFavorite={isFavorite}
        onToggleFavorite={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "Favorite Rough Waves" })
    ).toHaveAttribute("aria-pressed", pressed);
  }
);

test("calls onToggleFavorite when the favorite button is clicked", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={onToggleFavorite}
    />
  );

  await user.click(screen.getByRole("button"));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test("marks the card of a favorite, for its highlight", () => {
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={true}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(screen.getByRole("article")).toHaveClass(
    "art-piece-details--favorite"
  );
});

test("displays the color palette of the art piece", () => {
  render(
    <ArtPieceDetails
      artPiece={{ ...artPiece, colors: ["#1B2A3C", "#C9B79C"] }}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />
  );

  const palette = screen.getByRole("list", { name: "Color palette" });
  expect(
    within(palette)
      .getAllByRole("listitem")
      .map((item) => item.textContent)
  ).toEqual(["#1B2A3C", "#C9B79C"]);
});

test("displays no color palette for an art piece without colors", () => {
  render(
    <ArtPieceDetails
      artPiece={artPiece}
      isFavorite={false}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(
    screen.queryByRole("list", { name: "Color palette" })
  ).not.toBeInTheDocument();
});
