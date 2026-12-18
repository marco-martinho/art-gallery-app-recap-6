import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import Comments, { DELETE_WARNING } from "./Comments";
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
  return render(
    <Comments
      comments={list}
      onAddComment={vi.fn()}
      onDeleteComment={vi.fn()}
    />
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(document.documentElement, "clientWidth");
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

// Deleting

function getDeleteButton(comment: ArtPieceComment) {
  return screen.getByRole("button", {
    name: `Delete comment from ${formatDate(comment.date)}`,
  });
}

// The visible card sits in its comment; the button's description is hidden
function getShownWarnings() {
  return within(screen.getByRole("list")).queryAllByText(DELETE_WARNING);
}

// jsdom has no layout: the Comments card's right edge, the comment's right
// edge and the window's width are set here, in px
function mockLayout({
  windowWidth,
  sectionRight = 1000,
  itemRight = 940,
}: {
  windowWidth: number;
  sectionRight?: number;
  itemRight?: number;
}) {
  // An own property over the prototype's getter; removed after each test
  Object.defineProperty(document.documentElement, "clientWidth", {
    configurable: true,
    value: windowWidth,
  });
  const rightEdges: Record<string, number> = {
    SECTION: sectionRight,
    LI: itemRight,
  };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      return { right: rightEdges[this.tagName] ?? 0 } as DOMRect;
    }
  );
}

// Deletes for real, like the app, so focus can be followed after a delete
function DeletingComments({ initial }: { initial: ArtPieceComment[] }) {
  const [list, setList] = useState(initial);
  return (
    <Comments
      comments={list}
      onAddComment={vi.fn()}
      onDeleteComment={(id) =>
        setList((current) => current.filter((comment) => comment.id !== id))
      }
    />
  );
}

const threeComments: ArtPieceComment[] = [
  { id: "c3", text: "Third", date: "2026-12-17T16:00:00.000Z" },
  { id: "c2", text: "Second", date: "2026-12-17T15:00:00.000Z" },
  { id: "c1", text: "First", date: "2026-12-17T14:00:00.000Z" },
];

test("shows one delete button per comment, named with its date", () => {
  renderComments();

  const items = within(screen.getByRole("list")).getAllByRole("listitem");
  comments.forEach((comment, index) => {
    const button = within(items[index]).getByRole("button");
    expect(button).toHaveAccessibleName(
      `Delete comment from ${formatDate(comment.date)}`
    );
    expect(button).toHaveAttribute("type", "button");
  });
});

