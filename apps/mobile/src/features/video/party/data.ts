import { useQuery, useQueryClient } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { PartySeat, videoKeys } from "@tokuly/core/video";
import { useEffect, useRef, useState } from "react";
import { api } from "#/lib/api";
import { realtime } from "#/lib/realtime";

export const partyClient = () => api().service(video.WatchPartyService);

/** What an invite link shows before joining: the video, who hosts, how many are in. */
export function usePartyPreview(code: string) {
  return useQuery({
    queryKey: videoKeys.partyPreview(code),
    queryFn: () => partyClient().previewParty({ code }),
    retry: false,
  });
}

/**
 * A seat in a watch party while its room is on screen (`PartySeat` of `@tokuly/core/video`). It
 * belongs to the account that took it: its API client and realtime connection are taken once, when
 * the room opens, and every call of the room is made with them.
 */
export function usePartyRoom(session: video.PartySession) {
  const queryClient = useQueryClient();
  const [client] = useState(partyClient);
  const [connection] = useState(realtime);
  const [seat] = useState(() => new PartySeat({ queryClient, client: () => client, session }));
  const { data: state } = useQuery(seat.query());
  const gone = state.exit !== undefined;
  // The latest state for callbacks that outlive a render.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  });

  useEffect(() => (gone ? undefined : seat.follow(connection)), [seat, gone, connection]);

  // Closing the screen gives the seat up at once.
  const departure = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    // (Development mounts every effect twice: a departure scheduled by the first pass is called off.)
    clearTimeout(departure.current);
    return () => {
      departure.current = setTimeout(() => {
        if (!latest.current.exit) void seat.giveUp();
      }, 0);
    };
  }, [seat]);

  return { seat, state, latest, client };
}

export type PartyRoom = ReturnType<typeof usePartyRoom>;
