import type { ArtPieceInfo } from "../types";

// An art piece without an entry has never been marked, so it is no favorite
export function isFavorite(
  artPiecesInfo: ArtPieceInfo[],
  slug: string
): boolean {
  return artPiecesInfo.some((info) => info.slug === slug && info.isFavorite);
}

// Returns a new list: React state must not be changed in place
export function toggleFavorite(
  artPiecesInfo: ArtPieceInfo[],
  slug: string
): ArtPieceInfo[] {
  const hasEntry = artPiecesInfo.some((info) => info.slug === slug);

  if (!hasEntry) {
    return [...artPiecesInfo, { slug, isFavorite: true }];
  }

  return artPiecesInfo.map((info) =>
    info.slug === slug ? { ...info, isFavorite: !info.isFavorite } : info
  );
}