test("shows no delete button when there are no comments", () => {
  renderComments([]);

  expect(
    screen.queryByRole("button", { name: /delete comment/i })
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
});

test("deletes the clicked comment by its id, also when another has the same text and time", async () => {
  const user = userEvent.setup();
  const onDeleteComment = vi.fn();
  const twin = { text: "Wow", date: "2026-12-17T14:05:47.000Z" };
  render(
    <Comments
      comments={[
        { id: "a", ...twin },
        { id: "b", ...twin },
      ]}
      onAddComment={vi.fn()}
      onDeleteComment={onDeleteComment}
    />
  );

  const items = screen.getAllByRole("listitem");
  await user.click(within(items[1]).getByRole("button"));

  expect(onDeleteComment).toHaveBeenCalledTimes(1);
  expect(onDeleteComment).toHaveBeenCalledWith("b");
});

test("describes every delete button with the warning", () => {
  renderComments();

  comments.forEach((comment) => {
    expect(getDeleteButton(comment)).toHaveAccessibleDescription(
      DELETE_WARNING
    );
  });
});

test("shows the warning only while the pointer is over the delete button", async () => {
  const user = userEvent.setup();
  renderComments();

  expect(getShownWarnings()).toHaveLength(0);

  await user.hover(getDeleteButton(comments[0]));
  const items = screen.getAllByRole("listitem");
  expect(within(items[0]).getByText(DELETE_WARNING)).toBeInTheDocument();
  expect(getShownWarnings()).toHaveLength(1);

  await user.unhover(getDeleteButton(comments[0]));
  expect(getShownWarnings()).toHaveLength(0);
});

test("keeps the warning while the pointer moves from the button to the card", async () => {
  const user = userEvent.setup();
  renderComments();

  await user.hover(getDeleteButton(comments[0]));
  const card = within(screen.getAllByRole("listitem")[0]).getByText(
    DELETE_WARNING
  );
  await user.hover(screen.getByText("The light on the wheat"));
  await user.hover(card);
  expect(card).toBeInTheDocument();

  // Leaving the comment and its card ends it
  await user.hover(screen.getByText("I love this piece!"));
  expect(getShownWarnings()).toHaveLength(0);
});

test("shows the warning on keyboard focus and hides it on blur and Escape", async () => {
  const user = userEvent.setup();
  renderComments();
  const items = screen.getAllByRole("listitem");

  await user.tab();
  expect(getDeleteButton(comments[0])).toHaveFocus();
  expect(within(items[0]).getByText(DELETE_WARNING)).toBeInTheDocument();

  await user.tab();
  expect(getDeleteButton(comments[1])).toHaveFocus();
  expect(within(items[0]).queryByText(DELETE_WARNING)).not.toBeInTheDocument();
  expect(within(items[1]).getByText(DELETE_WARNING)).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(getShownWarnings()).toHaveLength(0);
  expect(getDeleteButton(comments[1])).toHaveFocus();
});

test("closes a hover warning with Escape", async () => {
  const user = userEvent.setup();
  renderComments();

  await user.hover(getDeleteButton(comments[0]));
  await user.keyboard("{Escape}");

  expect(getShownWarnings()).toHaveLength(0);
});

test("deletes on a tap without showing the warning", async () => {
  const user = userEvent.setup();
  const onDeleteComment = vi.fn();
  render(
    <Comments
      comments={comments}
      onAddComment={vi.fn()}
      onDeleteComment={onDeleteComment}
    />
  );

  await user.pointer({
    keys: "[TouchA]",
    target: getDeleteButton(comments[0]),
  });

  expect(onDeleteComment).toHaveBeenCalledWith("c2");
  expect(getShownWarnings()).toHaveLength(0);
});

test("shows no warning when a click focuses the button", async () => {
  const user = userEvent.setup();
  renderComments();

  await user.click(getDeleteButton(comments[0]));
  await user.unhover(getDeleteButton(comments[0]));

  expect(getDeleteButton(comments[0])).toHaveFocus();
  expect(getShownWarnings()).toHaveLength(0);
});

test("places the warning right of the Comments card where it fits", async () => {
  const user = userEvent.setup();
  mockLayout({ windowWidth: 1600 });
  renderComments();

  await user.hover(getDeleteButton(comments[0]));

  const card = within(screen.getAllByRole("listitem")[0]).getByText(
    DELETE_WARNING
  );
  expect(card).toHaveClass("comment__warning--side");
  // From the comment's right edge (940) to the card's (1000)
  expect(card.style.getPropertyValue("--warning-offset")).toBe("60px");
});

test("places the warning below the comment, after its date, where the side has no room", async () => {
  const user = userEvent.setup();
  // 1000 to 1240: 240px free, less than gap, card and margin (280px)
  mockLayout({ windowWidth: 1240 });
  renderComments();

  await user.hover(getDeleteButton(comments[0]));

  const item = screen.getAllByRole("listitem")[0];
  const card = within(item).getByText(DELETE_WARNING);
  expect(card).toHaveClass("comment__warning--below");
  expect(
    item.querySelector("time")!.compareDocumentPosition(card) &
      Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy();
});

test("moves a shown warning when the window is resized", async () => {
  const user = userEvent.setup();
  mockLayout({ windowWidth: 1600 });
  renderComments();
  await user.hover(getDeleteButton(comments[0]));
  expect(
    within(screen.getAllByRole("listitem")[0]).getByText(DELETE_WARNING)
  ).toHaveClass("comment__warning--side");

  mockLayout({ windowWidth: 1100 });
  act(() => {
    window.dispatchEvent(new Event("resize"));
  });

  expect(
    within(screen.getAllByRole("listitem")[0]).getByText(DELETE_WARNING)
  ).toHaveClass("comment__warning--below");
});

test("moves focus to the next comment's button, then the previous one's, then the heading", async () => {
  const user = userEvent.setup();
  render(<DeletingComments initial={threeComments} />);

  // The middle comment: focus goes to the next one
  getDeleteButton(threeComments[1]).focus();
  await user.keyboard("{Enter}");
  expect(screen.queryByText("Second")).not.toBeInTheDocument();
  expect(getDeleteButton(threeComments[2])).toHaveFocus();

  // The last comment: focus goes to the previous one
  await user.keyboard("{Enter}");
  expect(screen.queryByText("First")).not.toBeInTheDocument();
  expect(getDeleteButton(threeComments[0])).toHaveFocus();

  // The only comment: focus goes to the heading
  await user.keyboard("{Enter}");
  expect(screen.getByText("No comments yet.")).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { level: 2, name: "Comments" })
  ).toHaveFocus();
});
