import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import Navigation from "./Navigation";

function renderNavigation(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Navigation />
    </MemoryRouter>
  );
}

function expectActive(linkName: string) {
  const link = screen.getByRole("link", { name: linkName });
  expect(link).toHaveClass("active");
  expect(link).toHaveAttribute("aria-current", "page");
}

function expectInactive(linkName: string) {
  const link = screen.getByRole("link", { name: linkName });
  expect(link).not.toHaveClass("active");
  expect(link).not.toHaveAttribute("aria-current");
}

test("displays the Spotlight, Gallery and Epoch links in a navigation landmark", () => {
  renderNavigation("/");

  expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Spotlight" })).toHaveAttribute(
    "href",
    "/"
  );
  expect(screen.getByRole("link", { name: "Gallery" })).toHaveAttribute(
    "href",
    "/art-pieces"
  );
  expect(screen.getByRole("link", { name: "Epoch" })).toHaveAttribute(
    "href",
    "/epoch"
  );
});

test("does not render the links as a list", () => {
  renderNavigation("/");

  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});

test("highlights only the Spotlight link on /", () => {
  renderNavigation("/");

  expectActive("Spotlight");
  expectInactive("Gallery");
  expectInactive("Epoch");
});

test("highlights only the Gallery link on /art-pieces", () => {
  renderNavigation("/art-pieces");

  expectActive("Gallery");
  expectInactive("Spotlight");
  expectInactive("Epoch");
});

test("highlights only the Epoch link on /epoch", () => {
  renderNavigation("/epoch");

  expectActive("Epoch");
  expectInactive("Spotlight");
  expectInactive("Gallery");
});

test("keeps only the Epoch link highlighted on a period's detail page", () => {
  renderNavigation("/art-periods/modern-art");

  const epochLink = screen.getByRole("link", { name: "Epoch" });
  expect(epochLink).toHaveClass("active");
  // The detail page is inside the Epoch section, not the Epoch page itself
  expect(epochLink).not.toHaveAttribute("aria-current");
  expectInactive("Spotlight");
  expectInactive("Gallery");
});

test("displays the Favorites link last, after Epoch", () => {
  renderNavigation("/");

  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.textContent)).toEqual([
    "Spotlight",
    "Gallery",
    "Epoch",
    "Favorites",
  ]);
  expect(screen.getByRole("link", { name: "Favorites" })).toHaveAttribute(
    "href",
    "/favorites"
  );
});

test("highlights only the Favorites link on /favorites", () => {
  renderNavigation("/favorites");

  expectActive("Favorites");
  expectInactive("Spotlight");
  expectInactive("Gallery");
  expectInactive("Epoch");
});

test.each(["/", "/art-pieces", "/epoch", "/art-pieces/the-harvesters"])(
  "does not highlight the Favorites link on %s",
  (route) => {
    renderNavigation(route);

    expectInactive("Favorites");
  }
);

test("highlights no link on an unknown route", () => {
  renderNavigation("/does-not-exist");

  expectInactive("Spotlight");
  expectInactive("Gallery");
  expectInactive("Epoch");
});
