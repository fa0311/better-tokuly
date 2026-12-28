import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { yearAndMonth } from "@tokuly/core/format";
import { vlogQueries } from "@tokuly/core/moments";
import { api } from "#/lib/api";
import { SERVER_URL } from "#/lib/config";

export const vlogClient = () => api().service(moments.VlogService);

export function useFriendVlogs() {
  return useInfiniteQuery(vlogQueries.friends(vlogClient));
}

/** The caller's group chats, with how many vlogs each has. */
export function useVlogGroups(enabled = true) {
  return useQuery({ ...vlogQueries.groups(vlogClient), enabled });
}

export function useGroupVlogs(conversationId: string) {
  return useInfiniteQuery(vlogQueries.group(vlogClient, conversationId));
}

export function useMyVlogs(date: string) {
  return useQuery(vlogQueries.day(vlogClient, date));
}

/** The caller's day as one video, once it was asked for. */
export function useVlogDayVideo(date: string, enabled: boolean) {
  return useQuery({ ...vlogQueries.dayVideo(vlogClient, date), enabled });
}

export function useVlogCalendar(of: string) {
  const { year, month } = yearAndMonth(of);
  return useQuery(vlogQueries.calendar(vlogClient, year, month));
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
