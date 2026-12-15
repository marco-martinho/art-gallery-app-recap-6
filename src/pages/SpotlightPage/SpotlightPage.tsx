import { useState } from "react";

import Spotlight from "../../components/Spotlight/Spotlight";
import type { ArtPiece } from "../../types";
import { getRandomArtPiece } from "../../utils/getRandomArtPiece";

type SpotlightPageProps = {
  artPieces: ArtPiece[];
};

export default function SpotlightPage({ artPieces }: SpotlightPageProps) {
  // The lazy initializer picks the piece on mount; re-renders keep it.
  const [spotlightPiece] = useState(() => getRandomArtPiece(artPieces));

  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">Today&apos;s highlight</p>
        <h1 className="page-header__title">Spotlight</h1>
      </header>
      {spotlightPiece ? (
        <Spotlight artPiece={spotlightPiece} />
      ) : (
        <p className="status-message">The collection is empty.</p>
      )}
    </section>
  );
}
