import { useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { EchoMemorySchema, echoWatch, type EchoWatch as Watch } from "@tokuly/core/happenings/echo";
import { serverNow } from "@tokuly/core/server/clock";
import { readStorage } from "@tokuly/core/stored";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { accountTimeZone } from "#/lib/account-time";
import { api } from "#/lib/api";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { useActiveSos, useFriendsById } from "../data";
import { ECHOED_KEY, useHappenings } from "../happenings-store";
import { useMeeting } from "../meet-store";
import { useSharing } from "../own-location";
import { useReplaying } from "../replay-store";
import { useMapUi } from "../ui-store";

/** What cannot be written down is remembered for as long as the page is open. */
let unwritten: Readonly<Record<string, number>> | null = null;

const memory = {
  read: () =>
    unwritten ?? readStorage(() => window.localStorage, ECHOED_KEY, EchoMemorySchema) ?? {},
  write: (next: Readonly<Record<string, number>>) => {
    try {
      window.localStorage.setItem(ECHOED_KEY, JSON.stringify(next));
      unwritten = null;
    } catch {
      unwritten = next;
    }
  },
};

const onVisibility = (changed: () => void) => {
  document.addEventListener("visibilitychange", changed);
  return () => document.removeEventListener("visibilitychange", changed);
};

/**
 * Finds what was posted where the viewer passes (`@tokuly/core/happenings/echo`) and hands it to the
 * layer's canvas. It is there only while this browser shares its position.
 */
export function EchoWatch() {
  const queryClient = useQueryClient();
  const viewerId = useMe()?.user?.id ?? "";
  const friends = useFriendsById();
  const { data: sos } = useActiveSos();
  const at = useLocations((state) => state.own);
  const told = useSharing((state) => state.delivery.at);
  const hidden = useSyncExternalStore(onVisibility, () => document.visibilityState !== "visible");
  const busy = useMapUi((state) => state.stack.length > 0);
  const replaying = useReplaying();
  const meeting = useMeeting();
  const calm = useHappenings((state) => state.calm || state.playing !== null);
  const drawn = useHappenings((state) => state.echoDrawn);
  const alarm = Boolean(sos?.mine || sos?.friends.length);
  const quiet = hidden || busy || replaying || meeting || calm || alarm;

  const watch = useRef<Watch | null>(null);
  useEffect(() => {
    const started = echoWatch({
      queryClient,
      client: () => api().service(feed.HappeningService),
      now: serverNow,
      memory,
      changed: (echo) => useHappenings.setState({ echo }),
    });
    watch.current = started;
    return () => started.stop();
  }, [queryClient]);
  useEffect(() => {
    watch.current?.see({
      viewerId,
      friendIds: new Set(Object.keys(friends)),
      zone: accountTimeZone(),
      at,
      told,
      quiet,
    });
  }, [viewerId, friends, at, told, quiet]);
  useEffect(() => {
    if (drawn) watch.current?.drawn(drawn);
  }, [drawn]);
  return null;
}
