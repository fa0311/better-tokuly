/** Channel rules and query keys the web and mobile apps share. */

/** The three lists of the channel directory. */
export type ChannelTab = "featured" | "followed" | "managed";

/** Colours a channel can be given; empty is the app's default. Stored as `#rrggbb`. */
export const CHANNEL_COLORS = [
  "#ff5c8a",
  "#ff8a3d",
  "#ffc83d",
  "#7bd94a",
  "#2ec4b6",
  "#4d9dff",
  "#8b6cff",
  "#c86bfa",
] as const;

export const CHANNEL_NAME_MAX = 50;
export const CHANNEL_DESCRIPTION_MAX = 500;

/**
 * Query keys of channels. They live under `["notes"]`, so the live updates of
 * notes (counters, deletions) reach the channel timelines too.
 */
export const channelKeys = {
  all: ["notes", "channels"] as const,
  lists: ["notes", "channels", "list"] as const,
  list: (tab: ChannelTab, query: string) => ["notes", "channels", "list", tab, query] as const,
  channel: (channelId: string) => ["notes", "channels", "one", channelId] as const,
  timeline: (channelId: string) => ["notes", "channels", "timeline", channelId] as const,
  moderators: (channelId: string) => ["notes", "channels", "moderators", channelId] as const,
};
