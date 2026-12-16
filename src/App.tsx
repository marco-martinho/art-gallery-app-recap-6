import "./styles.css";

import { Route, Routes } from "react-router";
import useSWR from "swr";

import Navigation from "./components/Navigation/Navigation";
import { fetcher } from "./fetcher";
import ArtPieceDetailsPage from "./pages/ArtPieceDetailsPage/ArtPieceDetailsPage";
import EpochDetailsPage from "./pages/EpochDetailsPage/EpochDetailsPage";
import EpochPage from "./pages/EpochPage/EpochPage";
import GalleryPage from "./pages/GalleryPage/GalleryPage";
import SpotlightPage from "./pages/SpotlightPage/SpotlightPage";
import type { ArtPiece } from "./types";

const ART_API_URL = "https://example-apis.vercel.app/api/art";

type AppContentProps = {
  artPieces: ArtPiece[] | undefined;
  error: Error | undefined;
};

function AppContent({ artPieces, error }: AppContentProps) {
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

  return (
    <Routes>
      <Route path="/" element={<SpotlightPage artPieces={artPieces} />} />
      <Route
        path="/art-pieces"
        element={<GalleryPage artPieces={artPieces} />}
      />
      <Route
        path="/art-pieces/:slug"
        element={<ArtPieceDetailsPage artPieces={artPieces} />}
      />
      <Route path="/epoch" element={<EpochPage artPieces={artPieces} />} />
      <Route
        path="/art-periods/:period"
        element={<EpochDetailsPage artPieces={artPieces} />}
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

  return (
    <>
      <header className="site-header">
        <img
          className="site-header__logo"
          src="/font2.png"
          alt="Art Gallery"
          width={1538}
          height={225}
        />
        <Navigation />
      </header>
      <main>
        <AppContent artPieces={data} error={error} />
      </main>
    </>
  );
}
