import type { Stack } from "expo-router";
import type { ComponentProps } from "react";
import screens from "#/generated/seams/screens";

/**
 * Screens pushed over the tabs: how each one is presented (its title, a
 * modal, no header).
 *
 * Routes stay files, thin: they render a screen of the feature. A page a person scrolls or reads
 * keeps the tab bar and lies in `app/(app)/(pages)/`; a screen that covers it (`coversTabBar`)
 * lies in `app/(app)/`. A feature whose routes need more than the default header
 * default-exports their options from `src/features/<area>/screens.ts`:
 *
 *   export default [
 *     { name: "chat/[id]/index", covers: true, options: () => ({ headerShown: false }) },
 *     { name: "new-chat", options: () => ({ title: i18n.t("chat:new.title"), presentation: "modal" }) },
 *   ] satisfies ScreenEntry[];
 */
export interface ScreenEntry {
  /** The route's path in its stack's folder, without the extension. */
  name: string;
  /**
   * The screen needs the bottom edge for itself (a composer, a call, a camera), so it covers the
   * tab bar; which screens may is in `docs/develop/ui.md`. A modal always covers it.
   */
  covers?: true;
  /**
   * Read on every render of the signed-in layout, so titles follow the language. A destination
   * of `@tokuly/core/navigation` (a hub entry, a sub-page) declares no title: the navigation
   * names it (`navLabelOf`).
   */
  options?(): ScreenOptions;
}

export type ScreenOptions = Exclude<
  ComponentProps<typeof Stack.Screen>["options"],
  undefined | ((...args: never[]) => unknown)
>;

/** Every route with options of its own. */
export const SCREENS: ScreenEntry[] = screens.flat();

/** Whether a screen lies over the tab bar, or ends above it. */
export function coversTabBar(screen: ScreenEntry): boolean {
  const presentation = screen.options?.()?.presentation;
  return screen.covers === true || (presentation !== undefined && presentation !== "card");
}
