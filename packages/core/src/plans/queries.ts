import { plans, toMillis } from "@tokuly/api";
import { type ClientSource, everyPage, journal } from "../query";
import { planKeys as keys } from "./keys";

type Plans = ClientSource<typeof plans.PlanService>;
type Polls = ClientSource<typeof plans.PollService>;
type Days = ClientSource<typeof plans.AnniversaryService>;
type Frees = ClientSource<typeof plans.FreeService>;
type Calendars = ClientSource<typeof plans.CalendarService>;

/** How many plans a list asks for at a time. */
const PAGE_SIZE = 30;

/** One page of a list of plans, as it is cached. */
export interface PlanPage {
  plans: plans.Plan[];
  nextCursor: string;
}

/** One page of who answered a plan, as it is cached. */
export interface PeoplePage {
  participants: plans.PlanParticipant[];
  nextCursor: string;
}

/** One page of the caller's date polls, as it is cached. */
export interface PollPage {
  polls: plans.Poll[];
  nextCursor: string;
}

/** The lists of the caller's plans, as their tabs name them. */
export const PLAN_FILTERS = {
  upcoming: plans.PlanListFilter.UPCOMING,
  invited: plans.PlanListFilter.INVITED,
  past: plans.PlanListFilter.PAST,
} as const;

/** Query options of plans. Each app adds its hooks around them. */
export const planQueries = {
  /**
   * One plan with its participants and checklist; `null` when it is not the
   * caller's to read. Pushes reach it through `pushTo` (see `applyPlansEvent`).
   */
  plan: (client: Plans, planId: string) => ({
    queryKey: keys.plan(planId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getPlan({ planId }, { signal })).plan ?? null,
    persister: journal,
  }),

  /** The caller's plans of one kind (declined ones left out), in pages. */
  list: (client: Plans, filter: plans.PlanListFilter) => ({
    queryKey: keys.planList(filter),
    queryFn: async ({ pageParam }: { pageParam: string }): Promise<PlanPage> => {
      const response = await client().listPlans({
        filter,
        includeDeclined: false,
        page: { limit: PAGE_SIZE, cursor: pageParam },
      });
      return { plans: response.plans, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (page: PlanPage) => page.nextCursor || undefined,
  }),

  /** A community's plans: what is not over yet, or what is (`past`), in pages. */
  ofCommunity: (client: Plans, communityId: string, past: boolean) => ({
    queryKey: keys.communityList(communityId, past),
    queryFn: async ({ pageParam }: { pageParam: string }): Promise<PlanPage> => {
      const response = await client().listCommunityPlans({
        communityId,
        past,
        page: { limit: PAGE_SIZE, cursor: pageParam },
      });
      return { plans: response.plans, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (page: PlanPage) => page.nextCursor || undefined,
  }),

  /** Who gave one answer to a plan, in pages; the waitlist in its order. */
  people: (client: Plans, planId: string, rsvp: plans.Rsvp) => ({
    queryKey: keys.people(planId, rsvp),
    queryFn: async ({ pageParam }: { pageParam: string }): Promise<PeoplePage> => {
      const response = await client().listPlanParticipants({
        planId,
        rsvp,
        page: { limit: PAGE_SIZE, cursor: pageParam },
      });
      return { participants: response.participants, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (page: PeoplePage) => page.nextCursor || undefined,
  }),

  /** Everyone going: a community's plan carries only the first few with it. */
  going: (client: Plans, planId: string) => ({
    queryKey: keys.going(planId),
    queryFn: () =>
      everyPage(async (cursor) => {
        const { participants, page } = await client().listPlanParticipants({
          planId,
          rsvp: plans.Rsvp.GOING,
          page: { limit: 100, cursor },
        });
        return { items: participants, next: page?.nextCursor };
      }),
  }),

  /** The code shown where people meet; the next one is asked for as this one ends. */
  checkInCode: (client: Plans, planId: string) => ({
    queryKey: keys.checkInCode(planId),
    queryFn: () => client().getCheckInCode({ planId }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: ({ state }: { state: { data?: plans.GetCheckInCodeResponse } }) => {
      const expires = state.data?.expiresAt;
      return expires ? Math.max(1000, toMillis(expires) - Date.now() + 500) : 15_000;
    },
  }),

  /**
   * One date poll by its ID or the short ID of its link; `null` when the
   * caller may not see it. Pushes reach it through `pushTo`.
   */
  poll: (client: Polls, pollId: string) => ({
    queryKey: keys.poll(pollId),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      (await client().getPoll({ pollId }, { signal })).poll ?? null,
    persister: journal,
  }),

  /** The polls the caller created or takes part in, open ones first, in pages. */
  polls: (client: Polls) => ({
    queryKey: keys.polls,
    queryFn: async ({ pageParam }: { pageParam: string }): Promise<PollPage> => {
      const response = await client().listPolls({ page: { limit: PAGE_SIZE, cursor: pageParam } });
      return { polls: response.polls, nextCursor: response.page?.nextCursor ?? "" };
    },
    initialPageParam: "",
    getNextPageParam: (page: PollPage) => page.nextCursor || undefined,
  }),
  /**
   * Every expense of a plan (they come in pages; a plan holds at most 500).
   * `expensesChanged` pushes read it again.
   */
  expenses: (client: Plans, planId: string) => ({
    queryKey: keys.expenses(planId),
    queryFn: async (): Promise<plans.Expense[]> => {
      const expenses: plans.Expense[] = [];
      let cursor = "";
      do {
        const page = await client().listExpenses({ planId, page: { limit: 100, cursor } });
        expenses.push(...page.expenses);
        cursor = page.page?.nextCursor ?? "";
      } while (cursor);
      return expenses;
    },
  }),

  /** Where everyone stands per currency, the transfers that settle it, and the transfers recorded. */
  split: (client: Plans, planId: string) => ({
    queryKey: keys.split(planId),
    queryFn: () => client().getSplit({ planId }),
  }),

  /** Everything dated in `month` (`YYYY-MM`), its days on `zone`'s clock. */
  calendar: (client: Calendars, month: string, zone: string) => ({
    queryKey: keys.calendar(month),
    queryFn: async () => (await client().getCalendar({ month, timeZone: zone })).entries,
  }),

  /** The caller's countdowns and the ones friends shared with them, nearest day first. */
  countdowns: (client: Days) => ({
    queryKey: keys.countdowns,
    queryFn: async () =>
      (await client().listCountdowns({ page: { limit: 100, cursor: "" } })).countdowns,
  }),

  /** The caller's "days since" counters, and couple invitations sent and received. */
  anniversaries: (client: Days) => ({
    queryKey: keys.anniversaries,
    queryFn: async () => (await client().listAnniversaries({})).anniversaries,
  }),

  /** Birthdays of the friends who share theirs, next one first. */
  birthdays: (client: Days) => ({
    queryKey: keys.birthdays,
    queryFn: async () => (await client().listBirthdays({})).birthdays,
  }),

  /** The friends the caller asked to be told about when they are free. */
  freeAlerts: (client: Frees) => ({
    queryKey: keys.freeAlerts,
    queryFn: async () =>
      (await client().listFreeAlerts({ page: { limit: 200, cursor: "" } })).users,
  }),
};
