import type { ReactNode } from "react";

import ColorPalette from "../ColorPalette/ColorPalette";
import FavoriteButton from "../FavoriteButton/FavoriteButton";
import type { ArtPiece } from "../../types";

type ArtPieceDetailsProps = {
  artPiece: ArtPiece;
  // The page's heading, shown under the artwork, above the facts
  heading?: ReactNode;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

// The page owns the title (its only level 1 heading) and passes it in as
// `heading`, so the card never adds a title of its own
export default function ArtPieceDetails({
  artPiece,
  heading,
  isFavorite,
  onToggleFavorite,
}: ArtPieceDetailsProps) {
  const { name, artist, imageSource, year, genre, colors = [] } = artPiece;

  return (
    <article
      className={`art-piece-details${isFavorite ? " art-piece-details--favorite" : ""}`}
    >
      <div className="art-piece-details__frame">
        <img src={imageSource} alt={`${name} by ${artist}`} />
      </div>
      {/* Directly under the artwork, as in the wireframe */}
      <ColorPalette colors={colors} />
      {/* In the card's top-right corner, beside the artwork, as on the other cards */}
      <FavoriteButton
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        artPieceName={name}
      />
      <div className="art-piece-details__label">
        {heading}
        <dl className="art-piece-details__facts">
          <dt>Artist</dt>
          <dd>{artist}</dd>
          <dt>Year</dt>
          <dd>{year}</dd>
          <dt>Genre</dt>
          <dd>{genre}</dd>
        </dl>
      </div>
    </article>
  );
}
