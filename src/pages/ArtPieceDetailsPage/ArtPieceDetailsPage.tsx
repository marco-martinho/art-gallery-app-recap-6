import { useEffect } from "react";
import { useParams } from "react-router";

import ArtPieceDetails from "../../components/ArtPieceDetails/ArtPieceDetails";
import BackButton from "../../components/BackButton/BackButton";
import Comments from "../../components/Comments/Comments";
import type { ArtPiece, ArtPieceInfo } from "../../types";
import { getComments, isFavorite } from "../../utils/artPiecesInfo";

type ArtPieceDetailsPageProps = {
  artPieces: ArtPiece[];
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
  onAddComment: (slug: string, text: string) => void;
  onDeleteComment: (slug: string, commentId: string) => void;
};

export default function ArtPieceDetailsPage({
  artPieces,
  artPiecesInfo,
  onToggleFavorite,
  onAddComment,
  onDeleteComment,
}: ArtPieceDetailsPageProps) {
  const { slug } = useParams();
  const artPiece = artPieces.find((piece) => piece.slug === slug);

  // A card from the last row would otherwise open the page scrolled down
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!artPiece) {
    return <p className="status-message">Art piece not found</p>;
  }

  return (
    <section className="page details-page">
      {/* Back to the list or Spotlight the user came from */}
      <BackButton fallbackTo="/art-pieces" />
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
      {/* Part of the page, not of the art piece's card. The page binds the
          slug, so the comments never see one. */}
      <Comments
        comments={getComments(artPiecesInfo, artPiece.slug)}
        onAddComment={(text) => onAddComment(artPiece.slug, text)}
        onDeleteComment={(commentId) =>
          onDeleteComment(artPiece.slug, commentId)
        }
      />
    </section>
  );
}
