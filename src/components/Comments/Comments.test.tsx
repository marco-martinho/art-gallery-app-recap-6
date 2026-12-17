import { render, screen, within } from "@testing-library/react";

import Comments from "./Comments";
import type { ArtPieceComment } from "../../types";

// Newest first, as the app stores them
const comments: ArtPieceComment[] = [
  {
    id: "c2",
    text: "The light on the wheat",
    date: "2026-12-17T14:12:40.456Z",
  },
  {
    id: "c1",
    text: "I love this piece!",
    date: "2026-12-17T14:05:47.000Z",
  },
];

// The tests run in any locale and time zone, so the expected text is built
// with the same options the component uses
function formatDate(date: string) {
  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function renderComments(list: ArtPieceComment[] = comments) {
  return render(<Comments comments={list} onAddComment={vi.fn()} />);
}

afterEach(() => {
  vi.restoreAllMocks();
});

test("is a region labeled Comments with a level 2 heading", () => {
  renderComments();

  const region = screen.getByRole("region", { name: "Comments" });
  expect(
    within(region).getByRole("heading", { level: 2, name: "Comments" })
  ).toBeInTheDocument();
});

test("displays the text of every comment, in the order given", () => {
  renderComments();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveTextContent("The light on the wheat");
  expect(items[1]).toHaveTextContent("I love this piece!");
});

test("displays the date and time of every comment", () => {
  renderComments();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  comments.forEach((comment, index) => {
    const time = items[index].querySelector("time");
    expect(time).toHaveAttribute("datetime", comment.date);
    expect(time).toHaveTextContent(formatDate(comment.date));
  });
});

test("does not show the seconds", () => {
  renderComments([comments[1]]);

  expect(screen.getByRole("listitem")).not.toHaveTextContent("47");
});

test("shows two comments with the same text and time as two entries", () => {
  const consoleError = vi.spyOn(console, "error");
  const twin = { text: "Wow", date: "2026-12-17T14:05:47.000Z" };

  renderComments([
    { id: "a", ...twin },
    { id: "b", ...twin },
  ]);

  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(consoleError).not.toHaveBeenCalled();
});

test("says so when there are no comments yet, and still shows the form", () => {
  renderComments([]);

  expect(screen.getByText("No comments yet.")).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "Add comment" })
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
});

test("shows a comment with HTML in it as plain text", () => {
  renderComments([{ id: "c1", text: "<b>hi</b>", date: comments[1].date }]);

  expect(screen.getByText("<b>hi</b>")).toBeInTheDocument();
  expect(
    screen.getByRole("listitem").querySelector("b")
  ).not.toBeInTheDocument();
});
