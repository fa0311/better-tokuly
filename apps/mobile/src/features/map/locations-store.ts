import type { geo } from "@tokuly/api";
import {
  askedForSnapshot,
  cleared,
  type LiveLocations,
  NO_LOCATIONS,
  type OwnPosition,
  withKeptPins,
  withLocation,
  withoutFriend,
  withPresence,
  withSnapshot,
} from "@tokuly/core/map";
import { create } from "zustand";

interface LocationsStore extends LiveLocations {
  /** This device's own position, while it shares. */
  own: OwnPosition | null;
  /** Whether the server has said where friends are: until then there are only the pins of the last run. */
  heard: boolean;
  /** Notes that a snapshot is asked for; returns the ticket its answer is applied with. */
  askSnapshot(): number;
  setSnapshot(snapshot: geo.ListFriendLocationsResponse, ticket: number): void;
  /** The pins the device kept from the last run, until this one hears of each friend. */
  showKept(pins: geo.FriendLocation[]): void;
  /**
   * On the map with the next frame, together with what else arrives by then.
   * `removalSequence`: set when the pin follows a change of who is on the map or how;
   * `readSequence`: the count it was read at. An overtaken pin changes nothing (`withLocation`).
   */
  upsert(location: geo.FriendLocation, removalSequence?: bigint, readSequence?: bigint): void;
  /** Off the map at once. `removalSequence`: the number of the pushed removal, if it has one. */
  remove(userId: string, removalSequence?: bigint): void;
  /** With the next frame, as {@link upsert}. */
  setOnline(userId: string, online: boolean): void;
  /** Everything about friends and the own position, for the next account. */
  clear(): void;
  setOwn(position: OwnPosition | null): void;
}

type Edit = (live: LiveLocations) => LiveLocations;

/** Each change of the map draws all of it again: what the server pushes together changes it once. */
const FRAME_MS = 16;

/** Live state of the map (the rules of each edit are `@tokuly/core/map`). */
export const useLocations = create<LocationsStore>((set, get) => {
  let arrived: Edit[] = [];
  let frame: ReturnType<typeof setTimeout> | undefined;
  const taken = () => {
    clearTimeout(frame);
    frame = undefined;
    const edits = arrived;
    arrived = [];
    return edits;
  };
  /** With the others of this frame. */
  const soon = (edit: Edit) => {
    arrived.push(edit);
    frame ??= setTimeout(() => now(), FRAME_MS);
  };
  /** At once, after what arrived before it: the edits keep their order. */
  const now = (edit?: Edit) => {
    const edits = edit ? [...taken(), edit] : taken();
    if (edits.length > 0)
      set((state) => edits.reduce<LiveLocations>((live, one) => one(live), state));
  };
  return {
    ...NO_LOCATIONS,
    own: null,
    heard: false,
    askSnapshot: () => {
      now(askedForSnapshot);
      return get().asked;
    },
    setSnapshot: (snapshot, ticket) => {
      now((live) => withSnapshot(live, snapshot, ticket));
      if (get().applied === ticket) set({ heard: true });
    },
    showKept: (pins) => now((live) => withKeptPins(live, pins)),
    upsert: (location, removalSequence, readSequence) =>
      soon((live) => withLocation(live, location, removalSequence, readSequence)),
    remove: (userId, removalSequence) =>
      now((live) => withoutFriend(live, userId, removalSequence)),
    setOnline: (userId, online) => soon((live) => withPresence(live, userId, online)),
    clear: () => {
      taken();
      set((state) => ({ ...cleared(state), own: null, heard: false }));
    },
    setOwn: (own) => set({ own }),
  };
});
