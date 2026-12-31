import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/query-core";
import { plans } from "@tokuly/api";
import { changePages, pushAnswer, pushTo, pushToAll, reread, without } from "../query";
import { planKeys as keys } from "./keys";
import type { PlanPage, PollPage } from "./queries";

/** The lists a plan may stand in: the caller's own and a community's. */
const LISTS = [keys.planLists, keys.everyCommunityList] as const;

/** One page of who is free as it is cached; `mine` (the caller's own status) comes with the first page only. */
export interface FreeBoardPage {
  statuses: plans.FreeStatus[];
  mine?: plans.FreeStatus;
  nextCursor: string;
}

/**
 * Rewrites the loaded statuses of friends, page by page (the first page has
 * index 0), and those of a read in flight when it lands (`pushTo`).
 */
export function patchFreeStatuses(
  queryClient: QueryClient,
  patch: (statuses: plans.FreeStatus[], pageIndex: number) => plans.FreeStatus[],
): void {
  pushTo<InfiniteData<FreeBoardPage, string>>(queryClient, keys.freeFriends, (board) => ({
    ...board,
    pages: board.pages.map((page, index) => ({ ...page, statuses: patch(page.statuses, index) })),
  }));
}

/*
 * The answers to the caller's own changes (`docs/domains/realtime.md#client-contract`,
 * rule 2: an answer is a read). Each `answer…` takes the request as it is
 * sent: what is pushed about the same thing while it is on its way is applied
 * after the answer, in the cache and on a read of it in flight, so the answer
 * does not undo it (a plan removed meanwhile stays removed). Each resolves to
 * the answer; a refusal is thrown on and changes nothing.
 */

/** Sets (or clears) the caller's own status, from the answer to setting or ending it. */
export function answerFreeStatus<A>(
  queryClient: QueryClient,
  request: Promise<A>,
  mine: (answer: A) => plans.FreeStatus | undefined,
): Promise<A> {
  return pushAnswer(queryClient, [keys.freeFriends], request, (answer) => {
    const status = mine(answer);
    return (board: InfiniteData<FreeBoardPage, string>) => ({
      ...board,
      pages: board.pages.map((page, index) => (index === 0 ? { ...page, mine: status } : page)),
    });
  });
}

/** Stores the plan an answer carries on the plan's page, and reads the lists it is in again. */
export async function answerPlan<A extends { plan?: plans.Plan }>(
  queryClient: QueryClient,
  planId: string,
  request: Promise<A>,
): Promise<A> {
  const answer = await pushAnswer(queryClient, [keys.plan(planId)], request, ({ plan }) =>
    plan ? () => plan : undefined,
  );
  if (answer.plan && queryClient.getQueryData(keys.plan(planId)) === undefined)
    queryClient.setQueryData(keys.plan(planId), answer.plan);
  void reread(queryClient, [...LISTS, keys.peopleLists(planId), keys.calendars]);
  return answer;
}

/** Stores the poll an answer carries under both of its addresses, and reads the lists again. */
export async function answerPoll<A extends { poll?: plans.Poll }>(
  queryClient: QueryClient,
  poll: Pick<plans.Poll, "id" | "shortId">,
  request: Promise<A>,
): Promise<A> {
  const addresses = [poll.id, ...(poll.shortId ? [poll.shortId] : [])].map(keys.poll);
  const answer = await pushAnswer(queryClient, addresses, request, ({ poll: answered }) =>
    answered ? () => answered : undefined,
  );
  void reread(queryClient, [keys.polls, keys.calendars]);
  return answer;
}

/**
 * Stores a plan just created (or one the person just joined by link), so its
 * page opens without asking again. Nothing can be reading a plan nobody had,
 * so it is written as it is.
 */
export function rememberPlan(queryClient: QueryClient, plan: plans.Plan | undefined): void {
  if (!plan) return;
  queryClient.setQueryData(keys.plan(plan.id), plan);
  void reread(queryClient, [...LISTS, keys.calendars]);
}

/** Takes what the caller deleted or left off the days of the calendar. */
function offTheCalendar(queryClient: QueryClient, id: string): void {
  pushToAll<plans.CalendarEntry[]>(queryClient, keys.calendars, (entries) =>
    without(entries, (entry) => entry.refId === id),
  );
}

/**
 * Forgets a plan the caller left or deleted: it is out of their lists at once, and those are read again. One they
 * left stays in its community's.
 */
