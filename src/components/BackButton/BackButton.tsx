import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";

type BackButtonProps = {
  // Where to go when the page was opened directly, not from inside the app
  fallbackTo: string;
  children?: ReactNode;
};

// A link inside the app sets { from: "<its URL>" } when it opens a page
function hasFrom(state: unknown): state is { from: string } {
  return (
    typeof state === "object" &&
    state !== null &&
    "from" in state &&
    typeof state.from === "string"
  );
}

export default function BackButton({
  fallbackTo,
  children = "Back",
}: BackButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // state.from only tells that the user came from a page of this app.
  // navigate(-1) returns to that history entry, ?page= included. Without it,
  // going back could leave the app, so fallbackTo is opened instead.
  function goBack() {
    if (hasFrom(location.state)) {
      void navigate(-1);
    } else {
      void navigate(fallbackTo);
    }
  }

  return (
    <button type="button" className="back-button" onClick={goBack}>
      {children}
    </button>
  );
}
