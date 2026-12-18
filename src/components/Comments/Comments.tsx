import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import CommentForm from "../CommentForm/CommentForm";
import type { ArtPieceComment } from "../../types";

type CommentsProps = {
  // Newest first, as stored; shown in this order
  comments: ArtPieceComment[];
  onAddComment: (text: string) => void;
  onDeleteComment: (commentId: string) => void;
};

// Medium date, short time, in the reader's locale: "17 Dec 2026, 15:05"
const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

export const DELETE_WARNING = "Delete comment? This action cannot be undone.";

// "side": right of the Comments card, level with the comment (wide screens).
// "below": under the comment, in the flow, so it pushes what follows down
// instead of covering it.
type WarningPlacement = "side" | "below";

type Warning = {
  commentId: string;
  // A hover warning ends when the pointer leaves, a focus warning on blur
  source: "pointer" | "focus";
  placement: WarningPlacement;
  // Side only: from the comment's right edge to the Comments card's, in px
  offset: number;
};

// Used when the stylesheet is not loaded (tests): the values in styles.css
const ROOT_FONT_SIZE = 16;
const WARNING_GAP = 16;
const WARNING_WIDTH = 240;
const WARNING_MARGIN = 24;

// Reads a length custom property ("1rem", "24px") in px
function readLength(
  styles: CSSStyleDeclaration,
  name: string,
  fallback: number
) {
  const value = styles.getPropertyValue(name).trim();
  const number = Number.parseFloat(value);
  if (Number.isNaN(number)) {
    return fallback;
  }
  if (value.endsWith("rem")) {
    const rootSize = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize
    );
    return number * (Number.isNaN(rootSize) ? ROOT_FONT_SIZE : rootSize);
  }
  return value.endsWith("px") ? number : fallback;
}

// The card goes to the side only where the free space right of the Comments
// card holds the gap, the card and a margin to the window's edge. The width
// without the scrollbar (clientWidth), so the card never adds a scrollbar.
function measureWarning(section: HTMLElement, item: HTMLElement) {
  const styles = getComputedStyle(section);
  const needed =
    readLength(styles, "--warning-gap", WARNING_GAP) +
    readLength(styles, "--warning-width", WARNING_WIDTH) +
    readLength(styles, "--warning-margin", WARNING_MARGIN);
  const sectionRight = section.getBoundingClientRect().right;
  const free = document.documentElement.clientWidth - sectionRight;
  const placement: WarningPlacement = free >= needed ? "side" : "below";

  return {
    placement,
    offset: sectionRight - item.getBoundingClientRect().right,
  };
}

