import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { moments } from "@tokuly/api";
import { type ClientSource, forgetQueries, journal, nextCursor, pushToAll, reread } from "../query";
import { vlogKeys } from "./keys";

const { VlogAudience } = moments;
type VlogAudience = moments.VlogAudience;
type Vlogs = ClientSource<typeof moments.VlogService>;

/** The longest vlog the server takes, in seconds. */
export const VLOG_SECONDS = 2;
/** The longest comment on a vlog; one line. */
export const VLOG_CAPTION_MAX = 100;

/** Query options of the vlog. Each app adds `enabled` and its hooks around them. */
export const vlogQueries = {
  /** Friends' vlogs of the last 24 hours, newest first. */
  friends: (client: Vlogs) => ({
    queryKey: vlogKeys.friends,
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listFriendVlogs({ page: { cursor: pageParam, limit: 30 } }, { signal }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    persister: journal,
    staleTime: 30_000,
  }),

  /** The caller's group chats, the one with the latest vlog first; those without any come last. */
  groups: (client: Vlogs) => ({
    queryKey: vlogKeys.groups,
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listVlogGroups({}, { signal })).groups,
    persister: journal,
    staleTime: 30_000,
  }),

  /** The vlogs of the last 24 hours shared with a group chat, the caller's too, newest first. */
  group: (client: Vlogs, conversationId: string) => ({
    queryKey: vlogKeys.group(conversationId),
    queryFn: ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) =>
      client().listGroupVlogs(
        { conversationId, page: { cursor: pageParam, limit: 100 } },
        { signal },
      ),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    persister: journal,
    staleTime: 30_000,
  }),

  /** The caller's own vlogs of one day, oldest first: the day's log. */
  day: (client: Vlogs, date: string) => ({
    queryKey: vlogKeys.day(date),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().listMyVlogs({ date }, { signal })).vlogs,
    persister: journal,
  }),

  /**
   * The caller's day as one video: `null` until it was asked for (`makeVlogDayVideo`), and again
   * once the day has other vlogs or the video is not kept any more. Asked about until it is made.
   */
  dayVideo: (client: Vlogs, date: string) => ({
    queryKey: vlogKeys.dayVideo(date),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getVlogDayVideo({ date }, { signal })).video ?? null,
    refetchInterval: ({ state }: { state: { data?: moments.VlogDayVideo | null } }) =>
      state.data?.status === moments.VlogDayVideoStatus.MAKING ? 2000 : (false as const),
  }),

  /** The days of a month (`month` 1–12) on which the caller posted. */
  calendar: (client: Vlogs, year: number, month: number) => ({
    queryKey: vlogKeys.calendar(year, month),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getVlogCalendar({ year, month }, { signal })).days,
  }),

  vlog: (client: Vlogs, vlogId: string) => ({
    queryKey: vlogKeys.vlog(vlogId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getVlog({ vlogId }, { signal })).vlog,
    persister: journal,
  }),
};

/** A comment as the server takes it: one line, trimmed, at most `VLOG_CAPTION_MAX` characters. */
export function cleanVlogCaption(text: string): string {
  return Array.from(text.replace(/\s+/g, " ").trim()).slice(0, VLOG_CAPTION_MAX).join("");
}

/** One hour of a day with the vlogs posted in it. */
export interface VlogHour {
  /** `YYYY-MM-DD` and the hour (0–23), by the author's clock when it was posted. */
  date: string;
  hour: number;
  vlogs: moments.Vlog[];
}

/**
 * Vlogs grouped by the hour they were posted in, keeping the order given (a
 * day's log runs from the morning on; friends' vlogs from the newest back).
 * An hour has one group, also when authors in different time zones alternate.
 */
export function vlogHours(vlogs: readonly moments.Vlog[]): VlogHour[] {
  const hours = new Map<string, VlogHour>();
  for (const vlog of vlogs) {
    const { date, hour } = vlog;
    const key = `${date}-${hour}`;
    const group = hours.get(key);
    if (group) group.vlogs.push(vlog);
    else hours.set(key, { date, hour, vlogs: [vlog] });
  }
  return [...hours.values()];
}

/** Who a vlog is for, as the capture screen offers it. */
export type VlogAudienceChoice = "friends" | "closeFriends" | "circle" | "group";

/** The choices in the order both apps list them, each with its words' key. */
export const VLOG_AUDIENCE_CHOICES = [
  { value: "friends", label: "moments:vlog.review.audienceFriends" },
  { value: "closeFriends", label: "moments:vlog.review.audienceCloseFriends" },
  { value: "circle", label: "moments:vlog.review.audienceCircle" },
  { value: "group", label: "moments:vlog.review.audienceGroup" },
] as const satisfies readonly { value: VlogAudienceChoice; label: string }[];

const AUDIENCES: Record<VlogAudienceChoice, VlogAudience> = {
  friends: VlogAudience.FRIENDS,
  closeFriends: VlogAudience.CLOSE_FRIENDS,
  circle: VlogAudience.CIRCLE,
  group: VlogAudience.GROUP,
};

