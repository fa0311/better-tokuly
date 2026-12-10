import { useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, type video } from "@tokuly/api";
import { journal, pushAfter, pushTo, reread } from "@tokuly/core/query";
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
} from "@tokuly/core/video";
import { useEffect, useRef } from "react";
import { API_PATH, api } from "#/lib/api";
import { realtime } from "#/lib/realtime";
import { partyClient } from "../api";

/**
 * A seat in a watch party, kept alive and current: the party's realtime
 * topic delivers playback changes, arrivals, departures, messages and the
 * end; a heartbeat every 20 seconds holds the seat and re-reads the
 * playback in case a push was lost. What each of them changes in the room
 * is `@tokuly/core/video`'s, shared with the app.
 */
export function usePartyRoom(initial: video.PartySession, guestToken: string) {
  const queryClient = useQueryClient();
  const partyId = initial.party?.id ?? "";
  const key = partyRoomKey(partyId);
  // Every change goes through the journal: a read of the party in flight (`reload`) does not undo it.
  const setState = (update: PartyUpdate) => pushTo<PartyRoomState>(queryClient, key, update);
  /** An answer that is not the party's own read and changes it (`pushAfter`); failures are the caller's. */
  const setFromAnswer = (read: () => Promise<PartyUpdate | undefined>) =>
    pushAfter<PartyRoomState>(queryClient, key, read);
  /** A refused call may mean the seat or the party is gone: then the room says so. */
  const noteRefusal = (error: unknown) => {
    const exit = partyExitFromReason(errorReason(error));
    if (exit) setState(partyExited(exit));
  };
  const { data: state } = useQuery({
    queryKey: key,
    // What was pushed while the party was read may be newer than the answer: it is applied again.
    queryFn: async ({ signal }): Promise<PartyRoomState> => {
      const held = () =>
        queryClient.getQueryData<PartyRoomState>(key) ?? partyRoomFromSession(initial);
      try {
        const { session } = await partyClient().getParty({ partyId, guestToken }, { signal });
        return session?.party && session.self ? partyRoomFromSession(session, held()) : held();
      } catch (error) {
        noteRefusal(error);
        throw error;
      }
    },
    persister: journal,
    initialData: () => partyRoomFromSession(initial),
    // Read when asked (`reload`) and kept current by pushes and the heartbeat.
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
    retry: false,
    structuralSharing: false,
  });
  const selfId = state.self.id;
  const topic = initial.realtimeTopic;
  const gone = state.exit !== undefined;
  // The latest state for callbacks that outlive a render.
  const latestState = useRef(state);
  useEffect(() => {
    latestState.current = state;
  });

  const reload = () => reread(queryClient, [key]);
  const reloadRef = useRef(reload);
  useEffect(() => {
    reloadRef.current = reload;
  });

  useEffect(() => {
    if (gone) return;
    const client = realtime();
    const roomKey = partyRoomKey(partyId);
    // Every pushed change is kept while the party is being read, and applied to the answer again.
    const offFrame = client.onFrame((frame) => {
      if (frame.body.case !== "video" || frame.topic !== topic) return;
      const event = frame.body.value.event;
      const update = partyEventUpdate(event, Date.now());
      if (!update) return;
      pushTo<PartyRoomState>(queryClient, roomKey, update);
      // The push leaves the video card out for friends-only videos: read the party as this member sees it.
      if (event.case === "partyUpdated") void reloadRef.current();
    });
    const { release } = client.subscribe(topic, {
      // In effect (first, or back after a gap): whatever was pushed before that, including
      // while the party was first being read, is read in one go.
      onSubscribed: () => void reloadRef.current(),
      // The seat went (removed, timed out) or the party ended without this page hearing why.
      onRevoked: (reason) =>
        pushTo<PartyRoomState>(queryClient, roomKey, partyExited(partyExitFromRevocation(reason))),
    });
    client.start();
    return () => {
      offFrame();
      release();
    };
  }, [topic, gone, partyId, queryClient]);

  useEffect(() => {
    if (gone) return;
    const beat = () =>
      setFromAnswer(async () => {
        const response = await partyClient().heartbeatParty({ partyId, guestToken });
        const { memberCount } = response;
        const update = withPartyPlayback(response.playback, response.serverTime);
        return (current) => ({ ...update(current), party: { ...current.party, memberCount } });
      }).catch(noteRefusal);
    const timer = setInterval(() => void beat(), PARTY_HEARTBEAT_MS);
    return () => clearInterval(timer);
  }, [partyId, guestToken, gone]);

  // Going elsewhere gives the seat up at once, so the others do not watch a ghost for a minute.
  // Inside the app that is an ordinary call; a page that is closing sends one that outlives it.
  const departure = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    // (Development mounts every effect twice: a departure scheduled by the first pass is called off.)
    clearTimeout(departure.current);
    const present = () => !latestState.current.exit;
    const onPageHide = () => {
      if (!present()) return;
      const token = api().session.peekAccessToken();
      void fetch(`${API_PATH}/tokuly.video.v1.WatchPartyService/LeaveParty`, {
        method: "POST",
        keepalive: true,
        credentials: "include",
        headers: {
          "content-type": "application/json",
          "x-tokuly-client": "web",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ partyId, guestToken }),
      }).catch(() => {});
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      departure.current = setTimeout(() => {
        if (present())
          void partyClient()
            .leaveParty({ partyId, guestToken })
            .catch(() => {});
      }, 0);
    };
  }, [partyId, guestToken]);

  return {
    state,
    latest: latestState,
    selfId,
    /** Reads the party again (after changing its video, a role, or the guest setting). */
    reload,
    /** Sets the party's playback; host and co-hosts only. */
    async setPlayback(next: { playing: boolean; positionSeconds: number; rate?: number }) {
      await setFromAnswer(async () => {
        const response = await partyClient().setPartyPlayback({
          partyId,
          playing: next.playing,
          positionSeconds: next.positionSeconds,
          rate: next.rate ?? 0,
        });
        return withPartyPlayback(response.playback, response.serverTime);
      });
    },
    async sendMessage(message: { text?: string; stampId?: string }) {
      await setFromAnswer(async () => {
        const response = await partyClient().sendPartyMessage({
          partyId,
          guestToken,
          text: message.text ?? "",
          stampId: message.stampId ?? "",
        });
        return response.message ? withPartyMessage(response.message) : undefined;
      });
    },
    async leave() {
      setState(partyExited({ kind: "left" }));
      await partyClient()
        .leaveParty({ partyId, guestToken })
        .catch(() => {});
    },
  };
}

export type PartyRoom = ReturnType<typeof usePartyRoom>;
