import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import PaginatedArtPieces from "./PaginatedArtPieces";
import type { ArtPiece } from "../../types";

function createArtPieces(count: number): ArtPiece[] {
  return Array.from({ length: count }, (_, index) => ({
    slug: `art-piece-${index + 1}`,
    name: `Art piece ${index + 1}`,
    artist: "An artist",
    imageSource: `https://example.com/art-piece-${index + 1}.jpg`,
    year: "1889",
  }));
}

function getTitles() {
  return within(screen.getByRole("list"))
    .getAllByRole("heading")
    .map((heading) => heading.textContent);
}

function titles(from: number, to: number) {
  return Array.from(
    { length: to - from + 1 },
    (_, index) => `Art piece ${from + index}`
  );
}

test("shows every art piece and no page buttons for 24 art pieces", () => {
  render(
    <PaginatedArtPieces artPieces={createArtPieces(24)} label="Gallery" />
  );

  expect(getTitles()).toEqual(titles(1, 24));
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});

test("shows the first 24 art pieces and a next button above and below them", () => {
  render(
    <PaginatedArtPieces artPieces={createArtPieces(25)} label="Gallery" />
  );

  expect(getTitles()).toEqual(titles(1, 24));
  expect(screen.getAllByRole("button", { name: "Next page" })).toHaveLength(2);
  expect(
    screen.queryByRole("button", { name: "Previous page" })
  ).not.toBeInTheDocument();
});

test("labels the page buttons >> and << and groups them in navigations", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces artPieces={createArtPieces(30)} label="Gallery" />
  );

  const [topPages, bottomPages] = screen.getAllByRole("navigation", {
    name: "Gallery pages",
  });
  expect(
    within(topPages).getByRole("button", { name: "Next page" })
  ).toHaveTextContent(">>");

  await user.click(
    within(bottomPages).getByRole("button", { name: "Next page" })
  );

  expect(
    within(screen.getAllByRole("navigation")[0]).getByRole("button", {
      name: "Previous page",
    })
  ).toHaveTextContent("<<");
});

test("places one group of page buttons above the list and one below it", () => {
  render(
    <PaginatedArtPieces artPieces={createArtPieces(30)} label="Gallery" />
  );

  const [topPages, bottomPages] = screen.getAllByRole("navigation");
  const list = screen.getByRole("list");

  expect(
    topPages.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING
  ).toBeTruthy();
  expect(
    bottomPages.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_PRECEDING
  ).toBeTruthy();
});

test("shows the next group of art pieces when >> is clicked", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces artPieces={createArtPieces(30)} label="Gallery" />
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(titles(25, 30));
  expect(
    screen.queryByRole("button", { name: "Next page" })
  ).not.toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: "Previous page" })).toHaveLength(
    2
  );
});

test("goes back to the previous group when << is clicked", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces artPieces={createArtPieces(30)} label="Gallery" />
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[1]);
  await user.click(screen.getAllByRole("button", { name: "Previous page" })[1]);

  expect(getTitles()).toEqual(titles(1, 24));
});

test("shows both buttons on a page in the middle", async () => {
  const user = userEvent.setup();
  render(
    <PaginatedArtPieces artPieces={createArtPieces(49)} label="Gallery" />
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(titles(25, 48));
  expect(screen.getAllByRole("button", { name: "Next page" })).toHaveLength(2);
  expect(screen.getAllByRole("button", { name: "Previous page" })).toHaveLength(
    2
  );

  await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);

  expect(getTitles()).toEqual(["Art piece 49"]);
});

test("brings the start of the new group into view after a page change", async () => {
  const user = userEvent.setup();
  // jsdom does not implement scrolling, so the browser API is stubbed
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;

  try {
    render(
      <PaginatedArtPieces artPieces={createArtPieces(30)} label="Gallery" />
    );

    await user.click(screen.getAllByRole("button", { name: "Next page" })[1]);

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getAllByRole("navigation")[0].parentElement
    );
  } finally {
    // @ts-expect-error -- restore jsdom's original (missing) implementation
    delete Element.prototype.scrollIntoView;
  }
});
