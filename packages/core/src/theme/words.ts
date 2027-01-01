import { type Colors, WORD_COLORS, type WordShades } from "../tokens";
import { contrastRatio, hex, luminance, mix, rgb } from "./color";

const WHITE = rgb("#ffffff");
const BLACK = rgb("#000000");
/** What small text needs (WCAG AA). */
const READABLE = 4.5;
/** The palest ground of its own colour a word stands on, as a notice has (`bg-danger/10`, `/15`). */
const WASH = 0.15;

/**
 * The shade each colour has as a word or a bare icon: the colour itself, deepened (on light surfaces)
 * or lightened (on dark ones) only as far as it takes to read on every surface of the theme, on a
 * chosen or new row, and on a wash of itself. The fills keep their colours. The shipped shades are
 * written down in `@tokuly/core/tokens`; a recoloured theme gets its own from here.
 */
export function wordShades(theme: Colors): WordShades {
  const surfaces = [theme.bg, theme.surface, theme["surface-2"]];
  const away = luminance(theme.ink) < luminance(theme.surface) ? BLACK : WHITE;
  const shades = WORD_COLORS.map((name) => {
    const color = rgb(theme[name]);
    const grounds = [...surfaces, theme["surface-3"], theme["brand-soft"]];
    // The brand's own wash is `brand-soft`.
    if (name !== "brand")
      grounds.push(...surfaces.map((surface) => hex(mix(rgb(surface), color, WASH))));
    // In steps of 1%, on the colour as it is written (#rrggbb).
    let shade = theme[name];
    for (let step = 1; step <= 100; step++) {
      if (grounds.every((ground) => contrastRatio(shade, ground) >= READABLE)) break;
      shade = hex(mix(color, away, step / 100));
    }
    return [`word-${name}`, shade];
  });
  return Object.fromEntries(shades) as WordShades;
}
