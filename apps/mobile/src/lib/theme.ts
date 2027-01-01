import {
  type AccountColors,
  isDefaultColors,
  type ThemeName,
  themeColors,
} from "@tokuly/core/theme";
import { type Colors, inkOnBright, type Palette, palettes, popDepth } from "@tokuly/core/tokens";
import { vars } from "nativewind";
import { createContext, useContext } from "react";
import { useColorScheme } from "react-native";
import { create } from "zustand";

/**
 * The design tokens of every Tokuly app ("sticker pop", `@tokuly/core/tokens`).
 * Components use the Tailwind names (`bg-surface`, `text-ink-soft`); native
 * props that take a colour (icons, the status bar, the map) read
 * `useTheme().colors`. A colour as a word or a bare icon is its `word-` shade
 * there, as it is under its `text-` name. Signed in, the account's colours (its accent, what it
 * recoloured in the theme editor) replace them (`useAccountLook`).
 */
const LIGHT = palettes.light;
const DARK = palettes.dark;

export type { ColorName, Colors, Palette } from "@tokuly/core/tokens";

/** `#rrggbb` → `r g b`, the form `rgb(var(--x) / <alpha-value>)` in tailwind.config.js takes. */
function channels(hex: string): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255}`;
}

function cssVariables(palette: Palette) {
  return vars(
    Object.fromEntries(
      Object.entries(palette).map(([name, hex]) => [`--${name}`, channels(hex)]),
    ) as Record<`--${string}`, string>,
  );
}

function themeOf(palette: Palette, dark: boolean) {
  return { dark, colors: palette, variables: cssVariables(palette) };
}

const THEMES = { light: themeOf(LIGHT, false), dark: themeOf(DARK, true) };

export type Theme = (typeof THEMES)["light"];
export type Themes = Record<ThemeName, Theme>;

/** Both themes in an account's colours. */
export function accountThemes(look: AccountColors): Themes {
  if (isDefaultColors(look)) return THEMES;
  return {
    light: themeOf(themeColors(look, "light"), false),
    dark: themeOf(themeColors(look, "dark"), true),
  };
}

/** Set by a part of the screen that is dark whatever the device says (`components/stage.tsx`). */
export const StageTheme = createContext<Theme | null>(null);

/**
 * How the signed-in account has the app look (`features/settings/account-theme.tsx`): both themes in
 * its colours, and light or dark where it chose one instead of the device. Kept here for everything
 * that is drawn, what is above the signed-in app (the toasts, the questions, the status bar) included.
 * `useColorScheme` hears of a choice only when the system has answered `Appearance.setColorScheme`,
 * and whatever was drawn before that would keep the old colours.
 */
export const useAccountLook = create<{ themes: Themes; scheme?: ThemeName }>(() => ({
  themes: THEMES,
}));

/** Nobody's look: the shipped colours, light or dark as the device is. */
export const forgetAccountLook = () =>
  useAccountLook.setState({ themes: THEMES, scheme: undefined });

/** Both themes in the colours of whoever is signed in. */
export const useAccountThemes = (): Themes => useAccountLook((look) => look.themes);

/** Light or dark for the whole app: the account's choice, or else the device's setting. */
function useScheme(): ThemeName {
  const chosen = useAccountLook((look) => look.scheme);
  const device = useColorScheme() === "dark" ? "dark" : "light";
  return chosen ?? device;
}

/** The theme everything is drawn in, headers included (or that of the dark stage around the component). */
export function useTheme(): Theme {
  const stage = useContext(StageTheme);
  const themes = useAccountThemes();
  const scheme = useScheme();
  return stage ?? themes[scheme];
}

/** Ink on the bright fills (lime, sky, sun, mint) in both themes, as on the web. */
export const INK_ON_BRIGHT = inkOnBright;

/** "sticker": ink outline + hard shadow, for standalone objects (the web's `.sticker`). */
export function sticker(palette: Colors, size: "sm" | "md" = "md") {
  const depth = popDepth[size];
  return {
    borderWidth: 2,
    borderColor: palette.ink,
    boxShadow: `0 ${depth}px 0 0 ${palette.shadow}`,
  } as const;
}
