import { useState } from "react";
import { Link } from "react-router";

import type { ArtPiece } from "../../types";
import { getRandomArtPiece } from "../../utils/getRandomArtPiece";
import { getArtPiecesOfPeriod, PERIODS } from "../../utils/periods";

type EpochPageProps = {
  artPieces: ArtPiece[];
};

export default function EpochPage({ artPieces }: EpochPageProps) {
  // The lazy initializer picks one representative per period on mount; re-renders keep them.
  const [representatives] = useState(() =>
    PERIODS.map((period) => ({
      period,
      artPiece: getRandomArtPiece(getArtPiecesOfPeriod(artPieces, period)),
    }))
  );

  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">Through the centuries</p>
        <h1 className="page-header__title">Epoch</h1>
      </header>
      <div className="epoch-list">
        {representatives.map(({ period, artPiece }) => (
          <article className="epoch-card" key={period.slug}>
            <Link
              className="epoch-card__link"
              to={`/art-periods/${period.slug}`}
              state={{ from: "/epoch" }}
            >
              <div className="epoch-card__frame">
                {artPiece ? (
                  <img
                    src={artPiece.imageSource}
                    alt={`${artPiece.name} by ${artPiece.artist}`}
                    loading="lazy"
                  />
                ) : (
                  <p className="epoch-card__empty">
                    No artworks from this period yet.
                  </p>
                )}
              </div>
              <h2 className="epoch-card__title">
                {period.title}{" "}
                <span className="epoch-card__centuries">
                  ({period.centuries})
                </span>
              </h2>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
