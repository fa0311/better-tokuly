import { primaryOf } from "@tokuly/core/navigation";
import {
  type Href,
  router,
  unstable_useIsNavigating as useIsNavigating,
  useNavigationContainerRef,
  useRootNavigationState,
} from "expo-router";
import { CommonActions } from "expo-router/react-navigation";
import { useEffect, useLayoutEffect } from "react";
import { linkArrived, linkFollowed } from "#/lib/followed-link";
import { TABS } from "#/seams/tabs";
import { isTabRoute, pageOf } from "./destinations";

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

/**
 * The tab the bar marks: the one in front, or the one the page in front belongs to however it was
 * opened, as on the web. What covers the bar marks nothing: the page under it does.
 */
export function markedTab(level: Level | undefined, ofPages = false): string | undefined {
  for (const route of (level?.routes ?? [])
    .slice(0, (level?.index ?? Number.POSITIVE_INFINITY) + 1)
    .reverse()) {
    if (route.name === "(tabs)") {
      const tabs = levelOf(route);
      const shown = tabs?.routes[tabs.index ?? tabs.routes.length - 1]?.name;
      // Just pushed, its own state is not made yet: where it is going is in its parameters.
      return shown ?? (route.params as { screen?: string } | undefined)?.screen ?? "map";
    }
    if (ofPages) return tabOfPage(route);
    const found = markedTab(levelOf(route), route.name === "(pages)");
    if (found) return found;
  }
  return undefined;
}

/** The tab of the primary item a page is of; the web's page shown in the app says which it is. */
function tabOfPage({ name, params }: Level["routes"][number]): string | undefined {
  const shown = name === "web" ? (params as { path?: string } | undefined)?.path : undefined;
  const primary = primaryOf(pathOf(shown ?? pageOf(name)));
  return TABS.find((tab) => tab.primary === primary)?.name;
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

/** The keys of the routes in front, from the root down to the page. */
function inFront(level: Level | undefined): ReadonlySet<string> {
  const keys = new Set<string>();
  for (let at = level; at; ) {
    const route: Level["routes"][number] | undefined = at.routes[at.index ?? at.routes.length - 1];
    if (route?.key) keys.add(route.key);
    at = levelOf(route);
  }
  return keys;
}

type Container = ReturnType<typeof useNavigationContainerRef>;
let container: Container | undefined;

/**
 * For the signed-in layout: `openTab` works from anywhere while it is up, and what is open over the
 * page a link leads to closes once that page is in front (`#/lib/followed-link`). A component of its
 * own: it is drawn again at each step of the navigation.
 */
export function TabsUnder(): null {
  const ref = useNavigationContainerRef();
  useEffect(() => {
    container = ref;
    return () => {
      container = undefined;
    };
  }, [ref]);
  const navigating = useIsNavigating();
  const state = useRootNavigationState() as Level | undefined;
  // Before the page's own effects: what it opens for its address is opened after. The state is this
  // render's: the navigation itself may still tell the one before (`isFocused()`).
  useLayoutEffect(() => {
    if (!navigating) linkArrived(inFront(state));
  }, [navigating, state]);
  return null;
}

/** The level with only its first route left, and `inside` as that route's own state. */
const onlyFirst = (level: Level, inside: object) => ({
  ...level,
  index: 0,
  routes: [{ ...level.routes[0], state: inside }],
});

/** What covers the whole screen, over the pages with the tabs. */
const signedInLevel = () =>
  levelOf(
    levelOf((container?.current?.getRootState() as Level | undefined)?.routes[0])?.routes.find(
      (route) => route.name === "(app)",
    ),
  );

/**
 * Back to the tabs, on `tab` (its route, with a query if need be: `map?panel=ghost`): everything
 * over them closes, at any depth, and no second set of tabs is stacked. One step for the
 * navigation: a step per level would each start from the state before the others. `afresh`: without
 * what its address said before (the map without its あしあと).
 */
export function openTab(tab: string, { afresh = false } = {}): void {
  linkFollowed();
  const href = `/${tab.replace(/^\//, "")}`;
  const [name = "", query] = href.slice(1).split("?");
  const signedIn = signedInLevel();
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
    params: query
      ? Object.fromEntries(new URLSearchParams(query))
      : afresh
        ? undefined
        : had?.params,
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

/**
 * For a screen that covers the tabs and comes in the place of every page `name` under it, however it was
 * opened and whatever lies between: they close, and the way back leads to what was before them.
 */
export function takePlaceOf(name: string): void {
  const signedIn = signedInLevel();
  if (!signedIn?.key) return;
  let closed = false;
  const routes = signedIn.routes.flatMap((route) => {
    const pages = route.name === "(pages)" ? levelOf(route) : undefined;
    const left = pages?.routes.filter((page) => page.name !== name);
    if (!left || left.length === pages?.routes.length) return [route];
    closed = true;
    return left.length > 0
      ? [{ ...route, state: { ...pages, index: left.length - 1, routes: left } }]
      : [];
  });
  if (!closed) return;
  container?.current?.dispatch({
    ...CommonActions.reset({ ...signedIn, index: routes.length - 1, routes } as Parameters<
      typeof CommonActions.reset
    >[0]),
    target: signedIn.key,
  });
}

/** Opens an address of the app that came as data (a notification's, a link in a text): a tab is gone back to. */
export function openHref(href: string): void {
  if (isTabRoute(pathOf(href))) openTab(href);
  else {
    linkFollowed();
    router.push(href as Href);
  }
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
  else {
    linkFollowed();
    router.navigate(href as Href);
  }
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
