import type { QueryClient } from "@tanstack/query-core";
import {
  beingPrepared,
  type common,
  errorReason,
  live,
  type social,
  type video,
} from "@tokuly/api";
import { type ClientSource, journal, nextCursor, pushTo, pushToAll, reread } from "../query";
import { isOpenStreamVisibility } from "./details";
import { liveKeys } from "./keys";
import { addChatMessages, mergePoll, removeChatMessage, removeChatUser } from "./model";
import { VIEWERS_PAGE, viewersRereadMs, viewersTurn } from "./viewers";

const { ChatMessageKind, ClipStatus } = live;

/** What a list of clips was cut from, or by whom. */
export type ClipsOf = "stream" | "video" | "channel" | "creator";
const CLIP_FILTERS = {
  stream: "streamId",
  video: "videoId",
  channel: "channelId",
  creator: "creatorId",
} as const;

/**
 * Live streams in the query cache: a stream page under whichever ID it was
 * opened with (the UUID or the short ID), its chat, and what a pushed
 * `LiveEvent` does to both. Both are read through the journal and changed
 * through `pushTo`, so a read on its way cannot undo a push (a deleted line
 * back as the pin, a pin change gone back: `docs/domains/realtime.md#client-contract`).
 */

/** What a read for the streamer and the moderators is given. */
interface ModerationRead {
  client: QueryClient;
  signal: AbortSignal;
}

/**
 * After a refusal on the moderation page: someone dismissed meanwhile is told so by the server, and
 * the channels they moderate are read again, which takes the channel and its lists off the screen.
 */
export function checkStanding(queryClient: QueryClient, error: unknown): void {
  if (errorReason(error) === "NOT_A_MODERATOR")
    void queryClient.invalidateQueries({ queryKey: liveKeys.moderatedChannels });
}

