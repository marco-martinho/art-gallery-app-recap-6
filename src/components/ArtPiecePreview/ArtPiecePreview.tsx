import type { ArtPiece } from "../../types";

type ArtPiecePreviewProps = {
  artPiece: ArtPiece;
};

export default function ArtPiecePreview({ artPiece }: ArtPiecePreviewProps) {
  const { name, artist, imageSource } = artPiece;

  return (
    <figure className="art-piece">
      <div className="art-piece__frame">
        <img src={imageSource} alt={`${name} by ${artist}`} loading="lazy" />
      </div>
      <figcaption className="art-piece__label">
        <h2 className="art-piece__title">{name}</h2>
        <p className="art-piece__artist">{artist}</p>
      </figcaption>
    </figure>
  );
}
