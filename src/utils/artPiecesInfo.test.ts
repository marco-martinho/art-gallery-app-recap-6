import { isFavorite, toggleFavorite } from "./artPiecesInfo";
import type { ArtPieceInfo } from "../types";

test("an art piece without an entry is not a favorite", () => {
  expect(isFavorite([], "the-harvesters")).toBe(false);
});

test("reads the favorite status of the art piece with the slug", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true },
    { slug: "rough-waves", isFavorite: false },
  ];

  expect(isFavorite(artPiecesInfo, "the-harvesters")).toBe(true);
  expect(isFavorite(artPiecesInfo, "rough-waves")).toBe(false);
});

test("toggling an art piece without an entry makes it a favorite", () => {
  expect(toggleFavorite([], "the-harvesters")).toEqual([
    { slug: "the-harvesters", isFavorite: true },
  ]);
});

test("toggling a favorite twice makes it a non-favorite again", () => {
  const once = toggleFavorite([], "the-harvesters");
  const twice = toggleFavorite(once, "the-harvesters");

  expect(isFavorite(twice, "the-harvesters")).toBe(false);
  expect(
    isFavorite(toggleFavorite(twice, "the-harvesters"), "the-harvesters")
  ).toBe(true);
});

test("changes only the art piece with the slug", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true },
    { slug: "rough-waves", isFavorite: false },
  ];

  const result = toggleFavorite(artPiecesInfo, "rough-waves");

  expect(result).toEqual([
    { slug: "the-harvesters", isFavorite: true },
    { slug: "rough-waves", isFavorite: true },
  ]);
});

test("does not change the given list or its entries", () => {
  const entry: ArtPieceInfo = { slug: "the-harvesters", isFavorite: true };
  const artPiecesInfo = [entry];

  const result = toggleFavorite(artPiecesInfo, "the-harvesters");

  expect(result).not.toBe(artPiecesInfo);
  expect(artPiecesInfo).toEqual([{ slug: "the-harvesters", isFavorite: true }]);
  expect(entry.isFavorite).toBe(true);
});
