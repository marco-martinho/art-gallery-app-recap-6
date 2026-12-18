import type { ArtPieceComment, ArtPieceInfo } from "../types";

// Namespaced, so it does not collide with other apps on the same origin
export const ART_PIECES_INFO_STORAGE_KEY = "art-gallery:art-pieces-info";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isArtPieceComment(value: unknown): value is ArtPieceComment {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.date === "string"
  );
}

// `comments` is optional, but when present it must hold valid comments
function isArtPieceInfo(value: unknown): value is ArtPieceInfo {
  return (
    isObject(value) &&
    typeof value.slug === "string" &&
    typeof value.isFavorite === "boolean" &&
    (value.comments === undefined ||
      (Array.isArray(value.comments) &&
        value.comments.every(isArtPieceComment)))
  );
}

// Only the app's own information is stored; the art pieces are always fetched.
// Stored data that is not valid is discarded as a whole: the app then starts
// as if nothing had been saved. So does a storage that cannot be read.
export function loadArtPiecesInfo(): ArtPieceInfo[] {
  try {
    const stored = localStorage.getItem(ART_PIECES_INFO_STORAGE_KEY);
    if (stored === null) {
      return [];
    }
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every(isArtPieceInfo) ? parsed : [];
  } catch {
    return [];
  }
}

// A blocked or full storage must not stop the gallery: the information then
// lasts for the session only
export function saveArtPiecesInfo(artPiecesInfo: ArtPieceInfo[]): void {
  try {
    localStorage.setItem(
      ART_PIECES_INFO_STORAGE_KEY,
      JSON.stringify(artPiecesInfo)
    );
  } catch {
    // Nothing to do: the state in memory is unchanged
  }
}
