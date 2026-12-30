import type { InfiniteData, QueryClient } from "@tanstack/query-core";
import { type common, create, fromDate, moments } from "@tokuly/api";
import { mapKeys } from "../map/keys";
import {
  type ClientSource,
  type HeldIn,
  patchHeld,
  pushTo,
  reread,
  type SentAs,
  tap,
} from "../query";
import { momentKeys } from "./keys";
import { applyVlogEvent, forgetUserVlogs } from "./vlog";

/**
 * The moment caches kept in step with what the caller does and what realtime
 * announces. Every change goes through the journal (`pushTo`), so a list read
 * in flight when it was pushed (read again on a Welcome) does not undo it: a deleted moment, or a person forgotten, does not come
 * back. What only has to be read again is `reread`.
 */

type Reaction = moments.MomentReaction;
type FriendPages = InfiniteData<moments.ListFriendMomentsResponse>;

/** The friends' list with `edit` applied to every page; the same list when no page changed. */
function onFriendPages(
  data: FriendPages,
  edit: (list: moments.Moment[]) => moments.Moment[],
): FriendPages {
  const pages = data.pages.map((page) => {
    const list = edit(page.moments);
    return list === page.moments ? page : { ...page, moments: list };
  });
  return pages.some((page, index) => page !== data.pages[index]) ? { ...data, pages } : data;
}

function editMoments(
  queryClient: QueryClient,
  edit: (list: moments.Moment[]) => moments.Moment[],
): void {
  pushTo<FriendPages>(queryClient, momentKeys.friends, (data) => onFriendPages(data, edit));
}

/** The list without the moments `drop` picks; the same list when that is none. */
const without =
  (drop: (moment: moments.Moment) => boolean) =>
  (list: moments.Moment[]): moments.Moment[] =>
    list.some(drop) ? list.filter((moment) => !drop(moment)) : list;

/** Wherever a moment is held: the friends' list, the moment itself, the caller's own today. */
function heldAt(momentId: string): HeldIn<moments.Moment>[] {
  type Patch = (moment: moments.Moment) => moments.Moment;
  const one = (patch: Patch) => (moment: moments.Moment) =>
    moment.id === momentId ? patch(moment) : moment;
  return [
    {
      queryKey: momentKeys.friends,
      change: (data: FriendPages, patch) =>
        onFriendPages(data, (list) => {
          const next = list.map(one(patch));
          return next.some((moment, index) => moment !== list[index]) ? next : list;
        }),
    },
    {
      queryKey: momentKeys.moment(momentId),
      change: (moment: moments.Moment, patch) => one(patch)(moment),
    },
    {
      queryKey: momentKeys.today,
      change: (today: moments.GetTodayResponse, patch) => {
        const mine = today.mine && one(patch)(today.mine);
        return mine === today.mine ? today : { ...today, mine };
      },
    },
  ];
}

/** Applies `update` to a moment wherever it is held. */
export function patchMoment(
  queryClient: QueryClient,
  momentId: string,
  update: (moment: moments.Moment) => moments.Moment,
): void {
  patchHeld(queryClient, heldAt(momentId), update);
}

/**
 * The caller posted their moment of the day: it is today's, and friends'
 * moments unlock (they are read again, now with their pictures), also on the map.
 */
export function rememberPostedMoment(queryClient: QueryClient, moment: moments.Moment): void {
  pushTo<moments.GetTodayResponse>(queryClient, momentKeys.today, (today) => ({
    ...today,
    mine: moment,
    posted: true,
    unlocked: true,
  }));
  // A new moment: nothing can be reading it yet.
  queryClient.setQueryData(momentKeys.moment(moment.id), moment);
  void reread(queryClient, [
    momentKeys.friends,
    momentKeys.calendars,
    mapKeys.happenings,
    mapKeys.happeningDays,
  ]);
}

