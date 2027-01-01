import { describe, expect, it } from "vitest";
import { contrastRatio } from "../theme/color";
import { type ColorName, colors, inkOnBright, overlay } from "./index";
import { FILL_CLASS, type Fill, ON_FILL } from "./tints";

describe("design tokens", () => {
  it("name the same colours in both themes, each as #rrggbb", () => {
    expect(Object.keys(colors.dark)).toEqual(Object.keys(colors.light));
    for (const theme of [
      colors.light,
      colors.dark,
      { a: overlay.light.color, b: overlay.dark.color },
    ])
      for (const value of Object.values(theme)) expect(value).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("can be read on every fill in both themes", () => {
    const pale: string[] = [];
    for (const theme of ["light", "dark"] as const) {
      const tokens = colors[theme];
      const check = (fill: ColorName, ink: string) =>
        contrastRatio(tokens[fill], ink) < 4.5 && pale.push(`${fill} (${theme})`);
      for (const fill of Object.keys(FILL_CLASS) as Fill[]) {
        const on = ON_FILL[fill];
        check(
          FILL_CLASS[fill].slice("bg-".length) as ColorName,
          on === "ink-on-bright" ? inkOnBright : tokens[on],
        );
      }
      for (const fill of ["danger", "success"] as const) check(fill, inkOnBright);
    }
    expect(pale).toEqual([]);
  });

  it("can read every ink on a chosen or new row in both themes", () => {
    for (const { "brand-soft": row, ...inks } of [colors.light, colors.dark])
      for (const ink of ["ink", "ink-soft", "ink-faint"] as const)
        expect(contrastRatio(inks[ink], row)).toBeGreaterThanOrEqual(4.5);
  });
});
