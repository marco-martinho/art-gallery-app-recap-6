import type { ArtPieceComment, ArtPieceInfo } from "../types";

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

// An art piece without an entry, or without comments, has none
export function getComments(
  artPiecesInfo: ArtPieceInfo[],
  slug: string
): ArtPieceComment[] {
  return artPiecesInfo.find((info) => info.slug === slug)?.comments ?? [];
}

// Returns a new list: React state must not be changed in place.
// The new comment goes first, so the list is kept newest first and is shown
// as stored, without sorting by date.
export function addComment(
  artPiecesInfo: ArtPieceInfo[],
  slug: string,
  comment: ArtPieceComment
): ArtPieceInfo[] {
  const hasEntry = artPiecesInfo.some((info) => info.slug === slug);

  if (!hasEntry) {
    // Commenting is not marking: the new entry is no favorite
    return [...artPiecesInfo, { slug, isFavorite: false, comments: [comment] }];
  }

  return artPiecesInfo.map((info) =>
    info.slug === slug
      ? { ...info, comments: [comment, ...(info.comments ?? [])] }
      : info
  );
}

// Returns a new list: React state must not be changed in place.
// The comment is found by its id, never by its position, so of two comments
// with the same text only the one asked for goes. The last delete leaves an
// empty list; the entry and its favorite status stay.
export function deleteComment(
  artPiecesInfo: ArtPieceInfo[],
  slug: string,
  commentId: string
): ArtPieceInfo[] {
  return artPiecesInfo.map((info) =>
    info.slug === slug && info.comments
      ? {
          ...info,
          comments: info.comments.filter((comment) => comment.id !== commentId),
        }
      : info
  );
}
