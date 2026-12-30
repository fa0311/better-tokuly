import { accountColors, DEFAULT_COLORS } from "@tokuly/core/theme";
import { type ReactNode, useEffect, useLayoutEffect, useMemo } from "react";
import { Appearance } from "react-native";
import { accountThemes, forgetAccountLook, useAccountLook } from "#/lib/theme";
import { startIn } from "#/platform/start-theme";
import { useSettings } from "./data";

/**
 * The app in the signed-in account's colours, what lies over its screens (toasts, questions)
 * included: the brand of its accent and what it recoloured in the theme editor, kept only where
 * valid (`accountColors`, as the web does). Until the settings load, and for an account that
 * changed nothing, the shipped colours.
 *
 * Light or dark is the account's choice too, laid over the device's for the whole app (its
 * dialogs, the keyboard and the pickers included); "system", and nobody signed in, follow the
 * device. The settings are among what is kept for a start, so the app opens in it, and so does the
 * splash before it (`startIn`).
 */
export function AccountTheme({ children }: { children: ReactNode }) {
  const appearance = useSettings().data?.appearance;
  const themes = useMemo(
    () => accountThemes(appearance ? accountColors(appearance) : DEFAULT_COLORS),
    [appearance],
  );
  const choice = appearance?.theme;
  const scheme = choice === "light" || choice === "dark" ? choice : undefined;
  // Before anything is painted, so that a start does not flash in the device's theme.
  useLayoutEffect(() => {
    useAccountLook.setState({ themes, scheme });
  }, [themes, scheme]);
  useLayoutEffect(() => forgetAccountLook, []);
  useLayoutEffect(() => {
    Appearance.setColorScheme(scheme ?? "auto");
    return () => Appearance.setColorScheme("auto");
  }, [scheme]);
  // Not before the choice is known: a start would take it away and give it again.
  const known = appearance !== undefined;
  useEffect(() => {
    if (known) startIn(scheme ?? null);
  }, [known, scheme]);
  useEffect(() => () => startIn(null), []);
  return children;
}
