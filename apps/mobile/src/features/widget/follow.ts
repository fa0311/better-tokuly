import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AppState } from "react-native";
import { useNewest } from "#/components/identity";
import { useAllFriends, useGhostSettings } from "#/features/map/data";
import { useLocations } from "#/features/map/locations-store";
import { sharesHere, useSharing } from "#/features/map/sharing";
import { useSessionStore } from "#/features/session/store";
import { snapshotOf } from "./snapshot";
import {
  clearUnlessOf,
  clearWidget,
  lookForWidgets,
  readSnapshot,
  show,
  showNotSharing,
  usePlaced,
} from "./widget";

/** How often friends who move are drawn anew while the app is on screen, over the widget. */
const PACE_MS = 30_000;

/**
 * While someone is signed in the widget shows what the app's map holds: at once when somebody it
 * shows leaves the map, or sharing stops or starts; as they move, now and then; and as the app
 * leaves the screen, which is when the widget is seen again.
 */
export function useWidgetFollowsMap(): void {
  const placed = usePlaced((state) => state.placed);
  const newest = useNewest();
  const { i18n } = useTranslation();
  const { language } = i18n;
  const { data: friends } = useAllFriends(placed);
  const { data: ghost } = useGhostSettings(placed);
  const userId = useSessionStore(({ state }) =>
    state.status === "signedIn" ? state.me.user?.id : undefined,
  );
  const sessionId = useSessionStore(({ state }) =>
    state.status === "signedIn" ? state.sessionId : undefined,
  );
  const sharing = useSharing((state) => (state.userId === userId ? sharesHere(state) : null));

  useEffect(() => {
    void lookForWidgets();
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active") void lookForWidgets();
    });
    return () => {
      appState.remove();
      // The server ended the session: nobody else may hear of it (`./lifecycle.ts`).
      if (useSessionStore.getState().state.status !== "signedIn") void clearWidget();
    };
  }, []);

  // The app may have been stopped between one account leaving and the next coming in.
  useEffect(() => {
    if (sessionId) void clearUnlessOf(sessionId);
  }, [sessionId]);

  // `language` is among what it hangs on because another one words it all anew.
  useEffect(() => {
    if (!placed || !sessionId || sharing === null) return;
    if (!sharing) {
      void showNotSharing(sessionId);
      return;
    }
    if (!friends) return;
    const draw = () => {
      const { locations, own, heard } = pins();
      // Until then there are only the pins of the last run: the widget may know better.
      if (!heard) return;
      const known = friends.map((friend) => ({
        ...friend,
        user: newest(friend).user as typeof friend.user,
      }));
      const map = { friends: known, locations, own, ghost };
      const { snapshot, faces } = snapshotOf(sessionId, map, readSnapshot(), Date.now());
      void show(snapshot, faces);
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const drawNow = () => {
      clearTimeout(timer);
      timer = undefined;
      draw();
    };
    drawNow();
    const offPins = useLocations.subscribe((state, before) => {
      if (state.friends === before.friends && state.heard === before.heard) return;
      const gone = Object.keys(before.friends).some((id) => !state.friends[id]);
      if (gone || !before.heard) drawNow();
      else timer ??= setTimeout(drawNow, PACE_MS);
    });
    const appState = AppState.addEventListener("change", (state) => {
      if (state !== "active") drawNow();
    });
    return () => {
      clearTimeout(timer);
      offPins();
      appState.remove();
    };
  }, [placed, sessionId, sharing, friends, ghost, language, newest]);
}

function pins() {
  const { friends: locations, own, heard } = useLocations.getState();
  return { locations, own, heard };
}
