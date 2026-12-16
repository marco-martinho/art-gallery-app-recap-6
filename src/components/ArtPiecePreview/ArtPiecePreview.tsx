import { Link, useLocation } from "react-router";

import FavoriteButton from "../FavoriteButton/FavoriteButton";
import type { ArtPiece } from "../../types";

type ArtPiecePreviewProps = {
  artPiece: ArtPiece;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function ArtPiecePreview({
  artPiece,
  isFavorite,
  onToggleFavorite,
}: ArtPiecePreviewProps) {
  const { slug, name, artist, imageSource } = artPiece;
  const location = useLocation();

  return (
    // The link and the heart sit side by side: a button inside a link is
    // invalid HTML, and its click would open the details page too
    <div
      className={`art-piece-card${isFavorite ? " art-piece-card--favorite" : ""}`}
    >
      {/* state.from tells the details page that the user came from this list */}
      <Link
        className="art-piece__link"
        to={`/art-pieces/${slug}`}
        state={{ from: location.pathname + location.search }}
      >
        <figure className="art-piece">
          <div className="art-piece__frame">
            <img
              src={imageSource}
              alt={`${name} by ${artist}`}
              loading="lazy"
            />
          </div>
          <figcaption className="art-piece__label">
            <h2 className="art-piece__title">{name}</h2>
            <p className="art-piece__artist">{artist}</p>
          </figcaption>
        </figure>
      </Link>
      <FavoriteButton
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        artPieceName={name}
      />
    </div>
  );
}
