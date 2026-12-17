import { useRef } from "react";
import { useSearchParams } from "react-router";

import ArtPieces from "../ArtPieces/ArtPieces";
import type { ArtPiece, ArtPieceInfo } from "../../types";

// 4 columns x 6 rows at the widest layout
export const PAGE_SIZE = 24;

// The URL holds a 1-based page (?page=2); inside, pages are 0-based.
// A missing or invalid value means the first page.
function getPageIndex(pageParam: string | null): number {
  const page = Number(pageParam);
  return Number.isInteger(page) && page >= 1 ? page - 1 : 0;
}

type PaginatedArtPiecesProps = {
  artPieces: ArtPiece[];
  // Names the page navigation for screen readers, e.g. "Gallery pages"
  label: string;
  artPiecesInfo: ArtPieceInfo[];
  onToggleFavorite: (slug: string) => void;
};

export default function PaginatedArtPieces({
  artPieces,
  label,
  artPiecesInfo,
  onToggleFavorite,
}: PaginatedArtPiecesProps) {
  // The page lives in the URL, so it survives a visit to a details page
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPageIndex(searchParams.get("page"));
  const topRef = useRef<HTMLDivElement>(null);

  const pageCount = Math.ceil(artPieces.length / PAGE_SIZE);
  // Stay in range if the collection shrinks
  const currentPage = Math.min(page, Math.max(pageCount - 1, 0));
  const visibleArtPieces = artPieces.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  );
  const hasPrevious = currentPage > 0;
  const hasNext = currentPage < pageCount - 1;

  function goToPage(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage === 0) {
      // Keep the plain list URL for the first page
      nextParams.delete("page");
    } else {
      nextParams.set("page", String(nextPage + 1));
    }
    setSearchParams(nextParams);
    // From the bottom buttons, bring the start of the new group into view
    topRef.current?.scrollIntoView?.({ block: "start" });
  }

  function renderPageButtons() {
    if (pageCount <= 1) {
      return null;
    }

    return (
      <nav className="pager" aria-label={`${label} pages`}>
        {hasPrevious && (
          <button
            type="button"
            className="pager__button"
            aria-label="Previous page"
            onClick={() => goToPage(currentPage - 1)}
          >
            {"<<"}
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            className="pager__button"
            aria-label="Next page"
            onClick={() => goToPage(currentPage + 1)}
          >
            {">>"}
          </button>
        )}
      </nav>
    );
  }

  return (
    <div className="paginated" ref={topRef}>
      {renderPageButtons()}
      <ArtPieces
        artPieces={visibleArtPieces}
        artPiecesInfo={artPiecesInfo}
        onToggleFavorite={onToggleFavorite}
      />
      {renderPageButtons()}
    </div>
  );
}
