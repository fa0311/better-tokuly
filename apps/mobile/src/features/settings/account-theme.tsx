import { accountColors, DEFAULT_COLORS } from "@tokuly/core/theme";
import { type ReactNode, useLayoutEffect } from "react";
import { Appearance, View } from "react-native";
import { AccountThemes, accountThemes, useChosenScheme, useTheme } from "#/lib/theme";
import { useSettings } from "./data";

/**
 * The signed-in app in the account's colours: the brand of its accent and
 * what it recoloured in the theme editor on the web, kept only where valid
 * (`accountColors`, as the web does). Until the settings load, and for an
 * account that changed nothing, the shipped colours.
 *
 * Light or dark is the account's choice too, laid over the device's for the whole app (its
 * dialogs, the keyboard and the pickers included); "system", and nobody signed in, follow the
 * device. The settings are among what is kept for a start, so the app opens in it.
 */
export function AccountTheme({ children }: { children: ReactNode }) {
  const appearance = useSettings().data?.appearance;
  const themes = accountThemes(appearance ? accountColors(appearance) : DEFAULT_COLORS);
  const choice = appearance?.theme;
  const scheme = choice === "light" || choice === "dark" ? choice : undefined;
  // Before anything is painted, so that a start does not flash in the device's theme.
  useLayoutEffect(() => {
    useChosenScheme.setState({ scheme });
    Appearance.setColorScheme(scheme ?? "auto");
    return () => {
      useChosenScheme.setState({ scheme: undefined });
      Appearance.setColorScheme("auto");
    };
  }, [scheme]);
  return (
    <AccountThemes.Provider value={themes}>
      <Themed>{children}</Themed>
    </AccountThemes.Provider>
  );
}

function Themed({ children }: { children: ReactNode }) {
  return <View style={[{ flex: 1 }, useTheme().variables]}>{children}</View>;
}
