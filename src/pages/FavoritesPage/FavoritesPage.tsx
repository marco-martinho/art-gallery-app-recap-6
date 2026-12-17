import PaginatedArtPieces from "../../components/PaginatedArtPieces/PaginatedArtPieces";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { isFavorite } from "../../utils/artPiecesInfo";

type FavoritesPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function FavoritesPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
}: FavoritesPageProps) {
  // Filtering the collection keeps its order, not the order of marking, and
  // skips entries without an art piece. An unmarked piece leaves at once.
  const favoriteArtPieces = artPieces.filter((artPiece) =>
    isFavorite(artPiecesInfo, artPiece.slug)
  );

  return (
    <section className="page favorites-page">
      <header className="page-header">
        <p className="page-header__eyebrow">The collection</p>
        <h1 className="page-header__title">Favorites</h1>
      </header>
      {favoriteArtPieces.length > 0 ? (
        // The Gallery's list: its cards set state.from, so Back on a
        // details page returns here
        <PaginatedArtPieces
          artPieces={favoriteArtPieces}
          label="Favorites"
          artPiecesInfo={artPiecesInfo}
          onToggleFavorite={onToggleFavorite}
        />
      ) : (
        <p className="status-message">No favorites yet.</p>
      )}
    </section>
  );
}
