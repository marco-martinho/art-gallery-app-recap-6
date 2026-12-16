import { useParams } from "react-router";

import PaginatedArtPieces from "../../components/PaginatedArtPieces/PaginatedArtPieces";
import type { ArtPiece } from "../../types";
import { getArtPiecesOfPeriod, PERIODS } from "../../utils/periods";

type EpochDetailsPageProps = {
  artPieces: ArtPiece[];
};

export default function EpochDetailsPage({ artPieces }: EpochDetailsPageProps) {
  const { period: periodSlug } = useParams();
  const period = PERIODS.find(({ slug }) => slug === periodSlug);

  if (!period) {
    return <p className="status-message">Historical period not found</p>;
  }

  const periodArtPieces = getArtPiecesOfPeriod(artPieces, period);

  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">Epoch</p>
        <h1 className="page-header__title">
          {period.title} ({period.centuries})
        </h1>
      </header>
      {periodArtPieces.length > 0 ? (
        // The key starts each period on its first page
        <PaginatedArtPieces
          key={period.slug}
          artPieces={periodArtPieces}
          label={period.title}
        />
      ) : (
        <p className="status-message">No artworks from this period yet.</p>
      )}
    </section>
  );
}
