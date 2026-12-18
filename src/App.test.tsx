import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { SWRConfig } from "swr";

import App from "./App";
import type { ArtPiece, ArtPieceInfo } from "./types";
import { ART_PIECES_INFO_STORAGE_KEY } from "./utils/artPiecesInfoStorage";

const API_URL = "https://example-apis.vercel.app/api/art";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
    year: "1565",
    genre: "Landscape Painting",
  },
  {
    slug: "rough-waves",
    name: "Rough Waves",
    artist: "Ogata Kōrin",
    imageSource: "https://example.com/rough-waves.jpg",
    year: "ca. 1704",
    genre: "Japanese Screen Painting",
  },
];

function mockFetchSuccess(data: ArtPiece[] = artPieces) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => data,
  } as Response);
}

// 30 art pieces from one year: two pages of the Gallery and of their period
function createArtPieces(year: string): ArtPiece[] {
  return Array.from({ length: 30 }, (_, index) => ({
    slug: `art-piece-${index + 1}`,
    name: `Art piece ${index + 1}`,
    artist: "An artist",
    imageSource: `https://example.com/art-piece-${index + 1}.jpg`,
    year,
    genre: "Painting",
  }));
}

function getListTitles() {
  return within(screen.getByRole("list"))
    .getAllByRole("heading")
    .map((heading) => heading.textContent);
}

const SECOND_PAGE_TITLES = Array.from(
  { length: 6 },
  (_, index) => `Art piece ${25 + index}`
);

function renderApp(route: string) {
  return render(
    <SWRConfig
      value={{
        provider: () => new Map(),
        dedupingInterval: 0,
        shouldRetryOnError: false,
      }}
    >
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </SWRConfig>
  );
}

