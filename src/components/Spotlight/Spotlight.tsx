import type { ArtPiece } from "../../types";

type SpotlightProps = {
  artPiece: ArtPiece;
};

export default function Spotlight({ artPiece }: SpotlightProps) {
  const { name, artist, imageSource } = artPiece;

  return (
    <figure className="spotlight">
      <div className="spotlight__frame">
        <img src={imageSource} alt={`${name} by ${artist}`} />
      </div>
      <figcaption className="spotlight__label">
        <p className="spotlight__artist">{artist}</p>
        <p className="spotlight__title">{name}</p>
      </figcaption>
    </figure>
  );
}
