import "./styles.css";

import { Route, Routes } from "react-router";
import useSWR from "swr";

import { fetcher } from "./fetcher";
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
    </Routes>
  );
}

export default function App() {
  const { data, error } = useSWR<ArtPiece[], Error>(ART_API_URL, fetcher);

  return (
    <>
      <header className="site-header">
        <p className="site-header__wordmark">Art Gallery</p>
      </header>
      <main>
        <AppContent artPieces={data} error={error} />
      </main>
    </>
  );
}
