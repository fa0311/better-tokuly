import { school } from "@tokuly/api";

/** The lists of assignments, as their tabs name them. */
export const ASSIGNMENT_FILTERS = {
  open: school.AssignmentFilter.OPEN,
  done: school.AssignmentFilter.DONE,
  all: school.AssignmentFilter.ALL,
} as const;

/** What study time is added up over, as its tabs name it. */
export const STATS_PERIODS = {
  day: school.StatsPeriod.DAY,
  week: school.StatsPeriod.WEEK,
  month: school.StatsPeriod.MONTH,
} as const;
