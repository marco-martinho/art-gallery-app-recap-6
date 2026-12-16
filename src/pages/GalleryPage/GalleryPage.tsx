import PaginatedArtPieces from "../../components/PaginatedArtPieces/PaginatedArtPieces";
import type { ArtPiece, ArtPieceInfo } from "../../types";

type GalleryPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function GalleryPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
}: GalleryPageProps) {
  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">The collection</p>
        <h1 className="page-header__title">Gallery</h1>
      </header>
      <PaginatedArtPieces
        artPieces={artPieces}
        label="Gallery"
        artPiecesInfo={artPiecesInfo}
        onToggleFavorite={onToggleFavorite}
      />
    </section>
  );
}
