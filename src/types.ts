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
};

// The app's own information on an art piece, linked to it by its slug.
// The fetched art pieces are never changed.
export type ArtPieceInfo = {
  slug: string;
  isFavorite: boolean;
};
