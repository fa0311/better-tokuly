import { everythingInApp, findInApp, type InApp, isShownTo } from "@tokuly/core/navigation";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { hrefOf, tabOf } from "#/features/navigation/destinations";
import { openTab } from "#/features/navigation/tabs-under";
import { useViewer } from "#/features/navigation/viewer";
import { SETTINGS_ROWS } from "#/seams/settings";

/** An area or a setting, and what a tap on it opens. */
export type InAppEntry = InApp<() => void>;

/** Every area and every setting of the app, from the lists that draw the navigation and the settings. */
export const IN_APP: readonly InAppEntry[] = everythingInApp(SETTINGS_ROWS, {
  place: (path) => () => {
    const href = hrefOf(path);
    if (tabOf(path.replace(/\?.*$/, ""))) openTab(href);
    else router.push(href as never);
  },
  setting: (row) => row.onPress,
});

/** The areas and settings a text names, best first, among those the viewer has. */
export function useInApp(text: string): InAppEntry[] {
  const viewer = useViewer();
  const { t } = useTranslation();
  return findInApp(
    text,
    IN_APP.filter((entry) => isShownTo(viewer, entry)),
    (key) => t(key),
  );
}
