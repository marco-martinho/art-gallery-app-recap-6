import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import SpotlightPage from "./SpotlightPage";
import type { ArtPiece, ArtPieceInfo } from "../../types";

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
  render(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
});

test("displays the image and artist of a randomly selected art piece", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  render(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(
    screen.getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toHaveAttribute("src", "https://example.com/rough-waves.jpg");
  expect(screen.getByText("Ogata Kōrin")).toBeInTheDocument();
});

test("keeps the same art piece after a re-render", () => {
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);

  const { rerender } = render(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );
  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();

  randomSpy.mockReturnValue(0.99);
  rerender(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(screen.getByText("Pieter Bruegel the Elder")).toBeInTheDocument();
  expect(screen.queryByText("Ogata Kōrin")).not.toBeInTheDocument();
});

test("displays a message instead of an image when the collection is empty", () => {
  render(
    <SpotlightPage
      artPieces={[]}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(screen.getByText("The collection is empty.")).toBeInTheDocument();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

test("shows the favorite status of the spotlight piece and toggles it by slug", async () => {
  const user = userEvent.setup();
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  const onToggleFavorite = vi.fn();
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "rough-waves", isFavorite: true },
  ];
  render(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={artPiecesInfo}
      onToggleFavorite={onToggleFavorite}
    />
  );

  const button = screen.getByRole("button", { name: "Favorite Rough Waves" });
  expect(button).toHaveAttribute("aria-pressed", "true");

  await user.click(button);
  expect(onToggleFavorite).toHaveBeenCalledWith("rough-waves");
});

test("keeps the same art piece when its favorite status changes", () => {
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
  const { rerender } = render(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[]}
      onToggleFavorite={vi.fn()}
    />
  );

  randomSpy.mockReturnValue(0.99);
  rerender(
    <SpotlightPage
      artPieces={artPieces}
      artPiecesInfo={[{ slug: "the-harvesters", isFavorite: true }]}
      onToggleFavorite={vi.fn()}
    />
  );

  expect(
    screen.getByRole("button", { name: "Favorite The Harvesters" })
  ).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByText("Ogata Kōrin")).not.toBeInTheDocument();
});
