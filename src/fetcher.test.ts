import { fetcher } from "./fetcher";
import type { ArtPiece } from "./types";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
    genre: "Landscape Painting",
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

test("returns the parsed art pieces when the response is ok", async () => {
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => artPieces,
  } as Response);

  await expect(fetcher("/api/art")).resolves.toEqual(artPieces);
  expect(fetchSpy).toHaveBeenCalledWith("/api/art");
});

test("throws an error when the response is not ok", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({}),
  } as Response);

  await expect(fetcher("/api/art")).rejects.toThrow(
    "Failed to load art pieces (500)"
  );
});
