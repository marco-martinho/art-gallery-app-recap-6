import { useRef, useState } from "react";

import ArtPieces from "../ArtPieces/ArtPieces";
import type { ArtPiece } from "../../types";

// 4 columns x 6 rows at the widest layout
export const PAGE_SIZE = 24;

type PaginatedArtPiecesProps = {
  artPieces: ArtPiece[];
  // Names the page navigation for screen readers, e.g. "Gallery pages"
  label: string;
};

export default function PaginatedArtPieces({
  artPieces,
  label,
}: PaginatedArtPiecesProps) {
  const [page, setPage] = useState(0);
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
    setPage(nextPage);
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
      <ArtPieces artPieces={visibleArtPieces} />
      {renderPageButtons()}
    </div>
  );
}
