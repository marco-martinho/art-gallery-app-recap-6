// One art piece from https://example-apis.vercel.app/api/art.
// Only the properties the app uses are typed; later issues add more.
export type ArtPiece = {
  slug: string;
  name: string;
  artist: string;
  imageSource: string;
  // A four-digit year, sometimes with a prefix or as a range ("ca. 1665", "1503–1506").
  year: string;
  // Present on every art piece in the API, e.g. "Landscape Painting".
  genre: string;
  // The artwork's palette as hex values ("#37412E"), in the API's order.
  // Optional so fixtures that don't need it can leave it out.
  colors?: string[];
};

// One comment on an art piece. `id` tells comments apart, even two with the
// same text and time. `date` is an ISO 8601 string (toISOString()), so it can
// be stored as is and shown in the reader's own locale.
export type ArtPieceComment = {
  id: string;
  text: string;
  date: string;
};

// The app's own information on an art piece, linked to it by its slug.
// The fetched art pieces are never changed.
export type ArtPieceInfo = {
  slug: string;
  isFavorite: boolean;
  // Newest first. Missing until the first comment is written, so entries
  // created only by marking a favorite keep their shape.
  comments?: ArtPieceComment[];
};
