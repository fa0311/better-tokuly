import type { plans } from "@tokuly/api";

/** Query keys of the plans domain; all start with `plans`, so one invalidation refreshes everything. */
export const planKeys = {
  all: ["plans"] as const,
  free: ["plans", "free"] as const,
  freeFriends: ["plans", "free", "friends"] as const,
  freeAnswers: ["plans", "free", "answers"] as const,
  freeAlerts: ["plans", "free", "alerts"] as const,
  freeStatuses: ["plans", "free", "status"] as const,
  /** One person's status; the caller's own under the empty ID. */
  freeStatus: (userId: string) => ["plans", "free", "status", userId] as const,
  planLists: ["plans", "list"] as const,
  planList: (filter: plans.PlanListFilter) => ["plans", "list", filter] as const,
  plan: (planId: string) => ["plans", "plan", planId] as const,
  /** The plans of one community, by its ID. */
  communityLists: (communityId: string) => ["plans", "community", communityId] as const,
  communityList: (communityId: string, past: boolean) =>
    ["plans", "community", communityId, past] as const,
  everyCommunityList: ["plans", "community"] as const,
  everyPlan: ["plans", "plan"] as const,
  /** Who gave one answer to a plan, in pages. */
  peopleLists: (planId: string) => ["plans", "people", planId] as const,
  people: (planId: string, rsvp: plans.Rsvp) => ["plans", "people", planId, rsvp] as const,
  /** Everyone going, for what an expense is split among. */
  going: (planId: string) => ["plans", "people", planId, "going"] as const,
  checkInCode: (planId: string) => ["plans", "check-in-code", planId] as const,
  expenses: (planId: string) => ["plans", "expenses", planId] as const,
  split: (planId: string) => ["plans", "split", planId] as const,
  polls: ["plans", "polls"] as const,
  everyPoll: ["plans", "poll"] as const,
  /** `pollId` is whatever the address names: the ID or the short ID of the link. */
  poll: (pollId: string) => ["plans", "poll", pollId] as const,
  countdowns: ["plans", "countdowns"] as const,
  countdown: (countdownId: string) => ["plans", "countdown", countdownId] as const,
  anniversaries: ["plans", "anniversaries"] as const,
  birthdays: ["plans", "birthdays"] as const,
  /** Whom a new plan asks along, by the group or the community it is started from. */
  startPeople: (group: string, community: string) => ["plans", "start", group, community] as const,
  settings: ["plans", "settings"] as const,
  calendar: (month: string) => ["plans", "calendar", month] as const,
  calendars: ["plans", "calendar"] as const,
};
