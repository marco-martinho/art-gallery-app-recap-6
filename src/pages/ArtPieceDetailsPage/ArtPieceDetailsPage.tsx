import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router";

import ArtPieceDetails from "../../components/ArtPieceDetails/ArtPieceDetails";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { isFavorite } from "../../utils/artPiecesInfo";

type ArtPieceDetailsPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

// A card in a list sets { from: "<list URL>" } when it links here
function hasFrom(state: unknown): state is { from: string } {
  return (
    typeof state === "object" &&
    state !== null &&
    "from" in state &&
    typeof state.from === "string"
  );
}

export default function ArtPieceDetailsPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
}: ArtPieceDetailsPageProps) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const artPiece = artPieces.find((piece) => piece.slug === slug);

  // A card from the last row would otherwise open the page scrolled down
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!artPiece) {
    return <p className="status-message">Art piece not found</p>;
  }

  // state.from only tells that the user came from a list in this app.
  // navigate(-1) returns to that list entry, ?page= included. Without it,
  // going back could leave the app, so the Gallery is opened instead.
  function goBack() {
    if (hasFrom(location.state)) {
      void navigate(-1);
    } else {
      void navigate("/art-pieces");
    }
  }

  return (
    <section className="page details-page">
      <button type="button" className="back-button" onClick={goBack}>
        Back
      </button>
      <ArtPieceDetails
        artPiece={artPiece}
        isFavorite={isFavorite(artPiecesInfo, artPiece.slug)}
        onToggleFavorite={() => onToggleFavorite(artPiece.slug)}
        heading={
          <header className="art-piece-details__header">
            <p className="page-header__eyebrow">The collection</p>
            <h1 className="art-piece-details__title">{artPiece.name}</h1>
          </header>
        }
      />
    </section>
  );
}
