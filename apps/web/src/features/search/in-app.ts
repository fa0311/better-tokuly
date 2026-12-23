import { everythingInApp, findInApp, type InApp, isShownTo } from "@tokuly/core/navigation";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { useViewer } from "#/lib/viewer";
import { SETTINGS_SECTIONS } from "#/seams/settings";

/** An area or a setting, with the address it opens at. */
export type InAppEntry = InApp<string>;

/** Every area and every setting of the web, from the lists that draw the navigation and the settings. */
export const IN_APP: readonly InAppEntry[] = everythingInApp(SETTINGS_SECTIONS, {
  place: (path) => path,
  setting: (row) => String(row.to),
});

/** What `useTranslation` loads before their names show, and before they can be found by them. */
export const IN_APP_NAMESPACES = namespacesOf(
  IN_APP.flatMap(({ label, hint, within, alsoNamed = [] }) =>
    [label, hint, within, ...alsoNamed].filter((key) => key !== undefined),
  ),
);

/** The areas and settings a text names, best first, among those the viewer has. */
export function useInApp(text: string): InAppEntry[] {
  const viewer = useViewer();
  const { t, ready } = useTranslation(IN_APP_NAMESPACES, { useSuspense: false });
  if (!ready) return [];
  return findInApp(
    text,
    IN_APP.filter((entry) => isShownTo(viewer, entry)),
    (key) => t(key),
  );
}
