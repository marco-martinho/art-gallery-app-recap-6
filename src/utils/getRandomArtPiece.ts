import type { ArtPiece } from "../types";

// Picks one art piece at random (see the MDN Math.random examples).
// Returns undefined for an empty collection.
export function getRandomArtPiece(artPieces: ArtPiece[]): ArtPiece | undefined {
  return artPieces[Math.floor(Math.random() * artPieces.length)];
}
