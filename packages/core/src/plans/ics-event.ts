import { type plans, toDate } from "@tokuly/api";

/** One calendar event for an `.ics` file: on a day (`date`) or at a time (`start`). */
export interface IcsEvent {
  /** Stable across exports, so importing twice updates instead of duplicating. */
  uid: string;
  title: string;
  /** All-day event: `YYYY-MM-DD` (and optionally the last day it covers). */
  date?: string;
  endDate?: string;
  /** Timed event. Without `end` it lasts an hour. */
  start?: Date;
  end?: Date;
  description?: string;
  location?: string;
  url?: string;
}

/** A plan as a calendar event, for "add to my calendar"; `url` is the plan's page. */
export function planIcsEvent(plan: plans.Plan, url: string): IcsEvent {
  const time = plan.time;
  return {
    uid: `plan-${plan.id}`,
    title: `${plan.emoji ? `${plan.emoji} ` : ""}${plan.title}`,
    date: time?.start.case === "startDate" ? time.start.value : undefined,
    endDate: time?.end.case === "endDate" ? time.end.value : undefined,
    start: time?.start.case === "startAt" ? toDate(time.start.value) : undefined,
    end: time?.end.case === "endAt" ? toDate(time.end.value) : undefined,
    description: plan.description || undefined,
    location: plan.online
      ? plan.onlineUrl || undefined
      : plan.place
        ? [plan.place.name, plan.place.address].filter(Boolean).join(" ")
        : undefined,
    url,
  };
}