export function forgetPlan(
  queryClient: QueryClient,
  planId: string,
  { deleted }: { deleted: boolean },
): void {
  for (const lists of deleted ? LISTS : [keys.planLists])
    pushToAll<InfiniteData<PlanPage>>(queryClient, lists, (data) =>
      changePages(data, "plans", (items) => without(items, (plan) => plan.id === planId)),
    );
  offTheCalendar(queryClient, planId);
  queryClient.removeQueries({ queryKey: keys.plan(planId) });
  void reread(queryClient, [...LISTS, keys.calendars]);
}

/** Takes a date poll the caller left or deleted out of their polls at once, and reads those again. Its page is the app's to forget. */
export function dropPoll(queryClient: QueryClient, pollId: string): void {
  pushTo<InfiniteData<PollPage>>(queryClient, keys.polls, (data) =>
    changePages(data, "polls", (items) => without(items, (poll) => poll.id === pollId)),
  );
  offTheCalendar(queryClient, pollId);
  void reread(queryClient, [keys.polls, keys.calendars]);
}

/** Takes a countdown the caller deleted out of the list at once, and reads it again. Its page is the app's to forget. */
export function dropCountdown(queryClient: QueryClient, countdownId: string): void {
  pushTo<plans.Countdown[]>(queryClient, keys.countdowns, (items) =>
    without(items, (countdown) => countdown.id === countdownId),
  );
  offTheCalendar(queryClient, countdownId);
  void reread(queryClient, [keys.countdowns, keys.calendars]);
}

/** Stores a poll just created under both of its addresses, as `rememberPlan` does. */
export function rememberPoll(queryClient: QueryClient, poll: plans.Poll | undefined): void {
  if (!poll) return;
  queryClient.setQueryData(keys.poll(poll.id), poll);
  if (poll.shortId) queryClient.setQueryData(keys.poll(poll.shortId), poll);
  void reread(queryClient, [keys.polls, keys.calendars]);
}

/** The plan as a loaded list has it: something to show while the plan itself is read. */
export function planInLists(queryClient: QueryClient, planId: string): plans.Plan | undefined {
  return queryClient
    .getQueriesData<InfiniteData<PlanPage>>({
      predicate: ({ queryKey }) =>
        LISTS.some((list) => list.every((part, i) => queryKey[i] === part)),
    })
    .flatMap(([, list]) => list?.pages.flatMap((page) => page.plans) ?? [])
    .find((plan) => plan.id === planId);
}

/**
 * Shows the caller's answer at once, before the server confirms it; returns
 * the answer it replaced. The confirmation (`answerPlan`) then sets it right.
 */
export function showMyRsvp(
  queryClient: QueryClient,
  planId: string,
  rsvp: plans.Rsvp,
): plans.Rsvp | undefined {
  const before = queryClient.getQueryData<plans.Plan | null>(keys.plan(planId))?.myRsvp;
  queryClient.setQueryData<plans.Plan | null>(
    keys.plan(planId),
    (current) => current && { ...current, myRsvp: rsvp },
  );
  return before;
}

/**
 * Applies a pushed `PlansEvent` to what is loaded. Events carry IDs and
 * counters, never names or comments, so most of them only say "this changed":
 * the checklist, the counts and the free statuses are patched in place, the
 * rest is read again. Both go by `docs/domains/realtime.md#client-contract`, rule 2:
 * patches and removals through `pushTo`, so that a read made before them
 * cannot undo them, and reading again through `reread`, which replaces a read
 * in flight instead of joining it.
 */
