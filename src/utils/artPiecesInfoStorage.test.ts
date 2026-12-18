import {
  ART_PIECES_INFO_STORAGE_KEY,
  loadArtPiecesInfo,
  saveArtPiecesInfo,
} from "./artPiecesInfoStorage";
import type { ArtPieceInfo } from "../types";

const artPiecesInfo: ArtPieceInfo[] = [
  {
    slug: "the-harvesters",
    isFavorite: true,
    comments: [
      {
        id: "c1",
        text: "Golden fields",
        date: "2026-12-17T14:05:00.000Z",
      },
    ],
  },
  { slug: "rough-waves", isFavorite: false },
];

function store(value: string) {
  localStorage.setItem(ART_PIECES_INFO_STORAGE_KEY, value);
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("uses a key namespaced to the art gallery", () => {
  expect(ART_PIECES_INFO_STORAGE_KEY).toBe("art-gallery:art-pieces-info");
});

test("loads an empty list when nothing is stored", () => {
  expect(loadArtPiecesInfo()).toEqual([]);
});

test("loads a stored list as stored, with its comments", () => {
  store(JSON.stringify(artPiecesInfo));

  expect(loadArtPiecesInfo()).toEqual(artPiecesInfo);
});

test("loads an entry without comments as stored", () => {
  store(JSON.stringify([{ slug: "rough-waves", isFavorite: true }]));

  expect(loadArtPiecesInfo()).toEqual([
    { slug: "rough-waves", isFavorite: true },
  ]);
});

test("loads an empty list for malformed JSON", () => {
  store("{not json");

  expect(loadArtPiecesInfo()).toEqual([]);
});

test.each([
  { stored: "{}", description: "an object" },
  { stored: '"the-harvesters"', description: "a string" },
  { stored: "42", description: "a number" },
  { stored: "null", description: "null" },
])("loads an empty list when $description is stored", ({ stored }) => {
  store(stored);

  expect(loadArtPiecesInfo()).toEqual([]);
});

test.each([
  { entry: 1, description: "a number" },
  { entry: null, description: "null" },
  { entry: { isFavorite: true }, description: "no slug" },
  {
    entry: { slug: 7, isFavorite: true },
    description: "a slug that is no string",
  },
  { entry: { slug: "rough-waves" }, description: "no isFavorite" },
  {
    entry: { slug: "rough-waves", isFavorite: "yes" },
    description: "an isFavorite that is no boolean",
  },
  {
    entry: { slug: "rough-waves", isFavorite: true, comments: "Nice" },
    description: "comments that are no array",
  },
  {
    entry: { slug: "rough-waves", isFavorite: true, comments: [null] },
    description: "a comment that is null",
  },
  {
    entry: {
      slug: "rough-waves",
      isFavorite: true,
      comments: [{ text: "Nice", date: "2026-12-17T14:05:00.000Z" }],
    },
    description: "a comment without an id",
  },
  {
    entry: {
      slug: "rough-waves",
      isFavorite: true,
      comments: [{ id: "c1", date: "2026-12-17T14:05:00.000Z" }],
    },
    description: "a comment without a text",
  },
  {
    entry: {
      slug: "rough-waves",
      isFavorite: true,
      comments: [{ id: "c1", text: "Nice", date: 1765980300000 }],
    },
    description: "a comment with a date that is no string",
  },
])("loads an empty list when an entry is $description", ({ entry }) => {
  // The valid entry is dropped too: invalid data is discarded as a whole
  store(JSON.stringify([...artPiecesInfo, entry]));

  expect(loadArtPiecesInfo()).toEqual([]);
});

test("saves the list as JSON under the key", () => {
  saveArtPiecesInfo(artPiecesInfo);

  expect(localStorage.getItem(ART_PIECES_INFO_STORAGE_KEY)).toBe(
    JSON.stringify(artPiecesInfo)
  );
});

test("loads an empty list when the storage cannot be read", () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("The storage is blocked", "SecurityError");
  });

  expect(loadArtPiecesInfo()).toEqual([]);
});

test("does not throw when the storage cannot be written", () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new DOMException("The storage is full", "QuotaExceededError");
  });

  expect(() => saveArtPiecesInfo(artPiecesInfo)).not.toThrow();
});

test("loads a saved list back unchanged", () => {
  saveArtPiecesInfo(artPiecesInfo);

  expect(loadArtPiecesInfo()).toEqual(artPiecesInfo);
});
