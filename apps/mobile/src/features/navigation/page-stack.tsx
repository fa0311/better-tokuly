import { Stack, useIsFocused } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";
import { HeaderTitle } from "#/components/header-title";
import { BackButton } from "#/components/screen-header";
import { ScreenTop } from "#/components/screen-top";
import { ModalSheetHost } from "#/components/sheet";
import { AboveTabBar } from "#/components/tab-bar";
import { navLabelOf } from "#/features/navigation/destinations";
import { SectionFrame } from "#/features/navigation/section-switcher";
import { usePagesOnTheirOwn } from "#/features/navigation/tabs-under";
import { Column, usePanes } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { coversTabBar, SCREENS, widthOf } from "#/seams/screens";

/**
 * One of the two stacks of the signed-in app, over the route `first`: the screens that cover the
 * tab bar (`app/(app)/_layout.tsx`), or the pages that end above it
 * (`app/(app)/(pages)/_layout.tsx`). Which one a screen is in is its entry's to say
 * (`coversTabBar`), and its route file lies in that stack's folder.
 */
export function PageStack({ first, covering }: { first: "(pages)" | "(tabs)"; covering: boolean }) {
  // The titles are read below in the language of this render. Opted out of the React Compiler:
  // `screen.options()` has no input it could see change, so it would keep the first language's titles.
  "use no memo";
  const { t } = useTranslation();
  const { colors } = useTheme();
  const ownStack = usePagesOnTheirOwn();
  const panes = usePanes();
  return (
    <Stack
      screenOptions={({ route }) => ({
        headerTintColor: colors.ink,
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTitle: ({ children, tintColor }) => (
          <HeaderTitle tintColor={tintColor}>{children}</HeaderTitle>
        ),
        contentStyle: { backgroundColor: colors.bg },
        // An arrow alone, as on Android. iOS would name the page before, and the first page has no
        // name but its route's, "(tabs)".
        headerBackButtonDisplayMode: "minimal",
        // iOS draws a way back only to a screen of the same stack; Android looks further.
        ...(Platform.OS === "ios" && route.key && ownStack.has(route.key)
          ? { headerLeft: () => <BackButton /> }
          : {}),
      })}
      screenLayout={({ route, options, children }) => {
        if (route.name === first) return children;
        const underHeader = options.headerShown !== false;
        const width = widthOf(SCREENS.find((screen) => screen.name === route.name));
        if (options.presentation && options.presentation !== "card")
          return (
            <ModalScreen>
              <ScreenTop underHeader={underHeader}>
                <Column width={width}>{children}</Column>
              </ScreenTop>
            </ModalScreen>
          );
        const page = (
          <Column width={width}>
            <SectionFrame route={route.name}>{children}</SectionFrame>
          </Column>
        );
        if (covering) return <ScreenTop underHeader={underHeader}>{page}</ScreenTop>;
        return (
          <ScreenTop underHeader={underHeader}>
            <AboveTabBar>{page}</AboveTabBar>
          </ScreenTop>
        );
      }}
    >
      {/* What a screen reader says of the way back to it, and what a long press on the arrow lists. */}
      <Stack.Screen name={first} options={{ headerShown: false, title: t("appName") }} />
      {SCREENS.filter((screen) => coversTabBar(screen) === covering).map((screen) => {
        // A destination of the navigation is titled by the navigation: the word its hub
        // entry and its section's switcher show, the same as on the web.
        const label = navLabelOf(screen.name);
        const options = {
          ...screen.options?.(),
          ...(label ? { title: t(label) } : {}),
          ...(screen.beside && panes ? { animation: "none" as const } : {}),
        };
        return <Stack.Screen key={screen.name} name={screen.name} options={options} />;
      })}
    </Stack>
  );
}

/** A screen presented as a modal: its sheets, and `confirm()` while it is in front, are drawn in it. */
function ModalScreen({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  return <ModalSheetHost focused={focused}>{children}</ModalSheetHost>;
}
