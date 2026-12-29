import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { HeaderTitle } from "#/components/offline-note";
import { ScreenTop } from "#/components/stands-on-top";
import { AboveTabBar } from "#/components/tab-bar";
import { Column } from "#/lib/layout";
import { useTheme } from "#/lib/theme";
import { tabLogListeners } from "#/lib/touch-log";
import { TABS } from "#/seams/tabs";

/**
 * The primary items of `@tokuly/core/navigation`, under the names the web shows; the features say
 * which route shows each (`#/seams/tabs`). The bar that opens them is over this whole stack of
 * pages (`(pages)/_layout.tsx`).
 */
export const unstable_settings = { anchor: "map" };

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Tabs
      // Back from any tab goes to the map, where the app opens.
      backBehavior="initialRoute"
      tabBar={() => null}
      screenListeners={tabLogListeners}
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        headerTitle: ({ children }) => <HeaderTitle>{children}</HeaderTitle>,
        sceneStyle: { backgroundColor: colors.bg },
      }}
      screenLayout={({ route, options, children }) => {
        const width = TABS.find((tab) => tab.name === route.name)?.width ?? "narrow";
        const page = <Column width={width}>{children}</Column>;
        // The map fills the screen, and the bar floats over it.
        return (
          <ScreenTop>
            {route.name === "map" ? (
              page
            ) : (
              <AboveTabBar underHeader={options.headerShown !== false}>{page}</AboveTabBar>
            )}
          </ScreenTop>
        );
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{ title: t(tab.item.label), headerShown: !tab.noHeader }}
        />
      ))}
    </Tabs>
  );
}
