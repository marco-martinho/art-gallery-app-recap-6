// One art piece from https://example-apis.vercel.app/api/art.
// Only the properties the app uses are typed; later issues add more.
export type ArtPiece = {
  slug: string;
  name: string;
  artist: string;
  imageSource: string;
};
