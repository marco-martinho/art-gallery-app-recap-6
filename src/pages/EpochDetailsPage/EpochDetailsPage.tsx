import { useParams } from "react-router";

import BackButton from "../../components/BackButton/BackButton";
import PaginatedArtPieces from "../../components/PaginatedArtPieces/PaginatedArtPieces";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { getArtPiecesOfPeriod, PERIODS } from "../../utils/periods";

type EpochDetailsPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function EpochDetailsPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
}: EpochDetailsPageProps) {
  const { period: periodSlug } = useParams();
  const period = PERIODS.find(({ slug }) => slug === periodSlug);

  if (!period) {
    return (
      <section className="page">
        <BackButton fallbackTo="/epoch" />
        <p className="status-message">Historical period not found</p>
      </section>
    );
  }

  const periodArtPieces = getArtPiecesOfPeriod(artPieces, period);

  return (
    <section className="page epoch-details-page">
      <header className="page-header">
        <p className="page-header__eyebrow">Epoch</p>
        <h1 className="page-header__title">
          {period.title} ({period.centuries})
        </h1>
      </header>
      {/* Above the cards, beside the pager. An Epoch card sets state.from,
          so this returns through the history. */}
      <BackButton fallbackTo="/epoch" />
      {periodArtPieces.length > 0 ? (
        // The key starts each period on its first page
        <PaginatedArtPieces
          key={period.slug}
          artPieces={periodArtPieces}
          label={period.title}
          artPiecesInfo={artPiecesInfo}
          onToggleFavorite={onToggleFavorite}
        />
      ) : (
        <p className="status-message">No artworks from this period yet.</p>
      )}
    </section>
  );
}
