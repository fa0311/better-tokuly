import { useQueryClient } from "@tanstack/react-query";
import {
  applyInboxChange,
  entryReceived,
  NOTIFY_CATEGORIES,
  notifyKeys,
  rereadInbox,
  storeUnread,
  withRead,
  withReceived,
  withRemoved,
} from "@tokuly/core/notifications";
import { shouldAnnounce } from "@tokuly/core/notifications/announce";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import { reread } from "@tokuly/core/query";
import { serverNow } from "@tokuly/core/server/clock";
import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import { useLive } from "#/features/chat/live";
import { openHref } from "#/features/navigation/tabs-under";
import { dismissAnnounced } from "#/lib/announced";
import { useAppActive } from "#/lib/app-state";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";
import {
  dismissEnded,
  forgetOpeningTap,
  onPushTap,
  prepareChannels,
  setIconBadge,
  showWhileOpen,
} from "#/platform/notifications";
import { announce } from "./announcement";
import { markRead, useUnread } from "./data";
import { noteHeard, saidByApp } from "./heard";
import { usePushRegistration } from "./push";
import { pushRoute } from "./target";

/** The kind of a push whose account hides what its pushes say: it names no entry. */
const HIDDEN = "notification";

/**
 * What a push does while the app is open. One about the conversation being read, or of a kind that what is
 * open says itself as the connection brings it, stays quiet, and so does one of an inbox entry that the app
 * said in a toast (`announce`): it is said once. An SOS is still heard. Without the connection, and for
 * what has no entry (a message, a call, a test), the push is all there is.
 */
export async function whileOpen({
  kind,
  path,
  notificationId,
}: {
  kind: string;
  path: string;
  notificationId: string;
}) {
  const route = pushRoute(path);
  if (useLive.getState().readingIds.some((id) => route === `/chat/${id}`))
    return { banner: false, sound: false };
  const said =
    realtime().connectionStatus === "connected" &&
    (isSaidHere(kind) ||
      ((notificationId !== "" || kind === HIDDEN) && (await saidByApp(notificationId))));
  return { banner: !said, sound: !said || kind === "geo.sos" };
}

/** Taps already followed: a tap is followed once, even when the signed-in tree starts over. */
const followed = new Set<string>();

/**
 * Notifications, for as long as an account is signed in: the inbox and its
 * unread count follow the realtime connection, a new entry is said in a toast, the icon badge follows the
 * count, this device's push registration follows the account's choice, and
 * a tap on a push opens the screen it is about.
 */
export function useNotificationsSync(): void {
  const queryClient = useQueryClient();
  const unread = useUnread();
  const active = useAppActive();
  const here = useRef("");
  here.current = usePathname();
  usePushRegistration();

  // iOS runs none of the app's code when a notification's time is over: what ended goes when the app is opened.
  useEffect(() => {
    if (active) void dismissEnded(serverNow()).catch(() => {});
  }, [active]);

  useEffect(() => {
    void setIconBadge(unread.total).catch(() => {});
  }, [unread.total]);

  useEffect(() => {
    // One Android channel per category the server sends pushes in.
    void prepareChannels(
      Object.fromEntries(
        NOTIFY_CATEGORIES.map((category) => [category, i18n.t(`mobile:push.channels.${category}`)]),
      ),
    ).catch(() => {});
    showWhileOpen(whileOpen);
  }, []);

  useEffect(() => {
    const client = realtime();
    const off = client.onFrame((frame) => {
      if (frame.topic) return;
      if (frame.body.case === "welcome") {
        // Whatever was sent while the connection was down (or not up yet) is caught up here.
        void reread(queryClient, [notifyKeys.unread]);
        rereadInbox(queryClient);
        return;
      }
      if (frame.body.case !== "notify") return;
      const event = frame.body.value.event;
      switch (event.case) {
        case "received": {
          const entry = entryReceived(event.value, i18n.language);
          if (!entry) break;
          applyInboxChange(queryClient, (pages, f) => withReceived(pages, entry, f));
          const looking = AppState.currentState === "active";
          if (looking) noteHeard(entry.id);
          if (shouldAnnounce(event.value, { path: here.current, looking }))
            announce(queryClient, entry);
          break;
        }
        case "read": {
          const ids = new Set(event.value.notificationIds);
          if (event.value.bulk) rereadInbox(queryClient);
          else applyInboxChange(queryClient, (pages, f) => withRead(pages, ids, f));
          dismissAnnounced(event.value.notificationIds);
          break;
        }
        case "removed": {
          const ids = new Set(event.value.notificationIds);
          if (event.value.bulk) rereadInbox(queryClient);
          else applyInboxChange(queryClient, (pages) => withRemoved(pages, ids));
          dismissAnnounced(event.value.notificationIds);
          break;
        }
        default:
          return;
      }
      storeUnread(queryClient, event.value.unread);
    });
    client.start();
    return off;
  }, [queryClient]);

  // A tap on a push: the entry becomes read and its screen opens.
  useEffect(
    () =>
      onPushTap((tap) => {
        if (followed.has(tap.key)) return;
        followed.add(tap.key);
        forgetOpeningTap();
        if (tap.notificationId)
          void markRead(queryClient, { ids: [tap.notificationId] }).catch(() => {});
        openHref(pushRoute(tap.path));
      }),
    [queryClient],
  );
}
