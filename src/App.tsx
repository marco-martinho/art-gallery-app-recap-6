import "./styles.css";

import { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router";
import useSWR from "swr";

import Navigation from "./components/Navigation/Navigation";
import { fetcher } from "./fetcher";
import ArtPieceDetailsPage from "./pages/ArtPieceDetailsPage/ArtPieceDetailsPage";
import EpochDetailsPage from "./pages/EpochDetailsPage/EpochDetailsPage";
import EpochPage from "./pages/EpochPage/EpochPage";
import FavoritesPage from "./pages/FavoritesPage/FavoritesPage";
import GalleryPage from "./pages/GalleryPage/GalleryPage";
import SpotlightPage from "./pages/SpotlightPage/SpotlightPage";
import type { ArtPiece, ArtPieceComment, ArtPieceInfo } from "./types";
import {
  addComment,
  deleteComment,
  toggleFavorite,
} from "./utils/artPiecesInfo";
import {
  loadArtPiecesInfo,
  saveArtPiecesInfo,
} from "./utils/artPiecesInfoStorage";

const ART_API_URL = "https://example-apis.vercel.app/api/art";

type AppContentProps = {
  artPieces: ArtPiece[] | undefined;
  error: Error | undefined;
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
  onAddComment: (slug: string, text: string) => void;
  onDeleteComment: (slug: string, commentId: string) => void;
  spotlightSlug: string | undefined;
  onSpotlightPick: (slug: string) => void;
  // Changes on every logo click, so the Spotlight picks anew even on "/"
  spotlightRound: number;
};

function AppContent({
  artPieces,
  error,
  artPiecesInfo,
  onToggleFavorite,
  onAddComment,
  onDeleteComment,
  spotlightSlug,
  onSpotlightPick,
  spotlightRound,
}: AppContentProps) {
  if (error) {
    return (
      <p className="status-message" role="alert">
        The collection could not be loaded. Please try again later.
      </p>
    );
  }

  if (!artPieces) {
    return (
      <p className="status-message" role="status">
        Loading the collection…
      </p>
    );
  }

  // Every page reads and changes the same favorites
  const favoriteProps = { artPiecesInfo, onToggleFavorite };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <SpotlightPage
            key={spotlightRound}
            artPieces={artPieces}
            {...favoriteProps}
            spotlightSlug={spotlightSlug}
            onSpotlightPick={onSpotlightPick}
          />
        }
      />
      <Route
        path="/art-pieces"
        element={<GalleryPage artPieces={artPieces} {...favoriteProps} />}
      />
      <Route
        path="/art-pieces/:slug"
        element={
          // The only page with comments
          <ArtPieceDetailsPage
            artPieces={artPieces}
            {...favoriteProps}
            onAddComment={onAddComment}
            onDeleteComment={onDeleteComment}
          />
        }
      />
      <Route path="/epoch" element={<EpochPage artPieces={artPieces} />} />
      <Route
        path="/art-periods/:period"
        element={<EpochDetailsPage artPieces={artPieces} {...favoriteProps} />}
      />
      <Route
        path="/favorites"
        element={<FavoritesPage artPieces={artPieces} {...favoriteProps} />}
      />
      <Route
        path="*"
        element={<p className="status-message">Page not found</p>}
      />
    </Routes>
  );
}

export default function App() {
  const { data, error } = useSWR<ArtPiece[], Error>(ART_API_URL, fetcher);
  // State shared by all routes lives here, above the Routes. The fetched art
  // pieces stay unchanged; this list is linked to them by slug. It is read
  // from the browser storage once, on the first render, and saved there
  // after every change, so it survives a reload.
  const [artPiecesInfo, setArtPiecesInfo] =
    useState<ArtPieceInfo[]>(loadArtPiecesInfo);

  useEffect(() => {
    saveArtPiecesInfo(artPiecesInfo);
  }, [artPiecesInfo]);
  // The Spotlight's piece, so Back from its details page shows it again.
  // It lasts for the session; a reload picks a new one.
  const [spotlightSlug, setSpotlightSlug] = useState<string>();
  const [spotlightRound, setSpotlightRound] = useState(0);

  // The logo opens the Spotlight with a new random piece: it forgets the
  // remembered one, and the new key remounts the page if it is already shown
  function handleLogoClick() {
    setSpotlightSlug(undefined);
    setSpotlightRound((round) => round + 1);
  }

  function handleToggleFavorite(slug: string) {
    setArtPiecesInfo((current) => toggleFavorite(current, slug));
  }

  // The id and the date are set here, when the comment is sent; the form
  // only knows the text
  function handleAddComment(slug: string, text: string) {
    const comment: ArtPieceComment = {
      // Unique even for two comments with the same text in the same millisecond
      id: crypto.randomUUID(),
      text,
      date: new Date().toISOString(),
    };
    setArtPiecesInfo((current) => addComment(current, slug, comment));
  }

  // Saved like every other change, so it stays deleted after a reload
  function handleDeleteComment(slug: string, commentId: string) {
    setArtPiecesInfo((current) => deleteComment(current, slug, commentId));
  }

  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-header__home" onClick={handleLogoClick}>
          <img
            className="site-header__logo"
            src="/font2.png"
            alt="Art Gallery"
            width={1538}
            height={225}
          />
        </Link>
        <Navigation />
      </header>
      <main>
        <AppContent
          artPieces={data}
          error={error}
          artPiecesInfo={artPiecesInfo}
          onToggleFavorite={handleToggleFavorite}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
          spotlightSlug={spotlightSlug}
          onSpotlightPick={setSpotlightSlug}
          spotlightRound={spotlightRound}
        />
      </main>
    </>
  );
}
