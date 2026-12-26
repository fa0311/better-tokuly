import { useQueryClient } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import {
  type EchoMemory,
  EchoMemorySchema,
  echoWatch,
  type EchoWatch as Watch,
} from "@tokuly/core/happenings/echo";
import { serverNow } from "@tokuly/core/server/clock";
import { parseJson } from "@tokuly/core/stored";
import { useEffect, useRef } from "react";
import { usePlanZone } from "#/features/plans/data";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";
import { useActiveSos, useFriendsById } from "../data";
import { useLocations } from "../locations-store";
import { useMeeting } from "../meet-store";
import { useReplaying } from "../replay-store";
import { useSharing } from "../sharing";
import { ECHOED_KEY, useHappenings } from "./store";
import { useWatched } from "./watched";

/** What echoed on this phone, read from its storage once: it is asked for with every step. */
function phoneMemory(): { read(): EchoMemory; write(next: EchoMemory): void } {
  let echoed: EchoMemory = {};
  try {
    echoed = parseJson(EchoMemorySchema, readSecureNow(ECHOED_KEY)) ?? {};
  } catch {
    // Remembered from here on.
  }
  return {
    read: () => echoed,
    write: (next) => {
      echoed = next;
      void writeSecure(ECHOED_KEY, JSON.stringify(next)).catch(() => {});
    },
  };
}

/** Finds what was posted where the viewer passes (`@tokuly/core/happenings/echo`), as the web's does. */
export function EchoWatch({ busy }: { busy: boolean }) {
  const queryClient = useQueryClient();
  const viewerId = useMe()?.user?.id ?? "";
  const friendIds = Object.keys(useFriendsById()).sort().join();
  const zone = usePlanZone();
  const { data: sos } = useActiveSos();
  const at = useLocations((state) => state.own);
  const told = useSharing((state) => state.delivery.at);
  const watched = useWatched();
  const replaying = useReplaying();
  const meeting = useMeeting();
  const calm = useHappenings((state) => state.calm || state.playing !== null);
  const drawn = useHappenings((state) => state.echoDrawn);
  const alarm = Boolean(sos?.mine || sos?.friends.length);
  const quiet = !watched || busy || replaying || meeting || calm || alarm;

  const watch = useRef<Watch | null>(null);
  useEffect(() => {
    const started = echoWatch({
      queryClient,
      client: () => api().service(feed.HappeningService),
      now: serverNow,
      memory: phoneMemory(),
      changed: (echo) => useHappenings.setState({ echo }),
    });
    watch.current = started;
    return () => started.stop();
    // Another account has a memory of its own.
  }, [queryClient, viewerId]);
  useEffect(() => {
    watch.current?.see({
      viewerId,
      friendIds: new Set(friendIds.split(",")),
      zone,
      at,
      told,
      quiet,
    });
  }, [viewerId, friendIds, zone, at, told, quiet]);
  useEffect(() => {
    if (drawn) watch.current?.drawn(drawn);
  }, [drawn]);
  return null;
}
