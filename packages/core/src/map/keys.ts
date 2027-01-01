import type { geo } from "@tokuly/api";

/** Query keys of the map: friends' places, ghost mode, gatherings, trips, safety, shares, map stories. */
export const mapKeys = {
  friends: ["social", "friends"] as const,
  ghost: ["geo", "ghost"] as const,
  /** Friends' pins as last seen: written by the map's sync, kept on the device, never fetched. */
  lastPins: ["geo", "lastPins"] as const,
  /** That where friends are was read; the positions themselves are the store's. */
  positions: ["geo", "positions"] as const,
  /** Whether what the viewer posts now goes on the map. */
  postedPlace: ["geo", "postedPlace"] as const,
  postingFix: ["geo", "postingFix"] as const,
  /** Whether a live of the viewer's has a place. */
  livePlace: (liveId: string) => ["geo", "livePlace", liveId] as const,
  gatherings: ["geo", "gatherings"] as const,
  trips: ["geo", "trips"] as const,
  /** Who is on their way to a plan, for every plan that was read. */
  plansTrips: ["geo", "planTrips"] as const,
  planTrips: (planId: string) => ["geo", "planTrips", planId] as const,
  sos: ["geo", "sos"] as const,
  alerts: ["geo", "alerts"] as const,
  shares: ["geo", "shares"] as const,
  directions: (userId: string, mode: geo.TravelMode) =>
    ["geo", "directions", userId, mode] as const,
  mapViews: ["social", "mapViews"] as const,
  everyBumps: ["social", "bumps"] as const,
  bumps: (userId: string) => ["social", "bumps", userId] as const,
  storyTray: ["feed", "mapStories", "tray"] as const,
  /** What happened where, every part of it that was read (`@tokuly/core/happenings`). */
  happenings: ["feed", "happenings"] as const,
  happeningsIn: (where: string) => ["feed", "happenings", where] as const,
  /** What happened on one day, for its replay on the map. */
  happeningDays: ["feed", "happeningDays"] as const,
  /** What was read of drops, one by one (`@tokuly/core/drops`). */
  drops: ["geo", "drops"] as const,
  dropGiftTerms: ["geo", "dropGiftTerms"] as const,
  drop: (dropId: string) => ["geo", "drops", dropId] as const,
  dropOpenings: (dropId: string) => ["geo", "drops", dropId, "openings"] as const,
  happeningDay: (date: string, zone: string) => ["feed", "happeningDays", date, zone] as const,
  storyReels: ["feed", "mapStories", "reel"] as const,
  storyReel: (userId: string) => ["feed", "mapStories", "reel", userId] as const,
};
