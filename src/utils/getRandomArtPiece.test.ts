import { getRandomArtPiece } from "./getRandomArtPiece";
import type { ArtPiece } from "../types";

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

test("returns the first art piece when Math.random returns 0", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);

  expect(getRandomArtPiece(artPieces)).toBe(artPieces[0]);
});

test("returns the last art piece when Math.random returns 0.99", () => {
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  expect(getRandomArtPiece(artPieces)).toBe(artPieces[1]);
});

test("returns undefined for an empty collection", () => {
  expect(getRandomArtPiece([])).toBeUndefined();
});
