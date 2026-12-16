import type { ReactNode } from "react";

import type { ArtPiece } from "../../types";

type ArtPieceDetailsProps = {
  artPiece: ArtPiece;
  // The page's heading, shown under the artwork, above the facts
  heading?: ReactNode;
};

// The page owns the title (its only level 1 heading) and passes it in as
// `heading`, so the card never adds a title of its own
export default function ArtPieceDetails({
  artPiece,
  heading,
}: ArtPieceDetailsProps) {
  const { name, artist, imageSource, year, genre } = artPiece;

  return (
    <article className="art-piece-details">
      <div className="art-piece-details__frame">
        <img src={imageSource} alt={`${name} by ${artist}`} />
      </div>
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
