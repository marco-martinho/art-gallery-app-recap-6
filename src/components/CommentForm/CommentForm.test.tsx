import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import CommentForm from "./CommentForm";

const ERROR_MESSAGE = "Please write a comment first.";

function renderForm() {
  const onAddComment = vi.fn();
  render(<CommentForm onAddComment={onAddComment} />);
  return {
    onAddComment,
    field: screen.getByRole("textbox", { name: "Add comment" }),
    sendButton: screen.getByRole("button", { name: "Send" }),
    status: screen.getByRole("status"),
  };
}

test("displays a required text field labeled Add comment and a Send button", () => {
  const { field, sendButton } = renderForm();

  expect(field).toBeRequired();
  expect(sendButton).toHaveAttribute("type", "submit");
});

test("sends the typed comment and empties the field", async () => {
  const user = userEvent.setup();
  const { onAddComment, field, sendButton } = renderForm();

  await user.type(field, "Lovely light");
  await user.click(sendButton);

  expect(onAddComment).toHaveBeenCalledTimes(1);
  expect(onAddComment).toHaveBeenCalledWith("Lovely light");
  expect(field).toHaveValue("");
});

test("trims spaces and blank lines around the comment, but keeps the lines inside", async () => {
  const user = userEvent.setup();
  const { onAddComment, field, sendButton } = renderForm();

  await user.type(field, "  {Enter}First line{Enter}Second line  {Enter}");
  await user.click(sendButton);

  expect(onAddComment).toHaveBeenCalledWith("First line\nSecond line");
});

test.each([
  { content: "an empty field", typed: "" },
  { content: "only spaces and line breaks", typed: "   {Enter}  " },
])("does not send $content and shows a message instead", async ({ typed }) => {
  const user = userEvent.setup();
  const { onAddComment, field, sendButton } = renderForm();

  if (typed) {
    await user.type(field, typed);
  }
  await user.click(sendButton);

  expect(onAddComment).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent(ERROR_MESSAGE);
  expect(field).toHaveAttribute("aria-invalid", "true");
  expect(field).toHaveAccessibleDescription(ERROR_MESSAGE);
});

test("shows no message and no invalid field before an empty submit", () => {
  const { field } = renderForm();

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(field).toHaveAttribute("aria-invalid", "false");
  expect(field).not.toHaveAccessibleDescription();
});

test("removes the message as soon as typing resumes", async () => {
  const user = userEvent.setup();
  const { field, sendButton } = renderForm();

  await user.click(sendButton);
  expect(screen.getByRole("alert")).toBeInTheDocument();

  await user.type(field, "L");

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(field).toHaveAttribute("aria-invalid", "false");
  expect(field).not.toHaveAccessibleDescription();
});

test("has an empty status region before anything is sent", () => {
  const { status } = renderForm();

  expect(status).toBeEmptyDOMElement();
});

test("announces each added comment, and clears the announcement when typing resumes", async () => {
  const user = userEvent.setup();
  const { field, sendButton, status } = renderForm();

  await user.type(field, "Lovely light");
  await user.click(sendButton);
  expect(status).toHaveTextContent("Comment added");

  await user.type(field, "Calm sea");
  expect(status).toBeEmptyDOMElement();

  await user.click(sendButton);
  expect(status).toHaveTextContent("Comment added");
});

test("clears the announcement when an empty comment is sent after a valid one", async () => {
  const user = userEvent.setup();
  const { field, sendButton, status } = renderForm();

  await user.type(field, "Lovely light");
  await user.click(sendButton);
  await user.click(sendButton);

  expect(screen.getByRole("alert")).toHaveTextContent(ERROR_MESSAGE);
  expect(status).toBeEmptyDOMElement();
});

test("can be used with the keyboard only", async () => {
  const user = userEvent.setup();
  const { onAddComment, field, sendButton } = renderForm();

  await user.tab();
  expect(field).toHaveFocus();
  await user.keyboard("Lovely light");
  await user.tab();
  expect(sendButton).toHaveFocus();
  await user.keyboard("{Enter}");

  expect(onAddComment).toHaveBeenCalledWith("Lovely light");
});
