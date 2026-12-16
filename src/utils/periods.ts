import type { ArtPiece } from "../types";

export type Period = {
  slug: string;
  title: string;
  // The centuries as a label, e.g. "X–XVII"
  centuries: string;
  centuryNumbers: number[];
};

export const PERIODS: Period[] = [
  {
    slug: "historical-art",
    title: "Historical Art",
    centuries: "X–XVII",
    centuryNumbers: [10, 11, 12, 13, 14, 15, 16, 17],
  },
  {
    slug: "early-modern-art",
    title: "Early Modern Art",
    centuries: "XVIII",
    centuryNumbers: [18],
  },
  {
    slug: "modern-art",
    title: "Modern Art",
    centuries: "XIX",
    centuryNumbers: [19],
  },
  {
    slug: "contemporary-art",
    title: "Contemporary Art",
    centuries: "XX–XXI",
    centuryNumbers: [20, 21],
  },
];

// The century comes from the first four-digit number in the year:
// "ca. 1665" counts as 1665 and "1503–1506" as 1503.
// Math.ceil puts a year ending in 00 into the century before (1700 is the 17th).
export function getArtPiecesOfPeriod(
  artPieces: ArtPiece[],
  period: Period
): ArtPiece[] {
  return artPieces.filter((artPiece) => {
    const year = Number(artPiece.year.match(/\d{4}/)?.[0]);
    return period.centuryNumbers.includes(Math.ceil(year / 100));
  });
}