/**
 * A moment is gone (deleted by its owner, taken down). When it was the
 * caller's own of the day, friends' moments lock again and leave the map: the
 * day stays used.
 */
export function removeMoment(queryClient: QueryClient, momentId: string): void {
  editMoments(
    queryClient,
    without((moment) => moment.id === momentId),
  );
  queryClient.removeQueries({ queryKey: momentKeys.moment(momentId), exact: true });
  queryClient.removeQueries({ queryKey: momentKeys.reactions(momentId), exact: true });
  const mine =
    queryClient.getQueryData<moments.GetTodayResponse>(momentKeys.today)?.mine?.id === momentId;
  pushTo<moments.GetTodayResponse>(queryClient, momentKeys.today, (today) =>
    today.mine?.id === momentId ? { ...today, mine: undefined, unlocked: false } : today,
  );
  void reread(queryClient, [
    ...(mine
      ? [momentKeys.today, momentKeys.friends, mapKeys.happenings, mapKeys.happeningDays]
      : []),
    momentKeys.calendars,
  ]);
}

/** The moment with `reaction` as the caller's (unset: none): the count and the first reactions follow. */
function withMine(moment: moments.Moment, reaction: Reaction | undefined): moments.Moment {
  const before = moment.myReaction;
  const others = moment.reactions.filter((entry) => entry.id !== before?.id);
  const count = moment.reactionCount + (reaction ? 1 : 0) - (before ? 1 : 0);
  return {
    ...moment,
    myReaction: reaction,
    reactions: reaction ? [reaction, ...others] : others,
    reactionCount: Math.max(0, count),
  };
}

/** What a tap gives a moment: a face, with its picture from the library, or a stamp. */
export type MomentReactionChoice =
  | { case: "realmoji"; value: moments.RealmojiEmoji; image: common.Image | undefined }
  | { case: "stamp"; value: common.StampRef };

/** The reaction a choice will be, until the server says what it became. */
const guessOf = (choice: MomentReactionChoice, user: common.UserSummary | undefined): Reaction => ({
  ...create(moments.MomentReactionSchema, { id: "mine", createdAt: fromDate(new Date()) }),
  user,
  reaction:
    choice.case === "stamp"
      ? choice
      : {
          case: "realmoji",
          value: {
            ...create(moments.RealmojiSchema, { emoji: choice.value }),
            image: choice.image,
          },
        },
});

/**
 * Reacts to a friend's moment as `me`, or takes the reaction back (no `choice`). It shows at the tap (`tap`);
 * the full list of who reacted is read again after.
 */
export async function reactToMoment(
  queryClient: QueryClient,
  reactions: ClientSource<typeof moments.MomentReactionService>,
  moment: moments.Moment,
  choice: MomentReactionChoice | undefined,
  me: common.UserSummary | undefined,
  as: SentAs = (send) => send(),
): Promise<void> {
  const momentId = moment.id;
  const guess = choice && guessOf(choice, me);
  await tap<moments.Moment, { reaction?: Reaction }>(
    queryClient,
    `moment-reaction:${momentId}`,
    heldAt(momentId),
    {
      guess: (now) => withMine(now, guess),
      answered:
        ({ reaction }) =>
        (now) =>
          withMine(now, reaction),
      before: (now) => ({
        ...now,
        myReaction: moment.myReaction,
        reactions: moment.reactions,
        reactionCount: moment.reactionCount,
      }),
    },
    () =>
      as<{ reaction?: Reaction }>(async () => {
        if (!choice) {
          await reactions().removeReaction({ momentId });
          return {};
        }
        return reactions().react({
          momentId,
          reaction:
            choice.case === "stamp"
              ? { case: "stampId", value: choice.value.id }
              : { case: "realmoji", value: choice.value },
        });
      }),
  );
  void reread(queryClient, [momentKeys.reactions(momentId)]);
}

