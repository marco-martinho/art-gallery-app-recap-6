import { getArtPiecesOfPeriod, PERIODS } from "./periods";
import type { ArtPiece } from "../types";

function createArtPiece(year: string): ArtPiece {
  return {
    slug: `art-piece-${year}`,
    name: `Art piece from ${year}`,
    artist: "An artist",
    imageSource: `https://example.com/${year}.jpg`,
    year,
    genre: "Painting",
  };
}

function getPeriodTitlesOf(year: string): string[] {
  const artPiece = createArtPiece(year);
  return PERIODS.filter((period) =>
    getArtPiecesOfPeriod([artPiece], period).includes(artPiece)
  ).map((period) => period.title);
}

test("defines the four art periods in chronological order", () => {
  expect(
    PERIODS.map(({ slug, title, centuries }) => ({ slug, title, centuries }))
  ).toEqual([
    { slug: "historical-art", title: "Historical Art", centuries: "X–XVII" },
    {
      slug: "early-modern-art",
      title: "Early Modern Art",
      centuries: "XVIII",
    },
    { slug: "modern-art", title: "Modern Art", centuries: "XIX" },
    {
      slug: "contemporary-art",
      title: "Contemporary Art",
      centuries: "XX–XXI",
    },
  ]);
});

test.each([
  ["1700", "Historical Art"],
  ["1701", "Early Modern Art"],
  ["1800", "Early Modern Art"],
  ["1801", "Modern Art"],
  ["1900", "Modern Art"],
  ["1901", "Contemporary Art"],
  ["2000", "Contemporary Art"],
  ["2001", "Contemporary Art"],
])("assigns the year %s only to %s", (year, periodTitle) => {
  expect(getPeriodTitlesOf(year)).toEqual([periodTitle]);
});

test("ignores a prefix in front of the year", () => {
  expect(getPeriodTitlesOf("ca. 1665")).toEqual(["Historical Art"]);
});

test("counts a year range by its start year", () => {
  expect(getPeriodTitlesOf("1799–1801")).toEqual(["Early Modern Art"]);
});

test("keeps only the art pieces of the given period, in their order", () => {
  const artPieces = ["1565", "1889", "1704", "1872", "1950"].map(
    createArtPiece
  );
  const modernArt = PERIODS.find(({ slug }) => slug === "modern-art");

  expect(modernArt).toBeDefined();
  expect(
    getArtPiecesOfPeriod(artPieces, modernArt!).map(({ year }) => year)
  ).toEqual(["1889", "1872"]);
});
