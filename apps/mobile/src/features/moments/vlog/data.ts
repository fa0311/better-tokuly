import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { moments, toMillis } from "@tokuly/api";
import type { Month } from "@tokuly/core/history";
import { vlogQueries } from "@tokuly/core/moments";
import { formatterLocale } from "@tokuly/i18n/language";
import { api } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";

export const vlogClient = () => api().service(moments.VlogService);

export function useFriendVlogs() {
  return useInfiniteQuery(vlogQueries.friends(vlogClient));
}

export function useMyVlogs(date: string) {
  return useQuery(vlogQueries.day(vlogClient, date));
}

export function useVlogCalendar(month: Month) {
  return useQuery(vlogQueries.calendar(vlogClient, month.year, month.month));
}

export function useVlog(vlogId: string) {
  return useQuery({
    ...vlogQueries.vlog(vlogClient, vlogId),
    enabled: Boolean(vlogId),
    retry: false,
  });
}

const absolute = (url: string) => (url.startsWith("/") ? `${SERVER_URL}${url}` : url);

/** What a player is given for a vlog: the MP4 (two seconds need no ladder), else the stream. */
export function vlogSource(vlog: moments.Vlog): string | undefined {
  const url = vlog.video?.mp4Url || vlog.video?.hlsUrl;
  return url ? absolute(url) : undefined;
}

export function vlogPoster(vlog: moments.Vlog): string | undefined {
  const url = vlog.video?.poster?.url;
  return url ? absolute(url) : undefined;
}

/** The time of day a vlog was posted at, in the reader's own writing of it. */
export function vlogTime(vlog: moments.Vlog, language: string): string {
  if (!vlog.postedAt) return "";
  return new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), {
    timeStyle: "short",
  }).format(new Date(toMillis(vlog.postedAt)));
}

/** `YYYY-MM-DD` of a date by the device's clock. */
export function localDay(date: Date): string {
  const two = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** The day `by` days from `day` (`YYYY-MM-DD`). */
export function shiftDay(day: string, by: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return localDay(new Date(year!, month! - 1, date! + by));
}
