import { act, renderRouter } from "expo-router/testing-library";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { ConfirmHost } from "#/components/confirm";
import { SheetHost } from "#/components/sheet";
import { PageStack } from "#/features/navigation/page-stack";
import { followLink, TabsUnder } from "#/features/navigation/tabs-under";
import { coversTabBar, SCREENS } from "#/seams/screens";
import { TABS } from "#/seams/tabs";
import PagesLayout, * as pages from "../../app/(app)/(pages)/_layout";
import TabsLayout, * as tabs from "../../app/(app)/(pages)/(tabs)/_layout";

/** A route that only says which it is. */
export const page = (name: string) => () => <Text>{name}</Text>;

/**
 * The signed-in app's own layouts, with the hosts of the root layout, on the map. Every tab and every screen
 * of its two stacks has its route, by the name of its entry (`seams/screens`): the ones in `screens` are as
 * given, the others say only which they are. A stack warns of each of its screens that has no route,
 * hundreds of times in one test, and writing that down took longer than a test may take.
 */
export const renderApp = (screens: Record<string, () => ReactNode>) =>
  renderRouter(
    {
      "(app)/_layout": {
        default: () => (
          <>
            <TabsUnder />
            <PageStack first="(pages)" covering />
            <ConfirmHost />
            <SheetHost />
          </>
        ),
        unstable_settings: { anchor: "(pages)" },
      },
      "(app)/(pages)/_layout": { default: PagesLayout, unstable_settings: pages.unstable_settings },
      "(app)/(pages)/(tabs)/_layout": {
        default: TabsLayout,
        unstable_settings: tabs.unstable_settings,
      },
      ...Object.fromEntries(
        TABS.map((tab) => [`(app)/(pages)/(tabs)/${tab.name}`, page(`the ${tab.name}`)]),
      ),
      ...Object.fromEntries(
        SCREENS.map((screen) => [
          `${coversTabBar(screen) ? "(app)" : "(app)/(pages)"}/${screen.name}`,
          screens[screen.name] ?? page(screen.name),
        ]),
      ),
    },
    { initialUrl: "/map" },
  );

/** A link from outside, followed while the app is up. */
export const follow = (link: string) => act(async () => void followLink(link));