beforeEach(() => {
  // Favorites and comments are saved: every test starts without saved data
  localStorage.clear();
  // jsdom does not implement scrolling; the details page scrolls to the top
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("displays all art pieces on the route /art-pieces", async () => {
  const fetchSpy = mockFetchSuccess();

  renderApp("/art-pieces");

  const list = await screen.findByRole("list");
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  expect(
    within(list).getByRole("heading", { name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(
    within(list).getByRole("heading", { name: "Rough Waves" })
  ).toBeInTheDocument();
  expect(fetchSpy).toHaveBeenCalledTimes(1);
  expect(fetchSpy).toHaveBeenCalledWith(API_URL);
});

test("displays a random spotlight art piece on the route /", async () => {
  mockFetchSuccess();
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderApp("/");

  expect(
    await screen.findByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toHaveAttribute("src", "https://example.com/rough-waves.jpg");
  expect(screen.getByText("Ogata Kōrin")).toBeInTheDocument();
});

test("displays a loading state while the art pieces are being fetched", () => {
  vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));

  renderApp("/art-pieces");

  expect(screen.getByRole("status")).toHaveTextContent(
    "Loading the collection…"
  );
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("displays an error state when the art pieces cannot be fetched", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({}),
  } as Response);

  renderApp("/art-pieces");

  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("does not display the gallery list on other routes", async () => {
  mockFetchSuccess();

  renderApp("/");

  expect(await screen.findByRole("banner")).toBeInTheDocument();
  await vi.waitFor(() =>
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  );
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test.each([
  { route: "/", pageText: "Spotlight" },
  { route: "/art-pieces", pageText: "Gallery" },
  { route: "/epoch", pageText: "Epoch" },
  { route: "/art-periods/modern-art", pageText: "Modern Art (XIX)" },
  { route: "/art-pieces/the-harvesters", pageText: "The Harvesters" },
  { route: "/favorites", pageText: "Favorites" },
  { route: "/does-not-exist", pageText: "Page not found" },
])("renders exactly one navigation on $route", async ({ route, pageText }) => {
  mockFetchSuccess();

  renderApp(route);

  // Wait until the page itself is shown, not only the loading state
  expect(
    await screen.findByText(pageText, { selector: "h1, p" })
  ).toBeInTheDocument();
  expect(screen.getAllByRole("navigation")).toHaveLength(1);
});

test("shows the Gallery and the Spotlight page when their links are clicked", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/");
  await screen.findByRole("heading", { level: 1, name: "Spotlight" });

  await user.click(screen.getByRole("link", { name: "Gallery" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Gallery" })
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Gallery" })).toHaveClass("active");

  await user.click(screen.getByRole("link", { name: "Spotlight" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Spotlight" })).toHaveClass("active");
  expect(screen.getByRole("link", { name: "Gallery" })).not.toHaveClass(
    "active"
  );
});

test("shows the Epoch page when the Epoch link is clicked", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/");
  await screen.findByRole("heading", { level: 1, name: "Spotlight" });

  await user.click(screen.getByRole("link", { name: "Epoch" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Epoch" })
  ).toBeInTheDocument();
});

test("displays the art pieces of a period on the route /art-periods/:period", async () => {
  mockFetchSuccess();

  renderApp("/art-periods/early-modern-art");

  expect(
    await screen.findByRole("heading", {
      level: 1,
      name: "Early Modern Art (XVIII)",
    })
  ).toBeInTheDocument();
  expect(
    within(screen.getByRole("list")).getByRole("heading", {
      name: "Rough Waves",
    })
  ).toBeInTheDocument();
});

test("displays a Page not found message for an unknown URL", async () => {
  mockFetchSuccess();

  renderApp("/does-not-exist");

  expect(await screen.findByText("Page not found")).toBeInTheDocument();
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

test("displays the navigation while the art pieces are being fetched", () => {
  vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));

  renderApp("/art-pieces");

  expect(screen.getByRole("status")).toBeInTheDocument();
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

test("displays the navigation when the art pieces cannot be fetched", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: false,
    status: 500,
    json: async () => ({}),
  } as Response);

  renderApp("/art-pieces");

  expect(await screen.findByRole("alert")).toBeInTheDocument();
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

test("displays the Art Gallery logo in the header on every page", () => {
  vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));

  renderApp("/does-not-exist");

  const logo = within(screen.getByRole("banner")).getByRole("img", {
    name: "Art Gallery",
  });
  expect(logo).toHaveAttribute("src", "/font2.png");
  // The intrinsic size lets the browser keep the logo's proportions
  expect(logo).toHaveAttribute("width", "1538");
  expect(logo).toHaveAttribute("height", "225");
});

// Not scoped to the banner: the pages' own <header>s count as banners too
function getLogoLink() {
  return screen.getByRole("link", { name: "Art Gallery" });
}

test("links the Art Gallery logo to the Spotlight page", () => {
  vi.spyOn(globalThis, "fetch").mockReturnValue(new Promise(() => {}));

  renderApp("/art-pieces");

  const link = getLogoLink();
  expect(link).toHaveAttribute("href", "/");
  expect(link).toContainElement(
    screen.getByRole("img", { name: "Art Gallery" })
  );
});

test.each([
  { route: "/art-pieces", pageText: "Gallery" },
  { route: "/epoch", pageText: "Epoch" },
  { route: "/favorites", pageText: "Favorites" },
  { route: "/art-pieces/the-harvesters", pageText: "The Harvesters" },
  { route: "/does-not-exist", pageText: "Page not found" },
])(
  "shows the Spotlight page when the logo is clicked on $route",
  async ({ route, pageText }) => {
    const user = userEvent.setup();
    mockFetchSuccess();

    renderApp(route);
    await screen.findByText(pageText, { selector: "h1, p" });
    await user.click(getLogoLink());

    expect(
      screen.getByRole("heading", { level: 1, name: "Spotlight" })
    ).toBeInTheDocument();
  }
);

test("picks a new random art piece when the logo is clicked on the Spotlight", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderApp("/");
  expect(
    await screen.findByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toBeInTheDocument();

  randomSpy.mockReturnValue(0);
  await user.click(getLogoLink());

  expect(
    screen.getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toBeInTheDocument();
});

test("picks a new random art piece, not the remembered one, when the logo is clicked on another page", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderApp("/");
  await screen.findByRole("img", { name: "Rough Waves by Ogata Kōrin" });
  await user.click(screen.getByRole("link", { name: "Gallery" }));
  await screen.findByRole("heading", { level: 1, name: "Gallery" });

  // The Spotlight link would bring back Rough Waves; the logo picks anew
  randomSpy.mockReturnValue(0);
  await user.click(getLogoLink());

  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toBeInTheDocument();
});

test("still shows the empty message when the logo is clicked with an empty collection", async () => {
  const user = userEvent.setup();
  mockFetchSuccess([]);

  renderApp("/");
  await screen.findByText("The collection is empty.");
  await user.click(getLogoLink());

  expect(screen.getByText("The collection is empty.")).toBeInTheDocument();
});

test("displays the details of an art piece on the route /art-pieces/:slug", async () => {
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");

  expect(screen.getByRole("status")).toHaveTextContent(
    "Loading the collection…"
  );
  expect(
    await screen.findByRole("heading", { level: 1, name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", {
      name: "The Harvesters by Pieter Bruegel the Elder",
    })
  ).toBeInTheDocument();
  expect(screen.getByText("Landscape Painting")).toBeInTheDocument();
});

test("displays a message for an unknown art piece, with the navigation", async () => {
  mockFetchSuccess();

  renderApp("/art-pieces/unknown");

  expect(await screen.findByText("Art piece not found")).toBeInTheDocument();
  expect(screen.getByRole("navigation")).toBeInTheDocument();
});

test.each([
  {
    list: "the Gallery",
    route: "/art-pieces",
    year: "1565",
    listTitle: "Gallery",
  },
  {
    list: "a period page",
    route: "/art-periods/modern-art",
    year: "1850",
    listTitle: "Modern Art (XIX)",
  },
])(
  "goes from page 2 of $list to an art piece and back to page 2",
  async ({ route, year, listTitle }) => {
    const user = userEvent.setup();
    mockFetchSuccess(createArtPieces(year));

    renderApp(route);
    await screen.findByRole("heading", { level: 1, name: listTitle });
    await user.click(screen.getAllByRole("button", { name: "Next page" })[0]);
    expect(getListTitles()).toEqual(SECOND_PAGE_TITLES);

    await user.click(screen.getByRole("heading", { name: "Art piece 26" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Art piece 26" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(
      screen.getByRole("heading", { level: 1, name: listTitle })
    ).toBeInTheDocument();
    expect(getListTitles()).toEqual(SECOND_PAGE_TITLES);
  }
);

function getFavoriteButton(name: string) {
  return screen.getByRole("button", { name: `Favorite ${name}` });
}

test("keeps a favorite marked from the Gallery to the details page and back", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await screen.findByRole("heading", { level: 1, name: "Gallery" });

  await user.click(getFavoriteButton("The Harvesters"));
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  // Only the clicked art piece changes
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(screen.getByRole("heading", { name: "The Harvesters" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "The Harvesters" })
  ).toBeInTheDocument();
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "true"
  );

  // Removed on the details page, it is no favorite in the Gallery either
  await user.click(getFavoriteButton("The Harvesters"));
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Gallery" })
  ).toBeInTheDocument();
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );
});

test("shows a favorite marked on the Spotlight in the Gallery and on its period page", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();
  vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderApp("/");
  await screen.findByRole("img", { name: "Rough Waves by Ogata Kōrin" });

  await user.click(getFavoriteButton("Rough Waves"));
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  // The spotlight keeps its art piece
  expect(
    screen.getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toBeInTheDocument();

  await user.click(screen.getByRole("link", { name: "Gallery" }));
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(screen.getByRole("link", { name: "Epoch" }));
  await user.click(screen.getByRole("link", { name: /Early Modern Art/ }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Early Modern Art (XVIII)" })
  ).toBeInTheDocument();
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("goes from the Spotlight to its art piece and back to the same piece", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();
  const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.99);

  renderApp("/");
  await user.click(
    await screen.findByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  );
  expect(
    screen.getByRole("heading", { level: 1, name: "Rough Waves" })
  ).toBeInTheDocument();

  // A new random pick would now choose The Harvesters
  randomSpy.mockReturnValue(0);
  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(
    screen.getByRole("heading", { level: 1, name: "Spotlight" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "Rough Waves by Ogata Kōrin" })
  ).toBeInTheDocument();
});

test("goes from Epoch to a period, an art piece, back to the period and back to Epoch", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/epoch");
  await user.click(
    await screen.findByRole("link", { name: /Early Modern Art/ })
  );
  expect(
    screen.getByRole("heading", { level: 1, name: "Early Modern Art (XVIII)" })
  ).toBeInTheDocument();

  await user.click(screen.getByRole("heading", { name: "Rough Waves" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Rough Waves" })
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Early Modern Art (XVIII)" })
  ).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Epoch" })
  ).toBeInTheDocument();
});

// A third art piece, so the Favorites page can leave one out
const threeArtPieces: ArtPiece[] = [
  ...artPieces,
  {
    slug: "starry-night",
    name: "The Starry Night",
    artist: "Vincent van Gogh",
    imageSource: "https://example.com/starry-night.jpg",
    year: "1889",
    genre: "Landscape Painting",
  },
];

// The favorites start empty: mark them in the Gallery, then open Favorites
async function markInGalleryAndOpenFavorites(
  user: ReturnType<typeof userEvent.setup>,
  names: string[]
) {
  await screen.findByRole("heading", { level: 1, name: "Gallery" });
  for (const name of names) {
    await user.click(getFavoriteButton(name));
  }
  await user.click(screen.getByRole("link", { name: "Favorites" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
}

test("shows the art pieces marked in the Gallery on the Favorites page", async () => {
  const user = userEvent.setup();
  mockFetchSuccess(threeArtPieces);

  renderApp("/art-pieces");
  await markInGalleryAndOpenFavorites(user, [
    "The Starry Night",
    "The Harvesters",
  ]);

  expect(screen.getByRole("link", { name: "Favorites" })).toHaveClass("active");
  expect(getListTitles()).toEqual(["The Harvesters", "The Starry Night"]);
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(getFavoriteButton("The Starry Night")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("removes an art piece from the Favorites page when it is unmarked there", async () => {
  const user = userEvent.setup();
  mockFetchSuccess(threeArtPieces);

  renderApp("/art-pieces");
  await markInGalleryAndOpenFavorites(user, ["The Harvesters", "Rough Waves"]);

  await user.click(getFavoriteButton("The Harvesters"));
  expect(getListTitles()).toEqual(["Rough Waves"]);

  await user.click(getFavoriteButton("Rough Waves"));
  expect(screen.getByText("No favorites yet.")).toBeInTheDocument();
  expect(screen.queryByRole("list")).not.toBeInTheDocument();

  // Unmarked on Favorites, they are no favorites in the Gallery either
  await user.click(screen.getByRole("link", { name: "Gallery" }));
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "false"
  );
});

test("goes from Favorites to an art piece and back to Favorites", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await markInGalleryAndOpenFavorites(user, ["Rough Waves"]);

  await user.click(screen.getByRole("heading", { name: "Rough Waves" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Rough Waves" })
  ).toBeInTheDocument();
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "true"
  );

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
  expect(getListTitles()).toEqual(["Rough Waves"]);
});

test("leaves out an art piece unmarked on its details page after Back to Favorites", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await markInGalleryAndOpenFavorites(user, ["The Harvesters", "Rough Waves"]);

  await user.click(screen.getByRole("heading", { name: "Rough Waves" }));
  await user.click(getFavoriteButton("Rough Waves"));
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(screen.getByRole("button", { name: "Back" }));
  expect(
    screen.getByRole("heading", { level: 1, name: "Favorites" })
  ).toBeInTheDocument();
  expect(getListTitles()).toEqual(["The Harvesters"]);
});

// The comment tests set the clock; only Date is faked, so user-event's
// timers keep running
afterEach(() => {
  vi.useRealTimers();
});

function setClock(isoDate: string) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(isoDate));
}

// The format the details page shows, in the test's own locale and time zone
function formatCommentDate(isoDate: string) {
  return new Date(isoDate).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getCommentsRegion() {
  return screen.getByRole("region", { name: "Comments" });
}

function getCommentTexts() {
  return within(getCommentsRegion())
    .getAllByRole("listitem")
    .map((item) => item.querySelector("p")?.textContent);
}

async function writeComment(
  user: ReturnType<typeof userEvent.setup>,
  text: string
) {
  const field = screen.getByRole("textbox", { name: "Add comment" });
  if (text) {
    await user.type(field, text);
  }
  await user.click(screen.getByRole("button", { name: "Send" }));
}

test("adds a comment on the details page, with its date and time", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });
  expect(
    within(getCommentsRegion()).getByText("No comments yet.")
  ).toBeInTheDocument();

  setClock("2026-12-17T14:05:00.000Z");
  await writeComment(user, "Golden fields");

  const item = within(getCommentsRegion()).getByRole("listitem");
  expect(item).toHaveTextContent("Golden fields");
  const time = item.querySelector("time");
  expect(time).toHaveAttribute("datetime", "2026-12-17T14:05:00.000Z");
  expect(time).toHaveTextContent(formatCommentDate("2026-12-17T14:05:00.000Z"));
  expect(screen.getByRole("textbox", { name: "Add comment" })).toHaveValue("");
  expect(screen.getByRole("status")).toHaveTextContent("Comment added");
});

test("keeps the comments of each art piece apart, also after going back", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await user.click(
    await screen.findByRole("heading", { name: "The Harvesters" })
  );
  await writeComment(user, "Golden fields");
  await user.click(screen.getByRole("button", { name: "Back" }));

  await user.click(screen.getByRole("heading", { name: "Rough Waves" }));
  expect(
    within(getCommentsRegion()).getByText("No comments yet.")
  ).toBeInTheDocument();
  await writeComment(user, "Wild water");
  expect(getCommentTexts()).toEqual(["Wild water"]);
  await user.click(screen.getByRole("button", { name: "Back" }));

  await user.click(screen.getByRole("heading", { name: "The Harvesters" }));
  expect(getCommentTexts()).toEqual(["Golden fields"]);
});

test("shows the newest comment first", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  setClock("2026-12-17T14:05:00.000Z");
  await writeComment(user, "First thought");
  vi.setSystemTime(new Date("2026-12-17T14:12:00.000Z"));
  await writeComment(user, "Second thought");

  expect(getCommentTexts()).toEqual(["Second thought", "First thought"]);
});

test("keeps two comments with the same text and time as two entries", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  setClock("2026-12-17T14:05:00.000Z");
  await writeComment(user, "Wow");
  await writeComment(user, "Wow");

  expect(getCommentTexts()).toEqual(["Wow", "Wow"]);
});

test.each([
  { content: "an empty comment", text: "" },
  { content: "a comment of only spaces", text: "   " },
])("does not add $content and shows a message", async ({ text }) => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  await writeComment(user, text);

  expect(
    within(getCommentsRegion()).getByText("No comments yet.")
  ).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Please write a comment first."
  );

  await user.type(screen.getByRole("textbox", { name: "Add comment" }), "G");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("commenting does not mark a favorite, and toggling one keeps the comments", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  await writeComment(user, "Golden fields");
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(getFavoriteButton("The Harvesters"));
  await user.click(getFavoriteButton("The Harvesters"));
  expect(getCommentTexts()).toEqual(["Golden fields"]);

  await user.click(screen.getByRole("link", { name: "Favorites" }));
  expect(screen.getByText("No favorites yet.")).toBeInTheDocument();
});

function getStoredArtPiecesInfo(): unknown {
  return JSON.parse(
    localStorage.getItem(ART_PIECES_INFO_STORAGE_KEY) ?? "null"
  );
}

test("saves a favorite marked in the Gallery in the browser storage", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await screen.findByRole("heading", { level: 1, name: "Gallery" });
  await user.click(getFavoriteButton("The Harvesters"));

  expect(getStoredArtPiecesInfo()).toEqual([
    { slug: "the-harvesters", isFavorite: true },
  ]);
});

// A new render with a new SWR cache is what a browser reload does: the art
// pieces are fetched again and only the saved information is kept
test("keeps a favorite after a reload", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  const { unmount } = renderApp("/art-pieces");
  await screen.findByRole("heading", { level: 1, name: "Gallery" });
  await user.click(getFavoriteButton("The Harvesters"));
  unmount();

  renderApp("/favorites");
  await screen.findByRole("heading", { level: 1, name: "Favorites" });

  expect(getListTitles()).toEqual(["The Harvesters"]);
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
});

test("keeps a comment after a reload", async () => {
  const user = userEvent.setup();
  mockFetchSuccess();

  const { unmount } = renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });
  setClock("2026-12-17T14:05:00.000Z");
  await writeComment(user, "Golden fields");
  unmount();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  const item = within(getCommentsRegion()).getByRole("listitem");
  expect(item).toHaveTextContent("Golden fields");
  expect(item.querySelector("time")).toHaveAttribute(
    "datetime",
    "2026-12-17T14:05:00.000Z"
  );
});

test("shows favorites and comments saved before the app starts", async () => {
  const saved: ArtPieceInfo[] = [
    {
      slug: "the-harvesters",
      isFavorite: true,
      comments: [
        {
          id: "c1",
          text: "Golden fields",
          date: "2026-12-17T14:05:00.000Z",
        },
      ],
    },
  ];
  localStorage.setItem(ART_PIECES_INFO_STORAGE_KEY, JSON.stringify(saved));
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(getCommentTexts()).toEqual(["Golden fields"]);
});

test("works without saved data", async () => {
  mockFetchSuccess();

  renderApp("/art-pieces");
  await screen.findByRole("heading", { level: 1, name: "Gallery" });

  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );
  expect(getFavoriteButton("Rough Waves")).toHaveAttribute(
    "aria-pressed",
    "false"
  );
});

test("works with malformed saved data and replaces it on the first change", async () => {
  const user = userEvent.setup();
  localStorage.setItem(ART_PIECES_INFO_STORAGE_KEY, "{not json");
  mockFetchSuccess();

  renderApp("/art-pieces");
  await screen.findByRole("heading", { level: 1, name: "Gallery" });
  expect(getFavoriteButton("The Harvesters")).toHaveAttribute(
    "aria-pressed",
    "false"
  );

  await user.click(getFavoriteButton("The Harvesters"));

  expect(getStoredArtPiecesInfo()).toEqual([
    { slug: "the-harvesters", isFavorite: true },
  ]);
});

// Deleting comments: saved comments, so no comment has to be written first

const harvestersComments = [
  { id: "c3", text: "Third look", date: "2026-12-17T16:00:00.000Z" },
  { id: "c2", text: "Second look", date: "2026-12-17T15:00:00.000Z" },
  { id: "c1", text: "First look", date: "2026-12-17T14:00:00.000Z" },
];

const wavesComment = {
  id: "w1",
  text: "Wild water",
  date: "2026-12-17T14:00:00.000Z",
};

function saveComments() {
  const saved: ArtPieceInfo[] = [
    { slug: "the-harvesters", isFavorite: true, comments: harvestersComments },
    { slug: "rough-waves", isFavorite: false, comments: [wavesComment] },
  ];
  localStorage.setItem(ART_PIECES_INFO_STORAGE_KEY, JSON.stringify(saved));
}

function getDeleteButton(isoDate: string) {
  return within(getCommentsRegion()).getByRole("button", {
    name: `Delete comment from ${formatCommentDate(isoDate)}`,
  });
}

test("deletes only the chosen comment and saves the change", async () => {
  const user = userEvent.setup();
  saveComments();
  mockFetchSuccess();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });
  await user.click(getDeleteButton("2026-12-17T15:00:00.000Z"));

  expect(getCommentTexts()).toEqual(["Third look", "First look"]);
  expect(getStoredArtPiecesInfo()).toEqual([
    {
      slug: "the-harvesters",
      isFavorite: true,
      comments: [harvestersComments[0], harvestersComments[2]],
    },
    { slug: "rough-waves", isFavorite: false, comments: [wavesComment] },
  ]);
});

