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
  const { name, artist, imageSource } = artPiece;

  return (
    // The heart sits beside the figure, in the card's wrapper
    <div
      className={`spotlight-card${isFavorite ? " spotlight-card--favorite" : ""}`}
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
      <FavoriteButton
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        artPieceName={name}
      />
    </div>
  );
}
