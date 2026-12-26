import { type Href, router, useNavigationContainerRef, useRootNavigationState } from "expo-router";
import { CommonActions } from "expo-router/react-navigation";
import { useEffect } from "react";
import { isTabRoute } from "./destinations";

/**
 * The tabs under everything else. The signed-in app is a stack of what covers the whole screen (a
 * conversation, a call, a form) over a stack of pages, whose first page is the tabs
 * (`app/(app)/(pages)/(tabs)`). A page opened from something that covers the screen lies in a
 * stack of pages of its own over it.
 */

interface Level {
  key?: string;
  index?: number;
  routes: { key?: string; name: string; state?: unknown; params?: unknown }[];
}

const levelOf = (route: Level["routes"][number] | undefined) => route?.state as Level | undefined;

/** The tab shown last, in front or under what was opened from it: the bar marks it. */
export function markedTab(level: Level | undefined): string | undefined {
  for (const route of (level?.routes ?? [])
    .slice(0, (level?.index ?? Number.POSITIVE_INFINITY) + 1)
    .reverse()) {
    if (route.name !== "(tabs)") {
      const found = markedTab(levelOf(route));
      if (found) return found;
      continue;
    }
    const tabs = levelOf(route);
    const shown = tabs?.routes[tabs.index ?? tabs.routes.length - 1]?.name;
    // Just pushed, its own state is not made yet: where it is going is in its parameters.
    return shown ?? (route.params as { screen?: string } | undefined)?.screen ?? "map";
  }
  return undefined;
}

export function useMarkedTab(): string {
  return markedTab(useRootNavigationState() as Level | undefined) ?? "map";
}

/** The first page of each stack without tabs: it was opened from a screen that covers the bar. */
export function usePagesOnTheirOwn(): ReadonlySet<string> {
  const keys = new Set<string>();
  const walk = (level: Level | undefined, name?: string) => {
    const first = level?.routes[0];
    if (name === "(pages)" && first?.key && first.name !== "(tabs)") keys.add(first.key);
    for (const route of level?.routes ?? []) walk(levelOf(route), route.name);
  };
  walk(useRootNavigationState() as Level | undefined);
  return keys;
}

type Container = ReturnType<typeof useNavigationContainerRef>;
let container: Container | undefined;

/** For the signed-in layout: `openTab` works from anywhere while it is up. */
export function useTabsUnder(): void {
  const ref = useNavigationContainerRef();
  useEffect(() => {
    container = ref;
    return () => {
      container = undefined;
    };
  }, [ref]);
}

/** The level with only its first route left, and `inside` as that route's own state. */
const onlyFirst = (level: Level, inside: object) => ({
  ...level,
  index: 0,
  routes: [{ ...level.routes[0], state: inside }],
});

/**
 * Back to the tabs, on `tab` (its route, with a query if need be: `map?panel=ghost`): everything
 * over them closes, at any depth, and no second set of tabs is stacked. One step for the
 * navigation: a step per level would each start from the state before the others.
 */
export function openTab(tab: string): void {
  const href = `/${tab.replace(/^\//, "")}`;
  const [name = "", query] = href.slice(1).split("?");
  const signedIn = levelOf(
    levelOf((container?.current?.getRootState() as Level | undefined)?.routes[0])?.routes.find(
      (route) => route.name === "(app)",
    ),
  );
  const pages = levelOf(signedIn?.routes[0]);
  if (!signedIn?.key || pages?.routes[0]?.name !== "(tabs)") {
    router.navigate(href as Href);
    return;
  }
  const tabs = levelOf(pages.routes[0])?.routes ?? [];
  const had = tabs.find((route) => route.name === name);
  const opened = {
    ...had,
    name,
    path: href,
    // Without a query the tab stays as it was left.
    params: query ? Object.fromEntries(new URLSearchParams(query)) : had?.params,
  };
  const routes = had ? tabs.map((route) => (route === had ? opened : route)) : [...tabs, opened];
  container?.current?.dispatch({
    ...CommonActions.reset(
      onlyFirst(
        signedIn,
        onlyFirst(pages, { index: routes.indexOf(opened), routes }),
      ) as Parameters<typeof CommonActions.reset>[0],
    ),
    target: signedIn.key,
  });
}

/** Opens an address of the app that came as data (a notification's, a link in a text): a tab is gone back to. */
export function openHref(href: string): void {
  if (isTabRoute(pathOf(href))) openTab(href);
  else router.push(href as Href);
}

/**
 * A link that arrived from outside while the signed-in app is up opens over the screen in front.
 * The router's own way would go back to the pages first, and close a conversation or a live stream
 * on the way. `false`: the router is to open it (the app is starting, or nobody is signed in).
 */
export function followLink(url: string): boolean {
  if (!container?.current || /^exp\+/i.test(url)) return false;
  const href = url.replace(/^[a-z][a-z0-9+.-]*:\/\/\/?/i, "/");
  if (isTabRoute(pathOf(href))) openTab(href);
  else router.navigate(href as Href);
  return true;
}

/**
 * A page that lay beside the signed-in app instead of in it (`Enter`) goes on to `href` in the app
 * that is under it. `false`: there is none, and the router is to open it.
 */
export function backIntoApp(href: string): boolean {
  const root = levelOf((container?.current?.getRootState() as Level | undefined)?.routes[0]);
  const app = root?.routes.findIndex((route) => route.name === "(app)") ?? -1;
  if (!root?.key || app < 0) return false;
  container?.current?.dispatch({
    ...CommonActions.reset({
      ...root,
      index: app,
      routes: root.routes.slice(0, app + 1),
    } as Parameters<typeof CommonActions.reset>[0]),
    target: root.key,
  });
  openHref(href);
  return true;
}

const pathOf = (href: string) => href.replace(/[?#].*$/, "");
