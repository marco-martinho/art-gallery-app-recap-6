import { useId, useState, type ChangeEvent, type FormEvent } from "react";

type CommentFormProps = {
  // Gets the trimmed text; the date and id are added by the app
  onAddComment: (text: string) => void;
};

export default function CommentForm({ onAddComment }: CommentFormProps) {
  const fieldId = useId();
  const errorId = useId();
  const [text, setText] = useState("");
  const [hasError, setHasError] = useState(false);
  // What the polite live region says; empty until a comment is added
  const [announcement, setAnnouncement] = useState("");

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
    // Typing again clears the message and the last announcement, so the next
    // "Comment added" is a change and is announced again
    setHasError(false);
    setAnnouncement("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();

    // Whitespace only counts as empty: nothing is added
    if (!trimmed) {
      setHasError(true);
      setAnnouncement("");
      return;
    }

    onAddComment(trimmed);
    setText("");
    setAnnouncement("Comment added");
  }

  // noValidate: the inline message replaces the browser's own bubble, which
  // would otherwise block an empty submit before handleSubmit runs
  return (
    <form className="comment-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor={fieldId} className="comment-form__label">
        Add comment
      </label>
      <textarea
        id={fieldId}
        className="comment-form__field"
        value={text}
        onChange={handleChange}
        rows={3}
        aria-required="true"
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
      />
      {hasError && (
        <p id={errorId} className="comment-form__error" role="alert">
          Please write a comment first.
        </p>
      )}
      <button type="submit" className="comment-form__submit">
        Send
      </button>
      {/* Always in the page, so the screen reader is already listening when
          the text changes */}
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
    </form>
  );
}
