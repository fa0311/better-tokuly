import { act, renderRouter } from "expo-router/testing-library";
import { Text } from "react-native";
import { ConfirmHost } from "#/components/confirm";
import { SheetHost } from "#/components/sheet";
import { PageStack } from "#/features/navigation/page-stack";
import { followLink, TabsUnder } from "#/features/navigation/tabs-under";
import PagesLayout, * as pages from "../../app/(app)/(pages)/_layout";
import TabsLayout, * as tabs from "../../app/(app)/(pages)/(tabs)/_layout";

/** A route that only says which it is. */
export const page = (name: string) => () => <Text>{name}</Text>;

/** The signed-in app's own layouts, with the hosts of the root layout, on the map: `routes` are what they hold. */
export const renderApp = (routes: object) =>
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
      "(app)/(pages)/(tabs)/map": page("the map"),
      ...routes,
    },
    { initialUrl: "/map" },
  );

/** A link from outside, followed while the app is up. */
export const follow = (link: string) => act(async () => void followLink(link));
