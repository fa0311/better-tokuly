import { ANALYTICS_RANGES, type AnalyticsRange } from "@tokuly/core/video/search";

export interface AnalyticsSearch {
  /** One short's numbers instead of the channel's. */
  short?: string;
  days?: AnalyticsRange;
}

export function validateAnalyticsSearch(search: Record<string, unknown>): AnalyticsSearch {
  const days = ANALYTICS_RANGES.find((value) => value === Number(search.days));
  return {
    ...(typeof search.short === "string" && search.short ? { short: search.short } : {}),
    ...(days && days !== 28 ? { days } : {}),
  };
}