/** Query options of the live domain. Each app adds `enabled` and its hooks around them. */
export const liveQueries = {
  /**
   * A stream page as the caller sees it; `null` when it does not exist (or is
   * not theirs to see). `streamId` is the UUID or the short ID.
   */
  stream: (client: ClientSource<typeof live.LiveStreamService>, streamId: string) => ({
    queryKey: liveKeys.stream(streamId),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<live.Stream | null> => {
      try {
        return (await client().getStream({ streamId }, { signal })).stream ?? null;
      } catch (error) {
        if (errorReason(error) === "STREAM_NOT_FOUND") return null;
        throw error;
      }
    },
    persister: journal,
    // Where no realtime connection can be made, nothing says that it changed: whoever comes back to
    // the page reads it again, however lately it was read. (`followStream` reads after a gap.)
    refetchOnWindowFocus: "always" as const,
  }),

  /** Friends' streams (friends-only ones included): on air first, then the scheduled ones. */
  friendStreams: (client: ClientSource<typeof live.LiveStreamService>) => ({
    queryKey: liveKeys.friends,
    queryFn: async () => (await client().listFriendStreams({ page: { limit: 20 } })).streams,
    staleTime: 30_000,
  }),

  /** Every stream of a channel, whatever its state, newest first. */
  channelStreams: (client: ClientSource<typeof live.LiveStreamService>, channelId: string) => ({
    queryKey: liveKeys.channelStreams(channelId, live.StreamStatus.UNSPECIFIED),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listChannelStreams(
        { channelId, page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: channelId !== "",
  }),

  /**
   * How the streams of a channel that went on air did, in their headline numbers, newest first.
   * Nothing pushes them, and one on air moves on: read again whenever they are shown.
   */
  reports: (client: ClientSource<typeof live.LiveAnalyticsService>, channelId: string) => ({
    queryKey: liveKeys.reports(channelId),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listStreamReports({ channelId, page: { cursor: pageParam, limit: 20 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: channelId !== "",
    staleTime: 0,
  }),

  /**
   * How one stream went; `null` until its numbers are in, and for a stream that is not the
   * caller's.
   */
  analytics: (client: ClientSource<typeof live.LiveAnalyticsService>, streamId: string) => ({
    queryKey: liveKeys.analytics(streamId),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<live.StreamAnalytics | null> => {
      try {
        return (await client().getStreamAnalytics({ streamId }, { signal })).analytics ?? null;
      } catch (error) {
        const reason = errorReason(error);
        if (reason === "ANALYTICS_UNAVAILABLE" || reason === "STREAM_NOT_FOUND") return null;
        throw error;
      }
    },
  }),

  /** One clip; `null` when it does not exist or its source is not the caller's to see. */
  clip: (client: ClientSource<typeof live.ClipService>, clipId: string) => ({
    queryKey: liveKeys.clip(clipId),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<live.Clip | null> => {
      try {
        return (await client().getClip({ clipId }, { signal })).clip ?? null;
      } catch (error) {
        if (errorReason(error) === "CLIP_NOT_FOUND") return null;
        throw error;
      }
    },
    // One still being cut is asked for again until it is ready or failed: its creator is told by a
    // push as well (`storeClip`), anyone else looking at it has only this.
    refetchInterval: (query: { state: { data?: live.Clip | null } }) =>
      query.state.data?.status === ClipStatus.PROCESSING ? 4000 : (false as const),
    enabled: clipId !== "",
  }),

  /** The clips of something, newest first. */
  clips: (client: ClientSource<typeof live.ClipService>, of: ClipsOf, id: string) => ({
    queryKey: liveKeys.clipList(of, id),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listClips(
        {
          filter: { case: CLIP_FILTERS[of], value: id },
          page: { cursor: pageParam, limit: 24 },
        },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: id !== "",
  }),

  /**
   * The archive video of a stream as the caller may see it; `null` when it is gone, not theirs to
   * watch, or not to anybody but its owner yet.
   */
  archive: (client: ClientSource<typeof video.VideoService>, videoId: string) => ({
    queryKey: liveKeys.archive(videoId),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<video.Video | null> => {
      try {
        return (await client().getVideo({ videoId }, { signal })).video ?? null;
      } catch (error) {
        if (errorReason(error) === "VIDEO_NOT_FOUND" || beingPrepared(error)) return null;
        throw error;
      }
    },
    enabled: videoId !== "",
    // While the recording is still being made there is nothing to play yet.
    refetchInterval: (query: { state: { data?: video.Video | null } }) =>
      query.state.data && !query.state.data.playback ? 8000 : (false as const),
  }),

  /**
   * Where a stream's audience could be raided to: streams on air, the
   * caller's friends' first, never `streamId` itself.
   */
  raidTargets: (client: ClientSource<typeof live.LiveStreamService>, streamId: string) => ({
    queryKey: liveKeys.raidTargets(streamId),
    queryFn: async ({ signal }: { signal: AbortSignal }): Promise<live.StreamSummary[]> => {
      const [friends, everyone] = await Promise.all([
        client().listFriendStreams({ page: { limit: 20 } }, { signal }),
        client().listLiveStreams({ page: { limit: 30 } }, { signal }),
      ]);
      const seen = new Set<string>([streamId]);
      return [...friends.streams, ...everyone.streams].filter((candidate) => {
        if (candidate.status !== live.StreamStatus.LIVE || seen.has(candidate.id)) return false;
        // The whole audience must be able to follow: a friends-only stream is refused.
        if (!isOpenStreamVisibility(candidate.visibility)) return false;
        seen.add(candidate.id);
        return true;
      });
    },
  }),

  /**
   * A stream's polls, newest first (the open one among them). Read again
   * whenever one is pushed or answered (`apply`, `storePoll`).
   */
  polls: (client: ClientSource<typeof live.LivePollService>, streamId: string) => ({
    queryKey: liveKeys.polls(streamId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listPolls({ streamId, page: { limit: 30 } }, { signal })).polls,
  }),

  /**
   * What an encoder needs to send this stream (the key and the addresses that carry it), for its
   * owner. Secrets: gone from the cache as soon as nothing shows them.
   */
  ingest: (client: ClientSource<typeof live.LiveStreamService>, streamId: string) => ({
    queryKey: liveKeys.ingest(streamId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getIngestInfo({ streamId }, { signal })).ingest ?? null,
    persister: journal,
    staleTime: 60_000,
    gcTime: 0,
    // A reason (not the owner, no such stream) is the answer; the network or a restart is not.
    retry: (failures: number, error: unknown) => errorReason(error) === undefined && failures < 2,
  }),

  /**
   * Who is watching a stream on air, for the streamer and the channel's moderators. Nothing pushes
   * the list: it is read again while it is shown (`viewersRereadMs`), and whenever it is shown
   * again. Who watched a moment ago is not kept once it is closed. Whoever is refused as no moderator any more has the stream read again, which
   * says so and takes the list away.
   */
  viewers: (client: ClientSource<typeof live.LiveStreamService>, streamId: string) => ({
    queryKey: liveKeys.viewers(streamId),
    queryFn: async ({
      client: queryClient,
      pageParam,
      signal,
    }: ModerationRead & { pageParam: string }) => {
      await viewersTurn(signal);
      try {
        return await client().listViewers(
          { streamId, page: { cursor: pageParam, limit: VIEWERS_PAGE } },
          { signal },
        );
      } catch (error) {
        if (errorReason(error) === "NOT_A_MODERATOR") refreshStream(queryClient, streamId);
        throw error;
      }
    },
    initialPageParam: "",
    getNextPageParam: nextCursor,
    refetchInterval: (query: { state: { data?: { pages: unknown[] } } }) =>
      viewersRereadMs(query.state.data?.pages.length ?? 1),
    staleTime: 0,
    gcTime: 0,
  }),

  /**
   * The gifts a channel received (`streamId`: on that stream alone), newest first, each page with
   * what they add up to. Read again with every pushed gift (`LiveChats.apply`).
   */
  receivedGifts: (
    client: ClientSource<typeof live.LiveGiftService>,
    channelId: string,
    streamId = "",
  ) => ({
    queryKey: liveKeys.receivedGifts(channelId, streamId),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listReceivedGifts(
        { channelId, streamId, page: { cursor: pageParam, limit: 30 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: channelId !== "",
  }),

  /** Who helps keep a channel's chats in order. */
  moderators: (client: ClientSource<typeof live.LiveChatService>, channelId: string) => ({
    queryKey: liveKeys.moderators(channelId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listModerators({ channelId }, { signal })).moderators,
  }),

  /**
   * The channels the caller was appointed a moderator of; read on every visit, since nothing pushes
   * it. What was read of a channel they no longer moderate goes with it.
   */
  moderatedChannels: (client: ClientSource<typeof live.LiveChatService>) => ({
    queryKey: liveKeys.moderatedChannels,
    queryFn: async ({
      client: queryClient,
      signal,
    }: ModerationRead): Promise<common.ChannelSummary[]> => {
      // Every page is asked of the account the first one was.
      const chat = client();
      const channels: common.ChannelSummary[] = [];
      let cursor = "";
      do {
        const answer = await chat.listModeratedChannels(
          { page: { cursor, limit: 100 } },
          { signal },
        );
        channels.push(...answer.channels);
        cursor = answer.page?.nextCursor ?? "";
      } while (cursor);
      const known = queryClient.getQueryData<common.ChannelSummary[]>(liveKeys.moderatedChannels);
      for (const { id } of known ?? [])
        if (!channels.some((channel) => channel.id === id))
          queryClient.removeQueries({ queryKey: liveKeys.moderation(id) });
      return channels;
    },
    staleTime: 0,
  }),

  /** Who is timed out of a channel's chats or banned, newest first, page by page. */
  restrictions: (client: ClientSource<typeof live.LiveChatService>, channelId: string) => ({
    queryKey: liveKeys.restrictions(channelId),
    queryFn: async ({
      client: queryClient,
      pageParam,
      signal,
    }: ModerationRead & { pageParam: string }) => {
      try {
        return await client().listChatRestrictions(
          { channelId, page: { cursor: pageParam, limit: 30 } },
          { signal },
        );
      } catch (error) {
        checkStanding(queryClient, error);
        throw error;
      }
    },
    initialPageParam: "",
    getNextPageParam: nextCursor,
  }),

  /** The words that may not appear in a channel's chats; changed one at a time (`changeBannedWords`). */
  bannedWords: (client: ClientSource<typeof live.LiveChatService>, channelId: string) => ({
    queryKey: liveKeys.bannedWords(channelId),
    queryFn: async ({ client: queryClient, signal }: ModerationRead) => {
      try {
        return (await client().getBannedWords({ channelId }, { signal })).words;
      } catch (error) {
        checkStanding(queryClient, error);
        throw error;
      }
    },
  }),

  /** A channel's OBS widgets. The answers hold their secret URLs: not kept once the page is left. */
  overlays: (client: ClientSource<typeof live.OverlayService>, channelId: string) => ({
    queryKey: liveKeys.overlays(channelId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listOverlays({ channelId }, { signal })).overlays,
    gcTime: 0,
  }),

  /** The styles a widget can start from; they change only with the server. */
  overlayPresets: (client: ClientSource<typeof live.OverlayService>) => ({
    queryKey: liveKeys.presets,
    queryFn: async () => (await client().listOverlayPresets({})).presets,
    staleTime: Number.POSITIVE_INFINITY,
  }),

  /** Whose raids a channel of the caller takes, and the server's hourly limit. */
  raidSettings: (client: ClientSource<typeof live.LiveStreamService>, channelId: string) => ({
    queryKey: liveKeys.raidSettings(channelId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getRaidSettings({ channelId }, { signal })).settings ?? null,
  }),

  /** The gift ladder. It never changes while the app is open. */
  tiers: (client: ClientSource<typeof live.LiveGiftService>) => ({
    queryKey: liveKeys.tiers,
    queryFn: () => client().getGiftTiers({}),
    staleTime: Number.POSITIVE_INFINITY,
  }),

  /**
   * The IDs of the people the signed-in viewer blocked. Chat history comes
   * filtered from the server, and so do pushed lines; a room still drops
   * pushed lines from these authors, as a second line of defence.
   */
  blocked: (client: ClientSource<typeof social.FriendService>) => ({
    queryKey: liveKeys.blocked,
    queryFn: async (): Promise<Set<string>> => {
      const ids = new Set<string>();
      let cursor = "";
      // A handful of pages is plenty; a viewer with more blocks than that still gets the newest ones.
      for (let page = 0; page < 5; page++) {
        const response = await client().listBlockedUsers({ page: { cursor, limit: 100 } });
        for (const user of response.users) ids.add(user.id);
        cursor = response.page?.nextCursor ?? "";
        if (!cursor) break;
      }
      return ids;
    },
    staleTime: 5 * 60_000,
  }),
};

/**
 * Changes the cached page of a stream, under whichever ID it was opened with,
 * and every read of it in flight: one still on its way under a short ID is
 * only known to be this stream once it answers, so the patch goes to every
 * stream page and applies to this one.
 */
export function patchStream(
  queryClient: QueryClient,
  streamId: string,
  patch: (stream: live.Stream) => live.Stream,
): void {
  pushToAll<live.Stream | null>(queryClient, liveKeys.streams, (stream) =>
    isStream(stream, streamId) ? patch(stream) : stream,
  );
}

/**
 * Puts an answer of the server (create, update, start, end) into the cache
 * under both IDs. A read on its way may be older: it answers with this too.
 */
export function storeStream(queryClient: QueryClient, stream: live.Stream | undefined): void {
  if (!stream?.summary) return;
  for (const key of [liveKeys.stream(stream.summary.id), liveKeys.stream(stream.summary.shortId)]) {
    // Held now, also where nothing was held yet, and what a read in flight answers with.
    queryClient.setQueryData(key, stream);
    pushTo<live.Stream | null>(queryClient, key, () => stream);
  }
  void queryClient.invalidateQueries({ queryKey: liveKeys.lists });
}

/**
 * A stream changed (`stream_updated`): its page shows the pushed card at once and is read again,
 * since playback URLs, the archive and what the viewer may do come with the full page only. The
 * card is the one every viewer gets, where a circle reads as followers: the owner's page keeps
 * the audience it has until the read answers, so no form of theirs opens with the wrong one.
 */
export function pushedStream(queryClient: QueryClient, summary: live.StreamSummary): void {
  patchStream(queryClient, summary.id, (stream) => ({
    ...stream,
    summary:
      stream.viewer?.isOwner && stream.summary
        ? { ...summary, visibility: stream.summary.visibility }
        : summary,
  }));
  refreshStream(queryClient, summary.id);
  // A list being read may have been answered before the change: it is read again, not joined.
  void reread(queryClient, [liveKeys.lists]);
}

/**
 * The encoder of the streamer's own stream came or went, or another was refused (`encoder_state`, to them alone): the
 * control room says so at once, and reads the page again for the playback URLs that came with it.
 */
export function pushedEncoder(
  queryClient: QueryClient,
  { streamId, connected, protocol, refusedAt }: live.EncoderState,
): void {
  patchStream(queryClient, streamId, (stream) => ({
    ...stream,
    studio: stream.studio && {
      ...stream.studio,
      encoderConnected: connected,
      encoderProtocol: protocol,
      encoderRefusedAt: refusedAt,
    },
  }));
  refreshStream(queryClient, streamId);
}

/** Reads a stream's page again, under whichever ID it was opened with; a read in flight is replaced. */
export function refreshStream(queryClient: QueryClient, streamId: string): void {
  const keys = queryClient
    .getQueryCache()
    .findAll({ queryKey: liveKeys.streams })
    .filter(
      (query) =>
        query.queryKey[2] === streamId ||
        isStream(query.state.data as live.Stream | null | undefined, streamId),
    )
    .map((query) => query.queryKey);
  void reread(queryClient, keys);
}

function isStream(stream: live.Stream | null | undefined, streamId: string): stream is live.Stream {
  const summary = stream?.summary;
  return summary !== undefined && (summary.id === streamId || summary.shortId === streamId);
}

/**
 * The chats of the streams an app has open, oldest line first, in the cache
 * under `liveKeys.chat`. A chat is read once and then kept current by pushes;
 * after a gap in the connection it is read again, and what pushes did while
 * that read was on its way (lines added, deleted, cleared) is applied to the
 * answer again (`journal` / `pushTo`). One per app.
 */
export class LiveChats {
  constructor(private readonly client: ClientSource<typeof live.LiveChatService>) {}

  /** Query options of a stream's chat: the latest page, then whatever is pushed. */
  query(streamId: string) {
    return {
      queryKey: liveKeys.chat(streamId),
      queryFn: ({ signal }: { signal: AbortSignal }) => this.read(streamId, signal),
      persister: journal,
      // Pushes keep it current; reading it again would only drop what the page did not hold.
      staleTime: Number.POSITIVE_INFINITY,
      gcTime: 0,
    };
  }

  /** Reads the latest page of a stream's chat. */
  private async read(streamId: string, signal: AbortSignal): Promise<live.ChatMessage[]> {
    const { messages } = await this.client().listChatMessages({ streamId }, { signal });
    return addChatMessages([], messages);
  }

  /** Changes a stream's cached chat, and every read of it in flight. */
  update(
    queryClient: QueryClient,
    streamId: string,
    update: (messages: live.ChatMessage[]) => live.ChatMessage[],
  ): void {
    pushTo(queryClient, liveKeys.chat(streamId), update);
  }

  /** Adds a line the caller just sent (the push may come before or after the answer). */
  addOwn(queryClient: QueryClient, message: live.ChatMessage): void {
    this.update(queryClient, message.streamId, (messages) => addChatMessages(messages, [message]));
    if (message.kind === ChatMessageKind.GIFT) addHighlight(queryClient, message);
  }

  /** Applies one pushed `LiveEvent` of a stream to what is loaded. */
  apply(queryClient: QueryClient, streamId: string, event: live.LiveEvent["event"]): void {
    // The server leaves out the viewer when they are on a line's exception list, but that list
    // may drop the people who blocked its author (it is capped, and anyone can block anyone).
    // So lines of people the viewer blocked stay out here, and so does such a pinned line.
    const blocked = queryClient.getQueryData<Set<string>>(liveKeys.blocked);
    const fromBlocked = (message: live.ChatMessage | undefined) => {
      const authorId = message?.author?.user?.id;
      return Boolean(authorId && blocked?.has(authorId));
    };
    switch (event.case) {
      case "streamUpdated": {
        pushedStream(queryClient, event.value);
        break;
      }
      case "stats": {
        const { viewerCount, peakViewerCount, likeCount } = event.value;
        patchStream(queryClient, streamId, (stream) => ({
          ...stream,
          summary: stream.summary && { ...stream.summary, viewerCount, peakViewerCount, likeCount },
        }));
        break;
      }
      case "chatMessage": {
        const message = event.value;
        if (fromBlocked(message)) break;
        this.update(queryClient, streamId, (messages) => addChatMessages(messages, [message]));
        if (message.kind === ChatMessageKind.GIFT) {
          addHighlight(queryClient, message);
          // Only whoever has the gifts of a channel of theirs open has such a list.
          void reread(queryClient, [liveKeys.received]);
        }
        break;
      }
      case "chatMessageDeleted": {
        const { messageId } = event.value;
        this.update(queryClient, streamId, (messages) => removeChatMessage(messages, messageId));
        patchStream(queryClient, streamId, (stream) => ({
          ...stream,
          highlightedGifts: stream.highlightedGifts.filter((gift) => gift.id !== messageId),
          pinnedMessage: stream.pinnedMessage?.id === messageId ? undefined : stream.pinnedMessage,
        }));
        break;
      }
      case "chatUserCleared": {
        const { userId } = event.value;
        this.update(queryClient, streamId, (messages) => removeChatUser(messages, userId));
        patchStream(queryClient, streamId, (stream) => ({
          ...stream,
          highlightedGifts: removeChatUser(stream.highlightedGifts, userId),
        }));
        break;
      }
      case "chatPinChanged": {
        const pinnedMessage = fromBlocked(event.value.message) ? undefined : event.value.message;
        patchStream(queryClient, streamId, (stream) => ({ ...stream, pinnedMessage }));
        break;
      }
      case "chatSettingsChanged": {
        const chat = event.value.chat;
        patchStream(queryClient, streamId, (stream) => ({ ...stream, chat }));
        // Whether the viewer may still write follows the new rules.
        refreshStream(queryClient, streamId);
        break;
      }
      case "pollUpdated": {
        const pushed = event.value;
        patchStream(queryClient, streamId, (stream) => ({
          ...stream,
          activePoll: mergePoll(stream.activePoll, pushed),
        }));
        void queryClient.invalidateQueries({ queryKey: liveKeys.polls(streamId) });
        break;
      }
      default:
        break;
    }
  }
}

/**
 * The ingest details a new key came with, where they are shown. Answered after they were closed,
 * they are not kept: nothing would ever show them.
 */
export function storeIngest(
  queryClient: QueryClient,
  streamId: string,
  ingest: live.IngestInfo | undefined,
): void {
  if (ingest) pushTo(queryClient, liveKeys.ingest(streamId), () => ingest);
}

/** Puts a gift line on top of the stream's highlights. */
function addHighlight(queryClient: QueryClient, message: live.ChatMessage): void {
  if (!message.gift?.highlightedUntil) return;
  patchStream(queryClient, message.streamId, (stream) => ({
    ...stream,
    highlightedGifts: [
      message,
      ...stream.highlightedGifts.filter((existing) => existing.id !== message.id),
    ],
  }));
}

/** A poll the server answered with (a new one, a vote, an end) in the stream's page. */
export function storePoll(queryClient: QueryClient, poll: live.Poll | undefined): void {
  if (!poll) return;
  patchStream(queryClient, poll.streamId, (stream) => ({
    ...stream,
    activePoll: mergePoll(stream.activePoll, poll),
  }));
  void queryClient.invalidateQueries({ queryKey: liveKeys.polls(poll.streamId) });
}

/**
 * After someone was timed out or banned: the channel's restrictions, its moderators (a restricted
 * moderator is none any more) and the viewer list, which shows their role, are read again.
 */
export function rereadRestricted(queryClient: QueryClient, channelId: string): void {
  void reread(queryClient, [
    liveKeys.restrictions(channelId),
    liveKeys.moderators(channelId),
    liveKeys.watching,
  ]);
}

/**
 * Whether a refused raid means the picked stream can no longer be raided (it
 * went off air, or out of reach, since the list was read): the picker then
 * drops it and reads the list again.
 */
export function raidTargetGone(error: unknown): boolean {
  const reason = errorReason(error);
  return reason === "RAID_TARGET_NOT_LIVE" || reason === "RAID_TARGET_NOT_FOUND";
}
