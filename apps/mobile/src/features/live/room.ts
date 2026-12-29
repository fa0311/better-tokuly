import { useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { followStream, LiveChats, reportWatching } from "@tokuly/core/live";
import { useEffect, useEffectEvent, useState } from "react";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { realtime } from "#/lib/realtime";
import { deviceId } from "#/platform/device";
import { chatClient, useBlockedIds } from "./data";

/**
 * The chats of the streams open in the app (`LiveChats` of
 * `@tokuly/core/live`). Its client is `api()` at each read: a switch starts
 * the signed-in tree over, and with it every open chat.
 */
export const liveChats = new LiveChats(chatClient);

/** The chat of a stream, oldest first: the latest page, then whatever is pushed. */
export function useChatMessages(streamId: string) {
  return useQuery(liveChats.query(streamId));
}

/**
 * Keeps an open stream current (`followStream` of `@tokuly/core/live`). Returns the raid the stream
 * ended with, when it sent its viewers to another one.
 */
export function useLiveRoom(stream: live.Stream): live.Raid | null {
  const queryClient = useQueryClient();
  const [raid, setRaid] = useState<live.Raid | null>(null);
  // Whom the viewer blocked, so the room can leave those lines out.
  useBlockedIds();

  const follow = useEffectEvent(() =>
    followStream({
      queryClient,
      connection: realtime(),
      chats: liveChats,
      stream,
      onEvent: (event) => event.case === "raid" && setRaid(event.value),
    }),
  );
  const streamId = stream.summary?.id;
  useEffect(() => follow(), [queryClient, stream.realtimeTopic, streamId]);
  return raid;
}

/** A stream being watched: whose heartbeat it is, and how it stops. */
interface Watching {
  account: Account;
  stop(): void;
}

const watchings = new Set<Watching>();

/**
 * Ends the heartbeats of what `account` is watching, before it leaves the
 * device (`lifecycle.ts`). Afterwards its API object would ask for a new
 * token with whatever the device keeps for the next account.
 */
export function stopWatching(account: Account): void {
  for (const watching of watchings) if (watching.account.api === account.api) watching.stop();
}

/**
 * The viewer's heartbeat while a stream is on air and on screen (`reportWatching` of
 * `@tokuly/core/live`). The watching belongs to the account that opened the screen: every beat is
 * made with its API, only while it is the one in use, and none follows once it leaves
 * (`stopWatching`), though the screen may close a moment later.
 */
export function useWatchingReport(stream: live.Stream, enabled: boolean): void {
  const queryClient = useQueryClient();
  const watch = useEffectEvent(() => {
    const account = currentAccount();
    if (!account) return;
    const client = account.api.service(live.LiveStreamService);
    const stop = reportWatching({
      queryClient,
      client: () => client,
      stream,
      clientId: deviceId,
      inUse: () => isActive(account),
    });
    const watching = { account, stop };
    watchings.add(watching);
    return () => {
      stop();
      watchings.delete(watching);
    };
  });
  const streamId = stream.summary?.id;
  const status = stream.summary?.status;
  useEffect(() => (enabled ? watch() : undefined), [queryClient, streamId, status, enabled]);
}
