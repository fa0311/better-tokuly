import { NavigationRouteContext } from "expo-router/react-navigation";
import { useContext, useLayoutEffect } from "react";
import { create } from "zustand";
import { useLayout } from "#/lib/layout";

/**
 * Who gives way in the phone's header, where the title and a button with words have no room side by side. The
 * two are drawn apart (`headerTitle`, `headerRight`), so each says what it needs here, by the screen's route:
 * the title is written smaller first (`HeaderTitle`), then the button's words go and its icon stays
 * (`HeaderControls`). A word of a title is never broken for a button.
 */
const useTitles = create<Record<string, number>>(() => ({}));

/** The way back before the title, and the air on both sides of it. */
const BEFORE_TITLE = 76;

/** Says how much room the title needs at its smallest, for its longest word to be whole. */
export function useTitleNeeds(width: number): void {
  const key = useContext(NavigationRouteContext)?.key;
  useLayoutEffect(() => {
    if (!key) return;
    useTitles.setState({ [key]: width });
  }, [key, width]);
  useLayoutEffect(
    () => () => {
      if (key) useTitles.setState(({ [key]: _, ...others }) => others, true);
    },
    [key],
  );
}

/** Whether controls this `wide` leave the title of their header what it needs. */
export function useFitsBesideTitle(wide: number): boolean {
  const key = useContext(NavigationRouteContext)?.key;
  const needed = useTitles((titles) => (key ? titles[key] : undefined)) ?? 0;
  return BEFORE_TITLE + needed + wide <= useLayout().width;
}
