import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  type InitialEntry,
} from "react-router";

import BackButton from "./BackButton";

// Shows where the router is, for every route other than the page under test
function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderBackButton(entries: InitialEntry[], label?: string) {
  return render(
    <MemoryRouter initialEntries={entries}>
      <Routes>
        <Route
          path="/page"
          element={<BackButton fallbackTo="/fallback">{label}</BackButton>}
        />
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

test('shows "Back" by default', () => {
  renderBackButton(["/page"]);

  expect(screen.getByRole("button", { name: "Back" })).toHaveAttribute(
    "type",
    "button"
  );
});

test("shows its children as the label", () => {
  renderBackButton(["/page"], "Back to Epoch");

  expect(
    screen.getByRole("button", { name: "Back to Epoch" })
  ).toBeInTheDocument();
});

test("goes back through the history when state.from is set", async () => {
  const user = userEvent.setup();
  renderBackButton([
    "/list?page=2",
    { pathname: "/page", state: { from: "/somewhere-else" } },
  ]);

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent("/list?page=2");
});

test("opens fallbackTo when the page was opened directly", async () => {
  const user = userEvent.setup();
  renderBackButton(["/page"]);

  await user.click(screen.getByRole("button", { name: "Back" }));

  expect(screen.getByTestId("location")).toHaveTextContent(/^\/fallback$/);
});
