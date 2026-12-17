import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import FavoriteButton from "./FavoriteButton";

test("is a button named after the art piece", () => {
  render(
    <FavoriteButton
      isFavorite={false}
      onToggleFavorite={vi.fn()}
      artPieceName="The Harvesters"
    />
  );

  expect(
    screen.getByRole("button", { name: "Favorite The Harvesters" })
  ).toBeInTheDocument();
});

test.each([
  { isFavorite: false, pressed: "false" },
  { isFavorite: true, pressed: "true" },
])(
  "is pressed only for a favorite (isFavorite: $isFavorite)",
  ({ isFavorite, pressed }) => {
    render(
      <FavoriteButton
        isFavorite={isFavorite}
        onToggleFavorite={vi.fn()}
        artPieceName="The Harvesters"
      />
    );

    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", pressed);
  }
);

test("keeps its name in both states, so only the pressed state changes", () => {
  const { rerender } = render(
    <FavoriteButton
      isFavorite={false}
      onToggleFavorite={vi.fn()}
      artPieceName="The Harvesters"
    />
  );

  rerender(
    <FavoriteButton
      isFavorite={true}
      onToggleFavorite={vi.fn()}
      artPieceName="The Harvesters"
    />
  );

  expect(
    screen.getByRole("button", {
      name: "Favorite The Harvesters",
      pressed: true,
    })
  ).toBeInTheDocument();
});

test("calls onToggleFavorite once when clicked", async () => {
  const user = userEvent.setup();
  const onToggleFavorite = vi.fn();
  render(
    <FavoriteButton
      isFavorite={false}
      onToggleFavorite={onToggleFavorite}
      artPieceName="The Harvesters"
    />
  );

  await user.click(screen.getByRole("button"));

  expect(onToggleFavorite).toHaveBeenCalledTimes(1);
});

test.each(["{Enter}", " "])(
  "can be reached with Tab and toggled with the key %s",
  async (key) => {
    const user = userEvent.setup();
    const onToggleFavorite = vi.fn();
    render(
      <FavoriteButton
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
        artPieceName="The Harvesters"
      />
    );

    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();

    await user.keyboard(key);
    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
  }
);

test("does not submit a surrounding form", () => {
  render(
    <FavoriteButton
      isFavorite={false}
      onToggleFavorite={vi.fn()}
      artPieceName="The Harvesters"
    />
  );

  expect(screen.getByRole("button")).toHaveAttribute("type", "button");
});

test("hides the heart drawing from assistive technology", () => {
  render(
    <FavoriteButton
      isFavorite={true}
      onToggleFavorite={vi.fn()}
      artPieceName="The Harvesters"
    />
  );

  const button = screen.getByRole("button");
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  for (const layer of button.children) {
    expect(layer).toHaveAttribute("aria-hidden", "true");
  }
  expect(button.children).toHaveLength(2);
});
