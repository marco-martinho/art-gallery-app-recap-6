import { render, screen, within } from "@testing-library/react";

import ColorPalette from "./ColorPalette";

// Wheat Field with Cypresses, in the API's order
const colors = ["#37412E", "#8D7332", "#838665", "#718F98", "#9DA59E"];

function getPaletteItems() {
  return within(
    screen.getByRole("list", { name: "Color palette" })
  ).getAllByRole("listitem");
}

afterEach(() => {
  vi.restoreAllMocks();
});

test("displays a list named Color palette with one item per color", () => {
  render(<ColorPalette colors={colors} />);

  expect(getPaletteItems()).toHaveLength(5);
});

test("displays the colors in the order given, without sorting them", () => {
  render(<ColorPalette colors={colors} />);

  expect(getPaletteItems().map((item) => item.textContent)).toEqual(colors);
});

test("displays each color as a filled circle", () => {
  render(<ColorPalette colors={colors} />);

  const swatches = getPaletteItems().map((item) =>
    item.querySelector(".color-palette__swatch")
  );
  swatches.forEach((swatch, index) => {
    expect(swatch).toHaveStyle({ backgroundColor: colors[index] });
  });
});

test("displays the hex code of each color", () => {
  render(<ColorPalette colors={colors} />);

  colors.forEach((color) => {
    expect(screen.getByText(color)).toBeInTheDocument();
  });
});

test("displays a color listed twice twice, without a duplicate key warning", () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

  render(<ColorPalette colors={["#37412E", "#8D7332", "#37412E"]} />);

  expect(getPaletteItems().map((item) => item.textContent)).toEqual([
    "#37412E",
    "#8D7332",
    "#37412E",
  ]);
  expect(consoleError).not.toHaveBeenCalled();
});

test("displays nothing for an empty list of colors", () => {
  render(<ColorPalette colors={[]} />);

  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});
