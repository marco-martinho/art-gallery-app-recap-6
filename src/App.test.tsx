import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { SWRConfig } from "swr";

import App from "./App";
import type { ArtPiece } from "./types";

const API_URL = "https://example-apis.vercel.app/api/art";

const artPieces: ArtPiece[] = [
  {
    slug: "the-harvesters",
    name: "The Harvesters",
    artist: "Pieter Bruegel the Elder",
    imageSource: "https://example.com/the-harvesters.jpg",
  },
  {
    slug: "rough-waves",
    name: "Rough Waves",
    artist: "Ogata Kōrin",
    imageSource: "https://example.com/rough-waves.jpg",
  },
];

function mockFetchSuccess() {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => artPieces,
  } as Response);
}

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