/** The audience of a `PostVlogRequest`; an ID counts only for the choice it belongs to. */
export const vlogAudience = (
  choice: VlogAudienceChoice,
  { circleId, conversationId }: { circleId: string; conversationId: string },
) => ({
  audience: AUDIENCES[choice],
  circleId: choice === "circle" ? circleId : "",
  conversationId: choice === "group" ? conversationId : "",
});

/** Where these vlogs were filmed is not for the caller any more: they stay, off the map. */
export function dropVlogPlaces(
  queryClient: QueryClient,
  gone: (vlog: moments.Vlog) => boolean,
): void {
  const placeless = (vlog: moments.Vlog) =>
    vlog.where && gone(vlog) ? { ...vlog, where: undefined } : vlog;
  const all = (list: moments.Vlog[]) => {
    const next = list.map(placeless);
    return next.some((vlog, index) => vlog !== list[index]) ? next : list;
  };
  pushToAll<moments.Vlog>(queryClient, vlogKeys.vlogs, placeless);
  pushToAll<moments.Vlog[]>(queryClient, vlogKeys.days, all);
  for (const key of [vlogKeys.friends, vlogKeys.groupLists])
    pushToAll<InfiniteData<moments.ListFriendVlogsResponse | moments.ListGroupVlogsResponse>>(
      queryClient,
      key,
      (data) => {
        const pages = data.pages.map((page) => {
          const vlogs = all(page.vlogs);
          return vlogs === page.vlogs ? page : { ...page, vlogs };
        });
        return pages.some((page, index) => page !== data.pages[index]) ? { ...data, pages } : data;
      },
    );
}

/**
 * A vlog is gone: what holds it by itself forgets it, and a screen that shows it asks the server,
 * which says so.
 */
const forgetVlog = (queryClient: QueryClient, vlogId: string): void =>
  void queryClient.resetQueries({ queryKey: vlogKeys.vlog(vlogId), exact: true });

/** After an unfriend or a block: that person's vlogs are not for the caller any more. */
export function forgetUserVlogs(queryClient: QueryClient, userId: string): void {
  if (!userId) return;
  void queryClient.resetQueries({
    queryKey: vlogKeys.vlogs,
    predicate: ({ state }) => (state.data as moments.Vlog | undefined)?.author?.id === userId,
  });
  void forgetQueries(queryClient, [vlogKeys.friends, vlogKeys.groupLists, vlogKeys.groups]);
}

/** The caller is not in a group chat any more: what others shared with it is not theirs to see. */
function leaveVlogGroup(queryClient: QueryClient, conversationId: string): void {
  void queryClient.resetQueries({
    queryKey: vlogKeys.vlogs,
    predicate: ({ state }) => {
      const vlog = state.data as moments.Vlog | undefined;
      return vlog?.conversationId === conversationId && !vlog.mine;
    },
  });
  void queryClient.resetQueries({ queryKey: vlogKeys.group(conversationId), exact: true });
  void reread(queryClient, [vlogKeys.friends, vlogKeys.groups]);
}

/** What a pushed vlog event changes: the lists are read again as the caller may see them. */
export function applyVlogEvent(
  queryClient: QueryClient,
  event:
    | { case: "vlogPosted" | "vlogDeleted"; value: moments.VlogRef }
    | { case: "vlogGroupLeft"; value: moments.VlogGroupLeft },
): void {
  if (event.case === "vlogGroupLeft") {
    leaveVlogGroup(queryClient, event.value.conversationId);
    return;
  }
  if (event.case === "vlogDeleted") forgetVlog(queryClient, event.value.vlogId);
  void reread(queryClient, [
    vlogKeys.friends,
    vlogKeys.groups,
    vlogKeys.groupLists,
    vlogKeys.days,
    vlogKeys.dayVideos,
    vlogKeys.calendars,
  ]);
}

/**
 * Has the caller's day made into one video, or answers the one there is: with its file's address
 * once it is READY. What is known of it (`vlogQueries.dayVideo`) follows.
 */
export async function makeVlogDayVideo(queryClient: QueryClient, client: Vlogs, date: string) {
  const { video } = await client().makeVlogDayVideo({ date });
  // A read that began before knows nothing of it.
  await queryClient.cancelQueries({ queryKey: vlogKeys.dayVideo(date) });
  queryClient.setQueryData(vlogKeys.dayVideo(date), video ?? null);
  return video;
}

/** What the button for a day's video says: it makes one, or keeps the one that is made. */
export function dayVideoLabel(video: moments.VlogDayVideo | null | undefined) {
  switch (video?.status) {
    case moments.VlogDayVideoStatus.READY:
      return "moments:vlog.dayVideo.save" as const;
    case moments.VlogDayVideoStatus.MAKING:
      return "moments:vlog.dayVideo.making" as const;
    case moments.VlogDayVideoStatus.FAILED:
      return "moments:vlog.dayVideo.again" as const;
    default:
      return "moments:vlog.dayVideo.make" as const;
  }
}

/** After the caller posted or deleted a vlog: their days, the calendar and the groups are read again. */
export function vlogsChanged(queryClient: QueryClient, deletedId?: string): void {
  if (deletedId) forgetVlog(queryClient, deletedId);
  void reread(queryClient, [
    vlogKeys.days,
    vlogKeys.dayVideos,
    vlogKeys.calendars,
    vlogKeys.groups,
    vlogKeys.groupLists,
  ]);
}
