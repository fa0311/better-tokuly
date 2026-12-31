import { useQuery, useQueryClient } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { PartySeat } from "@tokuly/core/video";
import { useEffect, useRef, useState } from "react";
import { callOnLeave } from "#/lib/leaving-call";
import { realtime } from "#/lib/realtime";
import { partyClient } from "../api";

/** A seat in a watch party while its room is on screen (`PartySeat` of `@tokuly/core/video`). */
export function usePartyRoom(session: video.PartySession, guestToken: string) {
  const queryClient = useQueryClient();
  const [seat] = useState(
    () => new PartySeat({ queryClient, client: partyClient, session, guestToken }),
  );
  const { data: state } = useQuery(seat.query());
  const gone = state.exit !== undefined;
  // The latest state for callbacks that outlive a render.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  });

  useEffect(() => (gone ? undefined : seat.follow(realtime())), [seat, gone]);

  // Going elsewhere gives the seat up at once. Inside the app that is an ordinary call; a page that
  // is closing sends one that outlives it.
  const departure = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    // (Development mounts every effect twice: a departure scheduled by the first pass is called off.)
    clearTimeout(departure.current);
    const onPageHide = () => {
      // The host is let go by their silence alone (`heartbeatParty`): their seat, or the whole party when nobody else is
      // in it, would be gone before a page that only reloads is back.
      if (!latest.current.exit && latest.current.self.role !== video.PartyRole.HOST)
        callOnLeave("tokuly.video.v1.WatchPartyService/LeaveParty", JSON.stringify(seat.address));
    };
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      departure.current = setTimeout(() => {
        if (!latest.current.exit) void seat.giveUp();
      }, 0);
    };
  }, [seat]);

  return { seat, state, latest };
}

export type PartyRoom = ReturnType<typeof usePartyRoom>;
