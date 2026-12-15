import ArtPieces from "../../components/ArtPieces/ArtPieces";
import type { ArtPiece } from "../../types";

type GalleryPageProps = {
  artPieces: ArtPiece[];
};

export default function GalleryPage({ artPieces }: GalleryPageProps) {
  return (
    <section className="page">
      <header className="page-header">
        <p className="page-header__eyebrow">The collection</p>
        <h1 className="page-header__title">Gallery</h1>
      </header>
      <ArtPieces artPieces={artPieces} />
    </section>
  );
}
