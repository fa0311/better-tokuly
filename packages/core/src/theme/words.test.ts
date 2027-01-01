import { describe, expect, it } from "vitest";
import { colors, palettes, WORD_COLORS } from "../tokens";
import { ACCENTS, contrastRatio, themeColors } from ".";
import { wordShades } from "./words";

const SURFACES = ["bg", "surface", "surface-2", "surface-3", "brand-soft"] as const;

describe("the shades of words", () => {
  it.each(["light", "dark"] as const)(
    "of the shipped %s theme are what the rule gives",
    (theme) => {
      expect(palettes[theme]).toEqual({ ...colors[theme], ...wordShades(colors[theme]) });
    },
  );

  it("leave a colour that reads as it is", () => {
    expect(palettes.dark["word-pink"]).toBe(colors.dark.pink);
  });

  const looks = [
    ...ACCENTS.map(({ color }) => ({ accent: color, custom: { light: {}, dark: {} } })),
    // Recoloured: a pale red in the light theme, a light page in the dark one.
    {
      accent: "#7c5cff",
      custom: {
        light: { danger: "#ffb0b0" },
        dark: { ...colors.light, ink: "#101010" },
      },
    },
  ];
  it.each(looks)("read on every surface whatever the account recoloured ($accent)", (look) => {
    for (const theme of ["light", "dark"] as const) {
      const palette = themeColors(look, theme);
      for (const color of WORD_COLORS)
        for (const surface of SURFACES)
          expect(contrastRatio(palette[`word-${color}`], palette[surface])).toBeGreaterThanOrEqual(
            4.5,
          );
    }
  });
});
