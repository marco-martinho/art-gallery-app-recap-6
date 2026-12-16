import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import EpochPage from "./EpochPage";
import type { ArtPiece } from "../../types";

// No art piece from the Contemporary Art period (XX–XXI).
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
    slug: "wheat-field-with-cypresses",
    name: "Wheat Field with Cypresses",
    artist: "Vincent van Gogh",
    imageSource: "https://example.com/wheat-field-with-cypresses.jpg",
    year: "1889",
    genre: "Landscape Painting",
  },
  {
    slug: "girl-with-a-pearl-earring",
    name: "Girl with a Pearl Earring",
    artist: "Johannes Vermeer",
    imageSource: "https://example.com/girl-with-a-pearl-earring.jpg",
    year: "ca. 1665",
    genre: "Painting",
  },
  {
    slug: "the-blue-boy",
    name: "The Blue Boy",
    artist: "Thomas Gainsborough",
    imageSource: "https://example.com/the-blue-boy.jpg",
    year: "1770",
    genre: "Painting",
  },
  {
    slug: "impression-sunrise",
    name: "Impression, Sunrise",
    artist: "Claude Monet",
    imageSource: "https://example.com/impression-sunrise.jpg",
    year: "1872",
    genre: "Painting",
  },
];

function renderEpochPage(pieces: ArtPiece[] = artPieces) {
  return render(
    <MemoryRouter>
      <EpochPage artPieces={pieces} />
    </MemoryRouter>
  );
}

function getImageNames() {
  return screen.getAllByRole("img").map((image) => image.getAttribute("alt"));
}

afterEach(() => {
  vi.restoreAllMocks();
});

test("displays the Epoch heading", () => {
  renderEpochPage();

  expect(
    screen.getByRole("heading", { level: 1, name: "Epoch" })
  ).toBeInTheDocument();
});

test("displays the four periods, each linking to its period page", () => {
  renderEpochPage();

  const periods = [
    ["Historical Art (X–XVII)", "/art-periods/historical-art"],
    ["Early Modern Art (XVIII)", "/art-periods/early-modern-art"],
    ["Modern Art (XIX)", "/art-periods/modern-art"],
    ["Contemporary Art (XX–XXI)", "/art-periods/contemporary-art"],
  ];

  expect(
    screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
  ).toEqual(periods.map(([title]) => title));

  for (const [title, href] of periods) {
    expect(
      screen.getByRole("heading", { level: 2, name: title }).closest("a")
    ).toHaveAttribute("href", href);
  }
});

test("displays the first art piece of each period when Math.random returns 0", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);

  renderEpochPage();

  expect(getImageNames()).toEqual([
    "The Harvesters by Pieter Bruegel the Elder",
    "The Blue Boy by Thomas Gainsborough",
    "Wheat Field with Cypresses by Vincent van Gogh",
  ]);
});

test("displays the last art piece of each period when Math.random returns 0.99", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderEpochPage();

  expect(getImageNames()).toEqual([
    "Girl with a Pearl Earring by Johannes Vermeer",
    "The Blue Boy by Thomas Gainsborough",
    "Impression, Sunrise by Claude Monet",
  ]);
});

test("displays the image of the representative art piece", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);

  renderEpochPage();

  expect(
    screen.getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toHaveAttribute("src", "https://example.com/the-harvesters.jpg");
});

test("keeps the same representatives after a re-render", () => {
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
  const { rerender } = renderEpochPage();

  randomSpy.mockReturnValue(0.99);
  rerender(
    <MemoryRouter>
      <EpochPage artPieces={artPieces} />
    </MemoryRouter>
  );

  expect(getImageNames()).toEqual([
    "The Harvesters by Pieter Bruegel the Elder",
    "The Blue Boy by Thomas Gainsborough",
    "Wheat Field with Cypresses by Vincent van Gogh",
  ]);
});

test("still displays a period without art pieces, with a message", () => {
  renderEpochPage();

  const contemporaryArt = screen.getByRole("heading", {
    level: 2,
    name: "Contemporary Art (XX–XXI)",
  });
  const card = contemporaryArt.closest("article");

  expect(card).toHaveTextContent("No artworks from this period yet.");
  expect(card?.querySelector("img")).toBeNull();
  expect(screen.getAllByText("No artworks from this period yet.")).toHaveLength(
    1
  );
});
