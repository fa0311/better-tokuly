import { create, identity } from "@tokuly/api";
import { halfWidth } from "../text/half-width";
import type { ColorName } from "../tokens";
import { baseColors, type ThemeColors, type ThemeName } from "./index";

/** What the theme editor does to an account's own colours, the same on the web and in the app. */

/** A colour code as it is typed or pasted (`#` or not, any case) as `#rrggbb`; undefined until it is whole. */
export function typedColor(value: string): string | undefined {
  const hex = halfWidth(value).trim().replace(/^#?/, "#").toLowerCase();
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : undefined;
}

/**
 * One token recoloured in one theme. Back on the colour the theme has without the editor (or with
 * no `color`), nothing is kept of it: it follows the accent and the shipped theme again.
 */
export function editColor(
  { accent, custom }: { accent: string; custom: ThemeColors },
  theme: ThemeName,
  name: ColorName,
  color: string | undefined,
): ThemeColors {
  const edited = { ...custom[theme] };
  if (color === undefined || color === baseColors(accent, theme)[name]) delete edited[name];
  else edited[name] = color;
  return { ...custom, [theme]: edited };
}

/** The theme editor's colours as the settings store them. */
export function customColorsMessage(custom: ThemeColors): identity.ThemeColors {
  return create(identity.ThemeColorsSchema, custom as Record<ThemeName, Record<string, string>>);
}