test("keeps a deleted comment deleted after a reload", async () => {
  const user = userEvent.setup();
  saveComments();
  mockFetchSuccess();

  const { unmount } = renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });
  await user.click(getDeleteButton("2026-12-17T16:00:00.000Z"));
  unmount();

  renderApp("/art-pieces/the-harvesters");
  await screen.findByRole("heading", { level: 1, name: "The Harvesters" });

  expect(getCommentTexts()).toEqual(["Second look", "First look"]);
});

test("leaves the comments of other art pieces when one is deleted", async () => {
  const user = userEvent.setup();
  saveComments();
  mockFetchSuccess();

  renderApp("/art-pieces");
  await user.click(
    await screen.findByRole("heading", { name: "The Harvesters" })
  );
  await user.click(getDeleteButton("2026-12-17T14:00:00.000Z"));
  await user.click(screen.getByRole("button", { name: "Back" }));

  await user.click(screen.getByRole("heading", { name: "Rough Waves" }));
  expect(getCommentTexts()).toEqual(["Wild water"]);
});

test("still shows the empty message and adds comments after the last one is deleted", async () => {
  const user = userEvent.setup();
  saveComments();
  mockFetchSuccess();

  renderApp("/art-pieces/rough-waves");
  await screen.findByRole("heading", { level: 1, name: "Rough Waves" });
  await user.click(getDeleteButton(wavesComment.date));

  expect(
    within(getCommentsRegion()).getByText("No comments yet.")
  ).toBeInTheDocument();
  expect(
    within(getCommentsRegion()).queryByRole("button", {
      name: /^Delete comment from/,
    })
  ).not.toBeInTheDocument();

  await writeComment(user, "Calm again");
  expect(getCommentTexts()).toEqual(["Calm again"]);
});
