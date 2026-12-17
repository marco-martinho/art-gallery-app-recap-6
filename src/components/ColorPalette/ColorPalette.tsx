type ColorPaletteProps = {
  // Hex values, shown in the order given
  colors: string[];
};

// The artwork's colors as circles, each with its hex code below it, shown on
// hover (see styles.css). The circle is decorative: the code is what screen
// readers read.
export default function ColorPalette({ colors }: ColorPaletteProps) {
  if (colors.length === 0) {
    return null;
  }

  return (
    <ul className="color-palette" aria-label="Color palette">
      {colors.map((color, index) => (
        // A piece may list the same color twice: the index keeps keys unique
        <li key={`${index}-${color}`} className="color-palette__color">
          <span
            className="color-palette__swatch"
            style={{ backgroundColor: color }}
          />
          <span className="color-palette__code">{color}</span>
        </li>
      ))}
    </ul>
  );
}
