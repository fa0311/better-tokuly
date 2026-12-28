import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { yearAndMonth } from "@tokuly/core/format";
import { momentQueries, vlogQueries } from "@tokuly/core/moments";
import { api } from "#/lib/api";

// Keys, query options, rules and cache edits live in `@tokuly/core/moments`; the folder reads them from here.

export const momentClient = () => api().service(moments.MomentService);
export const vlogClient = () => api().service(moments.VlogService);
export const reactionClient = () => api().service(moments.MomentReactionService);

/** The caller's day: the prompt, the window, their own moment, whether friends are unlocked. */
export function useToday() {
  return useQuery(momentQueries.today(momentClient));
}

export function useFriendMoments() {
  return useInfiniteQuery(momentQueries.friends(momentClient));
}

export function useMoment(momentId: string) {
  return useQuery(momentQueries.moment(momentClient, momentId));
}

export function useVlog(vlogId: string) {
  return useQuery(vlogQueries.vlog(vlogClient, vlogId));
}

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

/** The caller's own vlogs of one day (`YYYY-MM-DD`), oldest first. */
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

export function useMomentCalendar(of: string) {
  const { year, month } = yearAndMonth(of);
  return useQuery(momentQueries.calendar(momentClient, year, month));
}

export function useMomentSettings() {
  return useQuery(momentQueries.settings(momentClient));
}

export function useReactions(momentId: string, enabled = true) {
  return useInfiniteQuery({ ...momentQueries.reactions(reactionClient, momentId), enabled });
}

export function useRealmojis() {
  return useQuery(momentQueries.realmojis(reactionClient));
}