export function applyPlansEvent(queryClient: QueryClient, event: plans.PlansEvent["event"]): void {
  const readAgain = (...queryKeys: QueryKey[]) => void reread(queryClient, queryKeys);
  switch (event.case) {
    case "freeStatusChanged": {
      const { userId, status } = event.value;
      patchFreeStatuses(queryClient, (statuses, pageIndex) => {
        const held = statuses.find((existing) => existing.user?.id === userId);
        const others = statuses.filter((existing) => existing !== held);
        // The frame goes to many people, so it cannot say what the friend takes from this one.
        return status && pageIndex === 0 ? [{ ...status, reach: held?.reach }, ...others] : others;
      });
      // The server's order (running first, then by start) comes with the next read, and so does a
      // status where none was held.
      readAgain(keys.freeFriends, keys.freeStatus(userId));
      break;
    }
    case "freeAnswer":
      readAgain(keys.free);
      break;
    case "planChanged": {
      const { planId, change } = event.value;
      if (change === plans.PlanChange.REMOVED) {
        pushTo<plans.Plan | null>(queryClient, keys.plan(planId), () => null);
        queryClient.removeQueries({ queryKey: keys.expenses(planId) });
        queryClient.removeQueries({ queryKey: keys.split(planId) });
        readAgain(...LISTS, keys.calendars);
      } else readAgain(keys.plan(planId), keys.peopleLists(planId), ...LISTS, keys.calendars);
      break;
    }
    case "planRsvpChanged": {
      const { planId, counts } = event.value;
      // The counts are right at once; names, comments and the waitlist order follow.
      if (counts)
        pushTo<plans.Plan | null>(queryClient, keys.plan(planId), (plan) => ({ ...plan, counts }));
      // Who may hold a share of an expense follows who is going.
      readAgain(keys.plan(planId), keys.peopleLists(planId), ...LISTS, keys.split(planId));
      break;
    }
    case "checklistChanged": {
      const { planId, item, removedItemId } = event.value;
      pushTo<plans.Plan | null>(queryClient, keys.plan(planId), (plan) => ({
        ...plan,
        checklist: mergeChecklist(plan.checklist, item, removedItemId),
      }));
      readAgain(keys.planLists);
      break;
    }
    case "expensesChanged": {
      const { planId } = event.value;
      readAgain(keys.expenses(planId), keys.split(planId), keys.plan(planId));
      break;
    }
    case "pollChanged": {
      const changed = event.value;
      const isIt = (poll: plans.Poll) => poll.id === changed.pollId;
      // A poll is held under its ID and under the short ID of its link, and a first read does not
      // say which poll it is until it lands: the change goes to every read in flight too, and
      // looks at the poll there.
      for (const query of queryClient.getQueryCache().findAll({ queryKey: keys.everyPoll })) {
        const held = query.state.data as plans.Poll | null | undefined;
        if (held === null || (held && !isIt(held))) continue;
        pushTo<plans.Poll | null>(queryClient, query.queryKey, (poll) =>
          !isIt(poll) ? poll : changed.deleted ? null : applyTallies(poll, changed),
        );
        // Who answered what (the grid) is not in the event.
        if (held && !changed.deleted) readAgain(query.queryKey);
      }
      readAgain(keys.polls, keys.calendars, ...(changed.planId ? [keys.planLists] : []));
      break;
    }
    case "anniversaryChanged":
      readAgain(keys.anniversaries, keys.calendars);
      break;
    default:
      break;
  }
}

/**
 * What is loaded of a community's plans: its lists, the caller's own, and the plans opened by their
 * own address, which are not keyed by it. One still on its first read may be one of them.
 */
export function plansOfCommunity(queryClient: QueryClient, communityId: string): QueryKey[] {
  const opened = queryClient
    .getQueryCache()
    .findAll({ queryKey: keys.everyPlan })
    .flatMap(({ queryKey, state }) => {
      const plan = state.data as plans.Plan | null | undefined;
      if (plan === undefined) return [queryKey];
      return plan?.community?.id === communityId ? [queryKey, keys.peopleLists(plan.id)] : [];
    });
  return [...opened, keys.communityLists(communityId), keys.planLists, keys.calendars];
}

/**
 * One of a community's plans changed (`CommunityPlanChanged`): whoever has the community open is
 * told, with IDs only, so what they hold of it is read again.
 */
export function applyCommunityPlanChanged(
  queryClient: QueryClient,
  { communityId, planId }: { communityId: string; planId: string },
): void {
  void reread(queryClient, [
    keys.plan(planId),
    keys.peopleLists(planId),
    keys.expenses(planId),
    keys.split(planId),
    keys.communityLists(communityId),
    keys.planLists,
    keys.calendars,
  ]);
}

/** The checklist with one item added, replaced or removed. */
export function mergeChecklist(
  items: plans.ChecklistItem[],
  item: plans.ChecklistItem | undefined,
  removedItemId = "",
): plans.ChecklistItem[] {
  const rest = items.filter((existing) => existing.id !== removedItemId);
  if (!item) return rest;
  return rest.some((existing) => existing.id === item.id)
    ? rest.map((existing) => (existing.id === item.id ? item : existing))
    : [...rest, item];
}

function applyTallies(poll: plans.Poll, changed: plans.PollChanged): plans.Poll {
  const tallies = new Map(changed.tallies.map((tally) => [tally.slotId, tally]));
  return {
    ...poll,
    status: changed.status || poll.status,
    answeredCount: changed.answeredCount,
    bestSlotId: changed.bestSlotId,
    planId: changed.planId || poll.planId,
    slots: poll.slots.map((slot) => {
      const tally = tallies.get(slot.id);
      return tally
        ? {
            ...slot,
            yesCount: tally.yesCount,
            maybeCount: tally.maybeCount,
            noCount: tally.noCount,
          }
        : slot;
    }),
  };
}
