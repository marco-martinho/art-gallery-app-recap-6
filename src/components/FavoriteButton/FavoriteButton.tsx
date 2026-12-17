type FavoriteButtonProps = {
  isFavorite: boolean;
  onToggleFavorite: () => void;
  // Tells the many hearts of a list apart for screen readers
  artPieceName: string;
};

// The label stays the same and aria-pressed carries the state, so a screen
// reader announces "Favorite <name>, toggle button, pressed" without saying
// the state twice. The CSS styles [aria-pressed="true"], so what is seen
// always matches what is announced.
export default function FavoriteButton({
  isFavorite,
  onToggleFavorite,
  artPieceName,
}: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className="favorite-button"
      aria-label={`Favorite ${artPieceName}`}
      aria-pressed={isFavorite}
      onClick={onToggleFavorite}
    >
      {/* Two layers in the same spot: the red fill (shown only for a
          favorite) under the blue outline, so the heart never moves */}
      <span className="favorite-button__fill" aria-hidden="true" />
      <span className="favorite-button__outline" aria-hidden="true" />
    </button>
  );
}
