import type { Stack } from "expo-router";
import type { ComponentProps } from "react";
import screens from "#/generated/seams/screens";
import type { PageWidth } from "#/lib/layout";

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
   * How wide its column gets on an unfolded phone or a tablet (`Column` of `#/lib/layout`). Without
   * one a stage (what covers the tab bar) takes all of it and everything else is `narrow`, the width
   * of what is read; `wide` is for a page that fills the room with columns.
   */
  width?: PageWidth;
  /**
   * Where a window has room for two panes it stands beside the list it is opened from, which it
   * brings along: it takes the list's place without sliding over it.
   */
  beside?: true;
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

/** The width of a screen's column. */
export function widthOf(screen: ScreenEntry | undefined): PageWidth {
  if (screen?.width) return screen.width;
  const stage = screen?.covers || screen?.options?.()?.presentation === "fullScreenModal";
  return stage ? "full" : "narrow";
}

/** Whether a screen lies over the tab bar, or ends above it. */
export function coversTabBar(screen: ScreenEntry): boolean {
  const presentation = screen.options?.()?.presentation;
  return screen.covers === true || (presentation !== undefined && presentation !== "card");
}
