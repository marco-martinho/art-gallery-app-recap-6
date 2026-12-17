import ArtPiecePreview from "../ArtPiecePreview/ArtPiecePreview";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { isFavorite } from "../../utils/artPiecesInfo";

type ArtPiecesProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function ArtPieces({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
}: ArtPiecesProps) {
  return (
    <ul className="art-list">
      {artPieces.map((artPiece) => (
        <li key={artPiece.slug}>
          <ArtPiecePreview
            artPiece={artPiece}
            isFavorite={isFavorite(artPiecesInfo, artPiece.slug)}
            onToggleFavorite={() => onToggleFavorite(artPiece.slug)}
          />
        </li>
      ))}
    </ul>
  );
}
