import { geo, social } from "@tokuly/api";
import { readFriends } from "@tokuly/core/map";
import { AppState } from "react-native";
import { sharesFromHere } from "#/features/map/sharing";
import { api } from "#/lib/api";
import { homeWidgets } from "#/platform/home-widget";
import { lastPosition } from "#/platform/location";
import { snapshotOf } from "./snapshot";
import {
  clearUnlessOf,
  clearWidget,
  lookForWidgets,
  readSnapshot,
  redraw,
  show,
  showNotSharing,
} from "./widget";

/**
 * Asks the server what the map would show now, as the account in use, and keeps it for the widget:
 * for when no screen does (`./follow.ts`). A server that does not answer leaves what was shown, with
 * ages that say how old it is.
 */
async function refreshFromServer(): Promise<void> {
  const account = api();
  const { session } = account;
  // One refresh, not a restore: that would wait out a rate limit, longer than Android lets this run.
  if (session.state.status !== "signedIn") await session.refresh();
  // Another account took over meanwhile (`./lifecycle.ts` cleared the widget): this is not its answer.
  const left = () => api() !== account || session.state.status !== "signedIn";
  const { state } = session;
  if (api() !== account) return;
  if (state.status === "signedOut") return clearWidget();
  if (state.status !== "signedIn") return;
  const { sessionId } = state;
  await clearUnlessOf(sessionId);
  if (!(await sharesFromHere(state.me.user?.id ?? ""))) {
    if (!left()) await showNotSharing(sessionId);
    return;
  }
  // Asked as the account this began as, whoever is in use when the answers are back.
  const places = account.service(geo.LocationService);
  try {
    const [{ locations }, friends, ghost, own] = await Promise.all([
      places.listFriendLocations({}),
      readFriends(() => account.service(social.FriendService)),
      places.getGhostSettings({}),
      lastPosition(),
    ]);
    if (left()) return;
    const byId = Object.fromEntries(locations.map((location) => [location.userId, location]));
    const map = { friends, locations: byId, own, ghost };
    const { snapshot, faces } = snapshotOf(sessionId, map, readSnapshot(), Date.now());
    await show(snapshot, faces);
  } catch (error) {
    // The server ended the session: what the widget shows was that account's.
    if (api() === account && session.state.status === "signedOut") await clearWidget();
    else console.warn("Could not refresh the widget.", error);
  }
}

let underWay: Promise<void> | null = null;

/** Several widgets are told of at once: they share one refresh. */
function refreshOnce(): Promise<void> {
  underWay ??= refreshFromServer().finally(() => {
    underWay = null;
  });
  return underWay;
}

type Task = Parameters<
  Parameters<NonNullable<typeof homeWidgets>["registerWidgetTaskHandler"]>[0]
>[0];

/** What Android starts the app for, with or without a screen: a widget was added, resized, removed, or is due. */
export async function onWidgetTask({ widgetAction }: Pick<Task, "widgetAction">): Promise<void> {
  const placed = await lookForWidgets();
  if (widgetAction === "WIDGET_DELETED") {
    if (!placed) await clearWidget();
    return;
  }
  // At once, with the ages of now: the server may take its time, or not answer.
  await redraw();
  if (widgetAction !== "WIDGET_ADDED" && widgetAction !== "WIDGET_UPDATE") return;
  // On screen the app follows its own map.
  if (AppState.currentState !== "active") await refreshOnce();
}

homeWidgets?.registerWidgetTaskHandler(onWidgetTask);
