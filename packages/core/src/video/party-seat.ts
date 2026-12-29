import type { QueryClient } from "@tanstack/query-core";
import { errorReason, type video } from "@tokuly/api";
import {
  type ClientSource,
  followTopic,
  journal,
  pushAfter,
  pushTo,
  reread,
  type TopicConnection,
} from "../query";
import {
  PARTY_HEARTBEAT_MS,
  type PartyRoomState,
  type PartyUpdate,
  partyEventUpdate,
  partyExited,
  partyExitFromReason,
  partyExitFromRevocation,
  partyRoomFromSession,
  partyRoomKey,
  withPartyMessage,
  withPartyPlayback,
} from "./party";

export interface PartySeatOptions {
  queryClient: QueryClient;
  /** The API of whoever took the seat: every call of the room is made with it. */
  client: ClientSource<typeof video.WatchPartyService>;
  /** What joining answered. */
  session: video.PartySession;
  /** The token of someone who came in by a link without an account. */
  guestToken?: string;
}

/**
 * One seat in a watch party, from joining to leaving. The room (`PartyRoomState`) is in the query cache
 * under `query()`; `follow` keeps it current and holds the seat. Every change goes through the journal, so
 * that a read of the party in flight does not undo it.
 */
export class PartySeat {
  private readonly partyId: string;
  private readonly guestToken: string;
  private readonly key: ReturnType<typeof partyRoomKey>;

  constructor(private readonly options: PartySeatOptions) {
    this.partyId = options.session.party?.id ?? "";
    this.guestToken = options.guestToken ?? "";
    this.key = partyRoomKey(this.partyId);
  }

  /** Whose seat it is, as every call of the party names it. */
  get address() {
    return { partyId: this.partyId, guestToken: this.guestToken };
  }

  /** The query of the room. It is read when asked (`reload`), and kept current by `follow`. */
  query() {
    const { queryClient, client, session: initial } = this.options;
    return {
      queryKey: this.key,
      queryFn: async ({ signal }: { signal: AbortSignal }): Promise<PartyRoomState> => {
        const held = () =>
          queryClient.getQueryData<PartyRoomState>(this.key) ?? partyRoomFromSession(initial);
        try {
          const { session } = await client().getParty(this.address, { signal });
          return session?.party && session.self ? partyRoomFromSession(session, held()) : held();
        } catch (error) {
          // The seat or the party is gone: that is the room's news (a farewell), not a failed read.
          const exit = partyExitFromReason(errorReason(error));
          if (exit) return partyExited(exit)(held());
          throw error;
        }
      },
      persister: journal,
      initialData: () => partyRoomFromSession(initial),
      staleTime: Number.POSITIVE_INFINITY,
      gcTime: 0,
      retry: false,
      structuralSharing: false,
    } as const;
  }

  /** Reads the party again (after changing its video, a role, or the guest setting). */
  reload(): Promise<void> {
    return reread(this.options.queryClient, [this.key]);
  }

  /**
   * Hears what happens in the party and says every 20 seconds that the seat is taken, until the returned
   * function is called. Each beat brings the playback too, in case a push was lost.
   */
  follow(connection: TopicConnection): () => void {
    const { realtimeTopic: topic } = this.options.session;
    const unfollow = followTopic(connection, topic, {
      onFrame: ({ topic: of, body }) => {
        if (body.case !== "video" || of !== topic) return;
        const { event } = body.value as video.VideoEvent;
        const update = partyEventUpdate(event, Date.now());
        if (!update) return;
        this.push(update);
        // The push leaves the video card out for friends-only videos: read the party as this member sees it.
        if (event.case === "partyUpdated") void this.reload();
      },
      onSubscribed: () => void this.reload(),
      // The seat went (removed, timed out) or the party ended without this device hearing why.
      onRevoked: (reason) => this.push(partyExited(partyExitFromRevocation(reason))),
    });
    const timer = setInterval(() => void this.beat(), PARTY_HEARTBEAT_MS);
    return () => {
      clearInterval(timer);
      unfollow();
    };
  }

  /** Sets the party's playback; host and co-hosts only. */
  setPlayback(next: { playing: boolean; positionSeconds: number; rate?: number }): Promise<void> {
    return this.pushAnswer(async () => {
      const { playback, serverTime } = await this.options.client().setPartyPlayback({
        partyId: this.partyId,
        playing: next.playing,
        positionSeconds: next.positionSeconds,
        rate: next.rate ?? 0,
      });
      return withPartyPlayback(playback, serverTime);
    });
  }

  sendMessage({ text = "", stampId = "" }: { text?: string; stampId?: string }): Promise<void> {
    return this.pushAnswer(async () => {
      const { message } = await this.options
        .client()
        .sendPartyMessage({ ...this.address, text, stampId });
      return message && withPartyMessage(message);
    });
  }

  /** The person leaves: the room says so at once. */
  async leave(): Promise<void> {
    this.push(partyExited({ kind: "left" }));
    await this.giveUp();
  }

  /** Gives the seat up as its screen closes, so that the others do not watch a ghost for a minute. */
  async giveUp(): Promise<void> {
    await this.options
      .client()
      .leaveParty(this.address)
      .catch(() => {});
  }

  private async beat(): Promise<void> {
    try {
      await this.pushAnswer(async () => {
        const { playback, serverTime, memberCount } = await this.options
          .client()
          .heartbeatParty(this.address);
        const update = withPartyPlayback(playback, serverTime);
        return (current) => ({ ...update(current), party: { ...current.party, memberCount } });
      });
    } catch (error) {
      // Refused, the seat or the party may be gone. Anything else is made up for by the next beat.
      const exit = partyExitFromReason(errorReason(error));
      if (exit) this.push(partyExited(exit));
    }
  }

  private push(update: PartyUpdate): void {
    pushTo<PartyRoomState>(this.options.queryClient, this.key, update);
  }

  /** An answer that is not the party's own read and changes the room; failures are the caller's. */
  private async pushAnswer(read: () => Promise<PartyUpdate | undefined>): Promise<void> {
    await pushAfter<PartyRoomState>(this.options.queryClient, this.key, read);
  }
}
