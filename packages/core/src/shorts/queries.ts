import { shorts } from "@tokuly/api";
import type { ClientSource } from "../query";
import { shortKeys } from "./keys";

const { ShortStatus } = shorts;

/** The figures of one short, or of every short of a channel. */
export interface ShortReport {
  totals?: shorts.ShortAnalyticsTotals;
  daily: shorts.DailyShortAnalytics[];
  trafficSources: shorts.PlaybackSourceStats[];
  topShorts?: shorts.ShortStats[];
  shortCount?: bigint;
}

/** Query options of shorts. Each app puts its hooks and API client around them. */
export const shortQueries = {
  /** One short as the viewer may see it. `shortId` is the UUID or the short ID; empty while there is none. */
  short: (client: ClientSource<typeof shorts.ShortService>, shortId = "") => ({
    queryKey: shortKeys.short(shortId),
    queryFn: async () => (await client().getShort({ shortId })).short as shorts.Short,
    enabled: shortId !== "",
    retry: false,
    // One's own, still being processed or with a new cover on its way, is looked at again.
    refetchInterval: ({ state: { data } }: { state: { data?: shorts.Short } }) =>
      data?.status === ShortStatus.PROCESSING || data?.studio?.coverPending
        ? 5_000
        : (false as const),
  }),

  /** A sound and how it is used. */
  sound: (client: ClientSource<typeof shorts.ShortDiscoveryService>, soundId = "") => ({
    queryKey: shortKeys.sound(soundId),
    queryFn: async () => (await client().getSound({ soundId })).sound as shorts.Sound,
    enabled: soundId !== "",
    retry: false,
  }),

  /** The figures of a short or a channel between two days. While another span loads, the previous one stays. */
  report: (
    client: ClientSource<typeof shorts.ShortAnalyticsService>,
    of: "short" | "channel",
    id: string,
    range: { startDate: string; endDate: string },
  ) => ({
    queryKey: shortKeys.analytics(of, id, range.startDate, range.endDate),
    queryFn: (): Promise<ShortReport> =>
      of === "short"
        ? client().getShortAnalytics({ shortId: id, range })
        : client().getChannelShortsAnalytics({ channelId: id, range }),
    enabled: id !== "",
    placeholderData: (previous: ShortReport | undefined) => previous,
  }),
};