/** The caller's reaction with a selfie taken for it is in: there was nothing to show before it was sent. */
export function setMyReaction(
  queryClient: QueryClient,
  momentId: string,
  reaction: Reaction | undefined,
): void {
  patchMoment(queryClient, momentId, (moment) => withMine(moment, reaction));
  void reread(queryClient, [momentKeys.reactions(momentId)]);
}

/** Every moment in the cache: the friends' list and the moments read one by one. */
function cachedMoments(queryClient: QueryClient): moments.Moment[] {
  const friends = queryClient.getQueryData<FriendPages>(momentKeys.friends);
  const details = queryClient.getQueriesData<moments.Moment>({ queryKey: momentKeys.moments });
  return [
    ...(friends?.pages.flatMap((page) => page.moments) ?? []),
    ...details.flatMap(([, moment]) => moment ?? []),
  ];
}

/**
 * After an unfriend or a block: that person's moments (and vlogs) leave the friends'
 * list — also those a read in flight brings — and nothing of
 * them stays cached, reactions included.
 */
export function forgetUserMoments(queryClient: QueryClient, userId: string): void {
  if (!userId) return;
  forgetUserVlogs(queryClient, userId);
  const theirs = (moment: moments.Moment) => moment.author?.id === userId;
  const cached = cachedMoments(queryClient).filter(theirs);
  editMoments(queryClient, without(theirs));
  for (const { id } of cached) {
    queryClient.removeQueries({ queryKey: momentKeys.moment(id), exact: true });
    queryClient.removeQueries({ queryKey: momentKeys.reactions(id), exact: true });
  }
}

/** Where these moments were taken is not for the caller any more: they stay, off the map. */
export function dropMomentPlaces(
  queryClient: QueryClient,
  gone: (moment: moments.Moment) => boolean,
): void {
  const placeless = (moment: moments.Moment) =>
    moment.where && gone(moment) ? { ...moment, where: undefined } : moment;
  editMoments(queryClient, (list) => {
    const next = list.map(placeless);
    return next.some((moment, index) => moment !== list[index]) ? next : list;
  });
  for (const { id } of cachedMoments(queryClient).filter(gone))
    pushTo<moments.Moment>(queryClient, momentKeys.moment(id), placeless);
  pushTo<moments.GetTodayResponse>(queryClient, momentKeys.today, (today) => {
    const mine = today.mine && placeless(today.mine);
    return mine === today.mine ? today : { ...today, mine };
  });
}

/** What a pushed `MomentsEvent` changes in the cache. */
export function applyMomentsEvent(
  queryClient: QueryClient,
  event: moments.MomentsEvent["event"],
): void {
  switch (event.case) {
    case "prompt":
      // A new day: nothing posted yet, friends locked until the caller shares theirs.
      pushTo<moments.GetTodayResponse>(queryClient, momentKeys.today, (today) => ({
        ...today,
        day: event.value,
        mine: undefined,
        posted: false,
        unlocked: false,
      }));
      void reread(queryClient, [
        momentKeys.today,
        momentKeys.friends,
        mapKeys.happenings,
        mapKeys.happeningDays,
      ]);
      break;
    case "friendPosted":
      // Read as the caller may see it: locked or not. The map hears of it by itself (`FeedEvent.happened`).
      void reread(queryClient, [momentKeys.friends]);
      break;
    case "deleted":
      removeMoment(queryClient, event.value.momentId);
      break;
    case "reactionsChanged": {
      const { momentId, reactionCount } = event.value;
      patchMoment(queryClient, momentId, (moment) =>
        moment.reactionCount === reactionCount ? moment : { ...moment, reactionCount },
      );
      void reread(queryClient, [momentKeys.moment(momentId), momentKeys.reactions(momentId)]);
      break;
    }
    case "vlogPosted":
    case "vlogDeleted":
    case "vlogGroupLeft":
      applyVlogEvent(queryClient, event);
      break;
    default:
      break;
  }
}
