import { useId } from "react";

import CommentForm from "../CommentForm/CommentForm";
import type { ArtPieceComment } from "../../types";

type CommentsProps = {
  // Newest first, as stored; shown in this order
  comments: ArtPieceComment[];
  onAddComment: (text: string) => void;
};

// Medium date, short time, in the reader's locale: "17 Dec 2026, 15:05"
const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
  timeStyle: "short",
};

// Shows the comments; CommentForm collects, checks and announces new ones
export default function Comments({ comments, onAddComment }: CommentsProps) {
  const titleId = useId();

  return (
    <section className="comments" aria-labelledby={titleId}>
      {/* A framed box like the card's label: the title and what was written */}
      <div className="comments__entries">
        <h2 id={titleId} className="comments__title">
          Comments
        </h2>
        {comments.length > 0 ? (
          <ul className="comments__list">
            {comments.map((comment) => (
              <li key={comment.id} className="comment">
                <p className="comment__text">{comment.text}</p>
                <time className="comment__date" dateTime={comment.date}>
                  {new Date(comment.date).toLocaleString(
                    undefined,
                    DATE_FORMAT
                  )}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="comments__empty">No comments yet.</p>
        )}
      </div>
      <CommentForm onAddComment={onAddComment} />
    </section>
  );
}
