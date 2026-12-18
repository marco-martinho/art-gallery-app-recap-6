import {
  addComment,
  deleteComment,
  getComments,
  isFavorite,
  toggleFavorite,
} from "./artPiecesInfo";
import type { ArtPieceComment, ArtPieceInfo } from "../types";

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

const firstComment: ArtPieceComment = {
  id: "c1",
  text: "I love this piece!",
  date: "2026-12-17T14:05:09.123Z",
};

const secondComment: ArtPieceComment = {
  id: "c2",
  text: "The light on the wheat",
  date: "2026-12-17T14:12:40.456Z",
};

test("an art piece without an entry has no comments", () => {
  expect(getComments([], "the-harvesters")).toEqual([]);
});

test("an entry without comments has no comments", () => {
  expect(
    getComments(
      [{ slug: "the-harvesters", isFavorite: true }],
      "the-harvesters"
    )
  ).toEqual([]);
});

test("reads only the comments of the art piece with the slug", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: false, comments: [firstComment] },
    { slug: "rough-waves", isFavorite: false, comments: [secondComment] },
  ];

  expect(getComments(artPiecesInfo, "rough-waves")).toEqual([secondComment]);
});

test("commenting on an art piece without an entry adds one that is no favorite", () => {
  expect(addComment([], "the-harvesters", firstComment)).toEqual([
    { slug: "the-harvesters", isFavorite: false, comments: [firstComment] },
  ]);
});

test("puts a new comment first and keeps the favorite status", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true, comments: [firstComment] },
  ];

  expect(addComment(artPiecesInfo, "the-harvesters", secondComment)).toEqual([
    {
      slug: "the-harvesters",
      isFavorite: true,
      comments: [secondComment, firstComment],
    },
  ]);
});

test("gives an entry without comments its first comment", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true },
  ];

  expect(addComment(artPiecesInfo, "the-harvesters", firstComment)).toEqual([
    { slug: "the-harvesters", isFavorite: true, comments: [firstComment] },
  ]);
});

test("adds a comment only to the art piece with the slug", () => {
  const other: ArtPieceInfo = {
    slug: "rough-waves",
    isFavorite: true,
    comments: [secondComment],
  };
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: false },
    other,
  ];

  const result = addComment(artPiecesInfo, "the-harvesters", firstComment);

  expect(result[1]).toBe(other);
  expect(getComments(result, "rough-waves")).toEqual([secondComment]);
  expect(getComments(result, "the-harvesters")).toEqual([firstComment]);
});

test("does not change the given list, its entries or their comments", () => {
  const comments = [firstComment];
  const entry: ArtPieceInfo = {
    slug: "the-harvesters",
    isFavorite: false,
    comments,
  };
  const artPiecesInfo = [entry];

  const result = addComment(artPiecesInfo, "the-harvesters", secondComment);

  expect(result).not.toBe(artPiecesInfo);
  expect(artPiecesInfo).toEqual([entry]);
  expect(entry.comments).toBe(comments);
  expect(comments).toEqual([firstComment]);
});

test("toggling a favorite keeps the comments of the art piece", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: false, comments: [firstComment] },
  ];

  const result = toggleFavorite(artPiecesInfo, "the-harvesters");

  expect(getComments(result, "the-harvesters")).toEqual([firstComment]);
});

test("deletes only the comment with the id, also when another has the same text and time", () => {
  const twin: ArtPieceComment = { ...firstComment, id: "c1-twin" };
  const artPiecesInfo: ArtPieceInfo[] = [
    {
      slug: "the-harvesters",
      isFavorite: true,
      comments: [secondComment, twin, firstComment],
    },
  ];

  expect(deleteComment(artPiecesInfo, "the-harvesters", "c1-twin")).toEqual([
    {
      slug: "the-harvesters",
      isFavorite: true,
      comments: [secondComment, firstComment],
    },
  ]);
});

test("deletes a comment only from the art piece with the slug", () => {
  const other: ArtPieceInfo = {
    slug: "rough-waves",
    isFavorite: false,
    comments: [firstComment],
  };
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: false, comments: [firstComment] },
    other,
  ];

  const result = deleteComment(artPiecesInfo, "the-harvesters", "c1");

  expect(getComments(result, "the-harvesters")).toEqual([]);
  expect(result[1]).toBe(other);
  expect(getComments(result, "rough-waves")).toEqual([firstComment]);
});

test("deleting the last comment leaves an empty list and keeps the entry", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true, comments: [firstComment] },
  ];

  expect(deleteComment(artPiecesInfo, "the-harvesters", "c1")).toEqual([
    { slug: "the-harvesters", isFavorite: true, comments: [] },
  ]);
});

test("deleting an unknown comment or art piece changes nothing", () => {
  const artPiecesInfo: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: false, comments: [firstComment] },
    { slug: "rough-waves", isFavorite: true },
  ];

  expect(deleteComment(artPiecesInfo, "the-harvesters", "nope")).toEqual(
    artPiecesInfo
  );
  expect(deleteComment(artPiecesInfo, "unknown", "c1")).toEqual(artPiecesInfo);
  expect(deleteComment(artPiecesInfo, "rough-waves", "c1")).toEqual(
    artPiecesInfo
  );
});

test("deleting does not change the given list, its entries or their comments", () => {
  const comments = [secondComment, firstComment];
  const entry: ArtPieceInfo = {
    slug: "the-harvesters",
    isFavorite: false,
    comments,
  };
  const artPiecesInfo = [entry];

  const result = deleteComment(artPiecesInfo, "the-harvesters", "c1");

  expect(result).not.toBe(artPiecesInfo);
  expect(artPiecesInfo).toEqual([entry]);
  expect(entry.comments).toBe(comments);
  expect(comments).toEqual([secondComment, firstComment]);
});
