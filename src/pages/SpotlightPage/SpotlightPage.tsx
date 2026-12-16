import { useEffect, useState } from "react";

import Spotlight from "../../components/Spotlight/Spotlight";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { isFavorite } from "../../utils/artPiecesInfo";
import { getRandomArtPiece } from "../../utils/getRandomArtPiece";

type SpotlightPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
  // The piece picked earlier in this session, kept in App
  spotlightSlug?: string;
  onSpotlightPick: (slug: string) => void;
};

export default function SpotlightPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
  spotlightSlug,
  onSpotlightPick,
}: SpotlightPageProps) {
  // The lazy initializer runs on mount; re-renders keep the piece. Leaving
  // the page unmounts it, so the piece picked earlier comes from App, and a
  // new one is picked only the first time (or if it left the collection).
  const [spotlightPiece] = useState(
    () =>
      artPieces.find((piece) => piece.slug === spotlightSlug) ??
      getRandomArtPiece(artPieces)
  );
  const spotlightPieceSlug = spotlightPiece?.slug;

  // Tells App which piece is shown, so coming back shows it again
  useEffect(() => {
    if (spotlightPieceSlug && spotlightPieceSlug !== spotlightSlug) {
      onSpotlightPick(spotlightPieceSlug);
    }
  }, [spotlightPieceSlug, spotlightSlug, onSpotlightPick]);

  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">Today&apos;s highlight</p>
        <h1 className="page-header__title">Spotlight</h1>
      </header>
      {spotlightPiece ? (
        <Spotlight
          artPiece={spotlightPiece}
          isFavorite={isFavorite(artPiecesInfo, spotlightPiece.slug)}
          onToggleFavorite={() => onToggleFavorite(spotlightPiece.slug)}
        />
      ) : (
        <p className="status-message">The collection is empty.</p>
      )}
    </section>
  );
}