// Keyboard focus only: a mouse click or a tap focuses the button too, but
// then the warning would only flash before the comment is gone
function isFocusVisible(element: Element) {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

// Shows the comments; CommentForm collects, checks and announces new ones
export default function Comments({
  comments,
  onAddComment,
  onDeleteComment,
}: CommentsProps) {
  const titleId = useId();
  const warningId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  // Where focus goes once the deleted comment has left the list
  const pendingFocus = useRef<{
    deletedId: string;
    nextId: string | undefined;
  }>(null);
  // True between pressing a button with a pointer and its focus: that focus
  // is a click's or a tap's, not the keyboard's, so it shows no warning
  const pressedByPointer = useRef(false);
  const [warning, setWarning] = useState<Warning | null>(null);

  const warnedId = warning?.commentId;

  function showWarning(commentId: string, source: Warning["source"]) {
    const section = sectionRef.current;
    const item = itemRefs.current.get(commentId);
    if (section && item) {
      setWarning({ commentId, source, ...measureWarning(section, item) });
    }
  }

  function hideWarning(commentId: string, source: Warning["source"]) {
    setWarning((current) =>
      current?.commentId === commentId && current.source === source
        ? null
        : current
    );
  }

  // While a warning shows: Escape closes it (it must be dismissible without
  // moving the pointer or focus), and a resize may move it to the other place
  useEffect(() => {
    if (!warnedId) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setWarning(null);
      }
    }

    function handleResize() {
      const section = sectionRef.current;
      const item = warnedId ? itemRefs.current.get(warnedId) : undefined;
      if (section && item) {
        setWarning(
          (current) =>
            current && { ...current, ...measureWarning(section, item) }
        );
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [warnedId]);

  // The deleted comment's button is gone: focus moves to the next comment's,
  // the previous one's, or, after the last comment, to the heading. What the
  // screen reader then reads is the feedback: the page has one status region,
  // CommentForm's, so a delete is not announced in words.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending || comments.some(({ id }) => id === pending.deletedId)) {
      return;
    }
    pendingFocus.current = null;
    const next = pending.nextId
      ? buttonRefs.current.get(pending.nextId)
      : undefined;
    (next ?? headingRef.current)?.focus();
  }, [comments]);

  function handleDelete(commentId: string) {
    const index = comments.findIndex(({ id }) => id === commentId);
    pendingFocus.current = {
      deletedId: commentId,
      nextId: (comments[index + 1] ?? comments[index - 1])?.id,
    };
    setWarning(null);
    onDeleteComment(commentId);
  }

  return (
    <section className="comments" aria-labelledby={titleId} ref={sectionRef}>
      {/* A framed box like the card's label: the title and what was written */}
      <div className="comments__entries">
        {/* Focusable by script only: focus lands here after the last delete */}
        <h2
          id={titleId}
          className="comments__title"
          ref={headingRef}
          tabIndex={-1}
        >
          Comments
        </h2>
        {comments.length > 0 ? (
          <>
            <ul className="comments__list">
              {comments.map((comment) => {
                const date = new Date(comment.date).toLocaleString(
                  undefined,
                  DATE_FORMAT
                );
                const shownWarning =
                  warning?.commentId === comment.id ? warning : null;

                return (
                  <li
                    key={comment.id}
                    className="comment"
                    // The hover area: the comment and the card inside it
                    // (with its bridge on the side), so moving from the X
                    // to the card never leaves it. The browser's own
                    // pointerleave, which fires only when the pointer is
                    // outside the comment and everything in it.
                    ref={(item) => {
                      if (!item) {
                        return;
                      }
                      function handlePointerLeave(event: PointerEvent) {
                        if (event.pointerType !== "touch") {
                          hideWarning(comment.id, "pointer");
                        }
                      }
                      itemRefs.current.set(comment.id, item);
                      item.addEventListener("pointerleave", handlePointerLeave);
                      return () => {
                        itemRefs.current.delete(comment.id);
                        item.removeEventListener(
                          "pointerleave",
                          handlePointerLeave
                        );
                      };
                    }}
                  >
                    {/* Text and date, with the X in their top-right corner */}
                    <div className="comment__body">
                      <p className="comment__text">{comment.text}</p>
                      <time className="comment__date" dateTime={comment.date}>
                        {date}
                      </time>
                      <button
                        type="button"
                        className="comment__delete"
                        aria-label={`Delete comment from ${date}`}
                        aria-describedby={warningId}
                        ref={(button) => {
                          if (button) {
                            buttonRefs.current.set(comment.id, button);
                          } else {
                            buttonRefs.current.delete(comment.id);
                          }
                        }}
                        onClick={() => handleDelete(comment.id)}
                        // A tap deletes at once: touch shows no warning
                        onPointerEnter={(event: ReactPointerEvent) => {
                          if (event.pointerType !== "touch") {
                            showWarning(comment.id, "pointer");
                          }
                        }}
                        onPointerDown={() => {
                          pressedByPointer.current = true;
                        }}
                        onFocus={(event: FocusEvent<HTMLButtonElement>) => {
                          const byPointer = pressedByPointer.current;
                          pressedByPointer.current = false;
                          if (
                            !byPointer &&
                            isFocusVisible(event.currentTarget)
                          ) {
                            showWarning(comment.id, "focus");
                          }
                        }}
                        onBlur={() => hideWarning(comment.id, "focus")}
                      >
                        <svg
                          className="comment__delete-icon"
                          viewBox="0 0 16 16"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d="M4 4l8 8M12 4l-8 8" />
                        </svg>
                      </button>
                    </div>
                    {/* Seen only: screen readers get the same text as the
                        button's description */}
                    {shownWarning && (
                      <p
                        className={`comment__warning comment__warning--${shownWarning.placement}`}
                        aria-hidden="true"
                        style={
                          shownWarning.placement === "side"
                            ? ({
                                "--warning-offset": `${shownWarning.offset}px`,
                              } as CSSProperties)
                            : undefined
                        }
                      >
                        {DELETE_WARNING}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            {/* The description of every X. Hidden, so it is not read a second
                time in the page; a description may still point to hidden text. */}
            <p id={warningId} hidden>
              {DELETE_WARNING}
            </p>
          </>
        ) : (
          <p className="comments__empty">No comments yet.</p>
        )}
      </div>
      <CommentForm onAddComment={onAddComment} />
    </section>
  );
}
