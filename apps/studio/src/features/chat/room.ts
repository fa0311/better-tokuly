import { type QueryClient, queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import {
  LiveChats,
  liveKeys,
  liveQueries,
  pushedEncoder,
  pushedStream,
  refreshStream,
  storeClip,
} from "@tokuly/core/live";
import { reread } from "@tokuly/core/query";
import { useEffect } from "react";
import { toast } from "sonner";
import { analyticsClient, chatClient, friendClient } from "#/lib/api";
import { every } from "#/lib/clock";
import i18n from "#/lib/i18n";
import { realtime } from "#/lib/realtime";

const { ChatMessageKind, ClipStatus, StreamStatus } = live;

/** The chats of the streams open in the studio (`LiveChats` of `@tokuly/core/live`). */
const liveChats = new LiveChats(chatClient);

/** A stream's chat, oldest first: the latest page, then whatever is pushed. */
export function useChat(streamId: string) {
  return useQuery(liveChats.query(streamId));
}

/** Adds a line the streamer just sent (its push may come before or after the answer). */
export function addOwnMessage(queryClient: QueryClient, message: live.ChatMessage): void {
  liveChats.addOwn(queryClient, message);
}

/**
 * The stream's running totals (gifts above all). Nothing pushes them; a
 * pushed gift has the query read again, which replaces a read on its way.
 */
export function useRealtimeStats(streamId: string, enabled: boolean) {
  return useQuery({ ...realtimeStats(streamId), enabled });
}

const realtimeStats = (streamId: string) =>
  queryOptions({
    queryKey: liveKeys.realtimeStats(streamId),
    queryFn: async ({ signal }) =>
      (await analyticsClient().getRealtimeStats({ streamId }, { signal })).stats ?? null,
  });

/**
 * Reads the totals again and again, for as long as the stream is on air: this is what tells the
 * server that the streamer has its dashboard open, so that a gift does not alert their phone too.
 * One reading holds for three report intervals (`docs/domains/live.md#notifications`). It goes on
 * while the window is hidden (`lib/clock`): the Studio has notices of its own then
 * (`features/notices`). Returns what ends it.
 */
export function keepDashboardOpen(queryClient: QueryClient, stream: live.Stream): () => void {
  if (stream.summary?.status !== StreamStatus.LIVE) return () => {};
  const read = () =>
    void queryClient.fetchQuery({ ...realtimeStats(stream.summary?.id ?? ""), staleTime: 0 }).catch(
      // Read again at the next turn.
      () => {},
    );
  read();
  return every((stream.reportIntervalSeconds || 15) * 1000, read);
}

/**
 * Keeps an open stream current while the studio shows it: subscribes to its
 * topic and applies what is pushed (numbers, chat, pins, settings, the end),
 * and reads the stream, its chat, its totals and its polls again whenever the
 * subscription is in effect anew (`docs/domains/realtime.md#client-contract`).
 */
export function useStudioRoom(stream: live.Stream): void {
  const queryClient = useQueryClient();
  const streamId = stream.summary?.id ?? "";
  const channelId = stream.summary?.channel?.id ?? "";
  const topic = stream.realtimeTopic;
  // Pushed lines of people the streamer blocked stay out (`LiveChats.apply`).
  useQuery(liveQueries.blocked(friendClient));

  useEffect(() => {
    if (!topic || !streamId) return;
    const offFrame = realtime.onFrame((frame) => {
      if (frame.body.case !== "live" || frame.topic !== topic) return;
      const event = frame.body.value.event;
      liveChats.apply(queryClient, streamId, event);
      if (event.case === "chatMessage" && event.value.kind === ChatMessageKind.GIFT)
        void reread(queryClient, [liveKeys.realtimeStats(streamId)]);
    });
    const { release } = realtime.subscribe(topic, {
      onSubscribed: () => {
        refreshStream(queryClient, streamId);
        // The polls and gifts too: some may have come or gone while the subscription was away.
        void reread(queryClient, [
          liveKeys.chat(streamId),
          liveKeys.realtimeStats(streamId),
          liveKeys.polls(streamId),
          liveKeys.receivedGifts(channelId, streamId),
        ]);
      },
      onRevoked: () => refreshStream(queryClient, streamId),
    });
    return () => {
      offFrame();
      release();
    };
  }, [queryClient, topic, streamId, channelId]);
}

/**
 * What the live domain tells the streamer alone, about any of their streams:
 * one changed (went on air from OBS, ended, was edited), the encoder came or
 * went, a clip they cut is ready or failed (`openClip` shows it). Returns the unsubscribe.
 */
export function followOwnStreams(
  queryClient: QueryClient,
  openClip: (clipId: string) => void,
): () => void {
  return realtime.onFrame((frame) => {
    if (frame.body.case !== "live" || frame.topic) return;
    const event = frame.body.value.event;
    if (event.case === "streamUpdated") {
      pushedStream(queryClient, event.value);
    } else if (event.case === "encoderState") {
      pushedEncoder(queryClient, event.value);
    } else if (event.case === "clipUpdated") {
      const clip = event.value;
      storeClip(queryClient, clip);
      if (clip.status === ClipStatus.READY)
        toast.success(i18n.t("live:clip.readyToast", { title: clip.title }), {
          action: { label: i18n.t("live:clip.open"), onClick: () => openClip(clip.shortId) },
        });
      else if (clip.status === ClipStatus.FAILED)
        toast.error(i18n.t("live:clip.failedToast", { title: clip.title }));
    }
  });
}
