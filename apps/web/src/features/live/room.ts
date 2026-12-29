import { type QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import type { live } from "@tokuly/api";
import { followStream, LiveChats, reportWatching } from "@tokuly/core/live";
import { useEffect, useEffectEvent, useState } from "react";
import { deviceId, realtime } from "#/lib/realtime";
import { chatClient, streamClient, useBlockedIds } from "./api";

/** The chats of the streams open on this page (`LiveChats` of `@tokuly/core/live`). */
const liveChats = new LiveChats(chatClient);

/** The chat of a stream, oldest first: the latest page, then whatever is pushed. */
export function useChatMessages(streamId: string) {
  return useQuery(liveChats.query(streamId));
}

/** Adds a line the caller just sent (the push may come before or after the answer). */
export function addOwnMessage(queryClient: QueryClient, message: live.ChatMessage): void {
  liveChats.addOwn(queryClient, message);
}

/**
 * Keeps an open stream's page current (`followStream` of `@tokuly/core/live`). Returns the raid the
 * stream ended with, when it sent its viewers to another one.
 */
export function useLiveRoom(stream: live.Stream): live.Raid | null {
  const queryClient = useQueryClient();
  const [raid, setRaid] = useState<live.Raid | null>(null);
  // Signed-in viewers: whom they blocked, so the room can leave those lines out.
  useBlockedIds(Boolean(stream.viewer));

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

/** The viewer's heartbeat while a stream is on air (`reportWatching` of `@tokuly/core/live`). */
export function useWatchingReport(stream: live.Stream): void {
  const queryClient = useQueryClient();
  const report = useEffectEvent(() =>
    reportWatching({ queryClient, client: streamClient, stream, clientId: deviceId }),
  );
  const streamId = stream.summary?.id;
  const status = stream.summary?.status;
  useEffect(() => report(), [queryClient, streamId, status]);
}
