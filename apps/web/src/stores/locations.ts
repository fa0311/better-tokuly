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

export type { OwnPosition } from "@tokuly/core/map";

interface LocationsStore extends LiveLocations {
  own: OwnPosition | null;
  /** Why the own position is unavailable, if it is. */
  ownError: "denied" | "unavailable" | null;
  /** The pins this browser kept from the last visit, until this one hears of each friend. */
  showKept(pins: geo.FriendLocation[]): void;
  /** Notes that a snapshot is asked for; returns the ticket its answer is applied with. */
  askSnapshot(): number;
  setSnapshot(snapshot: geo.ListFriendLocationsResponse, ticket: number): void;
  /**
   * `removalSequence`: set when the pin follows a change of who is on the map or how;
   * `readSequence`: the count it was read at. An overtaken pin changes nothing (`withLocation`).
   */
  upsert(location: geo.FriendLocation, removalSequence?: bigint, readSequence?: bigint): void;
  /** `removalSequence`: the number of the pushed removal, if it has one. */
  remove(userId: string, removalSequence?: bigint): void;
  setOnline(userId: string, online: boolean): void;
  /** Everything about friends and the own position, for the next account. */
  clear(): void;
  setOwn(position: OwnPosition | null, error?: LocationsStore["ownError"]): void;
}

export const useLocations = create<LocationsStore>((set, get) => ({
  ...NO_LOCATIONS,
  own: null,
  ownError: null,
  showKept: (pins) => set((state) => withKeptPins(state, pins)),
  askSnapshot: () => {
    set(askedForSnapshot);
    return get().asked;
  },
  setSnapshot: (snapshot, ticket) => set((state) => withSnapshot(state, snapshot, ticket)),
  upsert: (location, removalSequence, readSequence) =>
    set((state) => withLocation(state, location, removalSequence, readSequence)),
  remove: (userId, removalSequence) =>
    set((state) => withoutFriend(state, userId, removalSequence)),
  setOnline: (userId, online) => set((state) => withPresence(state, userId, online)),
  clear: () => set((state) => ({ ...cleared(state), own: null, ownError: null })),
  setOwn: (own, error = null) => set({ own, ownError: error }),
}));
