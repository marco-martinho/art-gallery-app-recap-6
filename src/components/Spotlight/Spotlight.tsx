import { Link } from "react-router";

import FavoriteButton from "../FavoriteButton/FavoriteButton";
import type { ArtPiece } from "../../types";

type SpotlightProps = {
  artPiece: ArtPiece;
  isFavorite: boolean;
  onToggleFavorite: () => void;
};

export default function Spotlight({
  artPiece,
  isFavorite,
  onToggleFavorite,
}: SpotlightProps) {
  const { slug, name, artist, imageSource } = artPiece;

  return (
    // The link and the heart sit side by side, as on the list cards: a
    // button inside a link is invalid HTML
    <div
      className={`spotlight-card${isFavorite ? " spotlight-card--favorite" : ""}`}
    >
      {/* state.from lets the details page's Back return to the Spotlight */}
      <Link
        className="spotlight__link"
        to={`/art-pieces/${slug}`}
        state={{ from: "/" }}
      >
        <figure className="spotlight">
          <div className="spotlight__frame">
            <img src={imageSource} alt={`${name} by ${artist}`} />
          </div>
          <figcaption className="spotlight__label">
            <p className="spotlight__artist">{artist}</p>
            <p className="spotlight__title">{name}</p>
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
