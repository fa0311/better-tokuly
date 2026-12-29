import type { QueryClient, QueryKey } from "@tanstack/query-core";
import { errorReason, live } from "@tokuly/api";
import { type ClientSource, followTopic, reread, type TopicConnection } from "../query";
import { type LiveChats, patchStream, refreshStream } from "./cache";
import { liveKeys } from "./keys";

const { StreamStatus } = live;

export interface StreamRoomOptions {
  queryClient: QueryClient;
  connection: TopicConnection;
  chats: LiveChats;
  stream: live.Stream;
  /** Every event of the stream, after it changed what is loaded. */
  onEvent?(event: live.LiveEvent["event"]): void;
  /** What the screen reads of the stream besides the page, its chat, its polls and its gifts. */
  alsoRead?: readonly QueryKey[];
}

/**
 * Keeps an open stream current until the returned function is called: applies what is pushed on its topic
 * (numbers, chat, pins, polls, the end) and reads it again after a gap in the connection. The streamer's own
 * events (`encoder_state`, their stream changed) are told wherever they are, not here.
 */
export function followStream({
  queryClient,
  connection,
  chats,
  stream,
  onEvent,
  alsoRead = [],
}: StreamRoomOptions): () => void {
  const streamId = stream.summary?.id;
  const topic = stream.realtimeTopic;
  if (!topic || !streamId) return () => {};
  return followTopic(connection, topic, {
    onFrame: ({ topic: of, body }) => {
      if (body.case !== "live") return;
      const { event } = body.value as live.LiveEvent;
      if (of === topic) {
        chats.apply(queryClient, streamId, event);
        onEvent?.(event);
      }
      // Sent to this person alone: their standing in the chat.
      else if (!of && event.case === "chatRestrictionChanged") refreshStream(queryClient, streamId);
    },
    // A poll may have opened or closed meanwhile, and a reconnect missed the person's own events too.
    onSubscribed: () => {
      refreshStream(queryClient, streamId);
      void reread(queryClient, [
        liveKeys.chat(streamId),
        liveKeys.polls(streamId),
        liveKeys.received,
        ...alsoRead,
      ]);
    },
    // Blocked by the streamer, unfriended, narrowed to members, deleted: the page is read again and
    // lands where a stranger would (as when a watching report says so).
    onRevoked: () => refreshStream(queryClient, streamId),
  });
}

/** How often a viewer reports when the server does not say. */
const REPORT_EVERY_S = 15;

export interface WatchingOptions {
  queryClient: QueryClient;
  /** The API of the account that opened the page: every report is made with it. */
  client: ClientSource<typeof live.LiveStreamService>;
  stream: live.Stream;
  /** The ID of this device, the same for every stream. */
  clientId(): string | Promise<string>;
  /** Whether the account that opened the page is still the one in use: when it is not, reporting ends. */
  inUse?(): boolean;
}

/**
 * The viewer's heartbeat while a stream is on air, until the returned function is called: it keeps them in
 * the audience and brings fresh numbers and playback URLs (the token of a restricted stream lasts a quarter
 * of an hour). The server drops a viewer whose reports stop.
 */
export function reportWatching({
  queryClient,
  client,
  stream,
  clientId,
  inUse = () => true,
}: WatchingOptions): () => void {
  const streamId = stream.summary?.id;
  if (!streamId || stream.summary?.status !== StreamStatus.LIVE) return () => {};
  let everySeconds = stream.reportIntervalSeconds || REPORT_EVERY_S;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const report = async () => {
    try {
      const id = await clientId();
      if (stopped || !inUse()) return;
      const answer = await client().reportWatching({ streamId, clientId: id });
      if (stopped) return;
      everySeconds = answer.reportIntervalSeconds || everySeconds;
      patchStream(queryClient, streamId, (current) => ({
        ...current,
        // The next media session opens with these; the one that is playing is left alone.
        playback: answer.playback ?? current.playback,
        summary: current.summary && {
          ...current.summary,
          viewerCount: answer.viewerCount,
          likeCount: answer.likeCount,
        },
      }));
      if (answer.status !== StreamStatus.LIVE) refreshStream(queryClient, streamId);
    } catch (error) {
      if (stopped) return;
      // Gone for this viewer (unfriended, blocked, made private, deleted): the page is read again and
      // lands where a stranger would. Anything else is made up for next time.
      if (errorReason(error) === "STREAM_NOT_FOUND") {
        refreshStream(queryClient, streamId);
        return;
      }
    }
    timer = setTimeout(() => void report(), everySeconds * 1000);
  };
  void report();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
