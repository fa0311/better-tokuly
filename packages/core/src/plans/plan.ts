import { type common, fromDate, type MessageInitShape, plans, toDate } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { dayWithTime } from "../format/day-time";
import { openStart, rangeMark } from "../format/range";
import {
  addDays,
  combine,
  daysBetween,
  formatDay,
  formatTime,
  timeOf,
  todayYmd,
  ymd,
} from "./dates";

/**
 * A plan's rules and its form: who may do what, how the time of a plan is
 * written and read, and what the form sends. Every function that reads a
 * day or a time takes the zone plans work in (the account's).
 */

/** What a new plan starts from: the fields of a `CreatePlanRequest` that are known already. */
export type PlanDraft = Partial<
  Pick<plans.CreatePlanRequest, "title" | "emoji" | "description" | "time" | "place" | "inviteeIds">
> & {
  /** Whose plan it is; friends without one. */
  circle?: PlanCircle;
};

/** The community whose plan it is, as the editor names it. */
export type PlanCircle = Pick<plans.PlanCommunity, "id" | "handle" | "name">;

interface Spot {
  lat: number;
  lng: number;
}

/** How the time of a plan is given: not yet, a day, or a day and a time. */
export type WhenKind = "tbd" | "date" | "time";

/** What the plan form holds while it is being filled in. */
export interface PlanFormValue {
  /** Whose plan it is: a community's, or without one that of the friends asked. */
  circle?: PlanCircle;
  title: string;
  emoji: string;
  description: string;
  when: WhenKind;
  date: string;
  time: string;
  hasEnd: boolean;
  endDate: string;
  endTime: string;
  /** Online plans have an address to join at instead of a place. */
  online: boolean;
  onlineUrl: string;
  placeName: string;
  address: string;
  /** Kept from a place chosen by itself, while its name and its pin stay. */
  picked?: { name: string; placeId: string; location?: Spot };
  /** Where its pin is, while it has one (`pinning`). */
  pin?: Spot;
  pinning: boolean;
  invitees: common.UserSummary[];
  guestsCanInvite: boolean;
  /** Empty = no limit. */
  capacity: string;
  remindDayBefore: boolean;
  remindMinutesBefore: number;
  currency: string;
  /** `null`: taken off; not there: as it was. */
  cover?: { assetId: string; preview: string } | null;
}

/**
 * Whether who is on their way to it can be asked: it has a place, goes on, and the viewer is in it.
 * Among friends only: who sets off to a community's plan tells their friends, not the community.
 */
export const isGoneTo = (plan: plans.Plan): boolean =>
  !plan.community &&
  Boolean(plan.place?.location) &&
  plan.status === plans.PlanStatus.ACTIVE &&
  plan.myRsvp !== plans.Rsvp.UNSPECIFIED &&
  plan.myRsvp !== plans.Rsvp.DECLINED;

/** Where 「向かう」 of a plan leads: to the plan itself while one can set off to it, else to its place. */
export const wayToPlan = (plan: plans.Plan) => {
  const at = plan.place?.location;
  return (
    at && {
      planId: isGoneTo(plan) && !plan.over ? plan.id : undefined,
      lat: at.lat,
      lng: at.lng,
      name: plan.place?.name ?? "",
    }
  );
};

export const EMPTY_FORM: PlanFormValue = {
  title: "",
  emoji: "",
  description: "",
  when: "tbd",
  date: "",
  time: "",
  hasEnd: false,
  endDate: "",
  endTime: "",
  online: false,
  onlineUrl: "",
  placeName: "",
  address: "",
  pinning: false,
  invitees: [],
  guestsCanInvite: true,
  capacity: "",
  remindDayBefore: true,
  remindMinutesBefore: 60,
  currency: "JPY",
};

/** The reminder lead times offered, in minutes (0 = off). */
export const REMINDER_MINUTES = [0, 10, 30, 60, 120, 180] as const;

/** The lead times to choose from: one set elsewhere (another client, an older version) stays among them. */
export const reminderChoices = (current: number): number[] => [
  ...new Set([...REMINDER_MINUTES, current]),
];

/** A few emoji to stand for a plan in one tap; each app's picker has any other. */
export const PLAN_EMOJI = ["🎤", "🍜", "🎬", "🛍️", "⚽", "📚", "🎡", "☕", "🎮", "🎂", "🏖️", "🎉"];

/** How far back the server takes the start of a plan. */
export const PLAN_START_PAST_DAYS = 31;
/** Longest interval the server accepts between a plan's start and end. */
export const PLAN_MAX_LENGTH_DAYS = 31;

/** Calendar days shown by a plan start picker, relative to the plan's time zone. */
export const planStartRange = (today: string): { min: string } => ({
  min: addDays(today, -PLAN_START_PAST_DAYS),
});

/** The time part of the form from a plan's (or a draft's) time. */
function timeFields(
  time: plans.PlanTime | undefined,
  zone: string,
): Pick<PlanFormValue, "when" | "date" | "time" | "hasEnd" | "endDate" | "endTime"> {
  const none = {
    when: "tbd" as const,
    date: "",
    time: "",
    hasEnd: false,
    endDate: "",
    endTime: "",
  };
  if (!time) return none;
  if (time.start.case === "startDate") {
    const endDate = time.end.case === "endDate" ? time.end.value : "";
    return { ...none, when: "date", date: time.start.value, hasEnd: Boolean(endDate), endDate };
  }
  if (time.start.case === "startAt") {
    const start = toDate(time.start.value)!;
    const end = time.end.case === "endAt" ? toDate(time.end.value) : undefined;
    return {
      when: "time",
      date: ymd(start, zone),
      time: timeOf(start, zone),
      hasEnd: Boolean(end),
      endDate: end ? ymd(end, zone) : "",
      endTime: end ? timeOf(end, zone) : "",
    };
  }
  return none;
}

/** The place part of the form from a plan's (or a draft's) place. */
function placeFields(
  place: Pick<plans.PlanPlace, "name" | "address" | "placeId" | "location"> | undefined,
): Pick<PlanFormValue, "placeName" | "address" | "picked" | "pin" | "pinning"> {
  const pin = place?.location && { lat: place.location.lat, lng: place.location.lng };
  return {
    placeName: place?.name ?? "",
    address: place?.address ?? "",
    picked: place && { name: place.name, placeId: place.placeId, location: pin },
    pin,
    pinning: Boolean(pin),
  };
}

export function formFromPlan(plan: plans.Plan, zone: string): PlanFormValue {
  return {
    ...EMPTY_FORM,
    circle: plan.community,
    title: plan.title,
    emoji: plan.emoji,
    description: plan.description,
    ...timeFields(plan.time, zone),
    online: plan.online,
    onlineUrl: plan.onlineUrl,
    ...placeFields(plan.place),
    guestsCanInvite: plan.guestsCanInvite,
    capacity: plan.capacity > 0 ? String(plan.capacity) : "",
    remindDayBefore: plan.remindDayBefore,
    remindMinutesBefore: plan.remindMinutesBefore,
    currency: plan.currency || "JPY",
  };
}

/** A new plan's form from what is known already; `friends` turns invitee IDs into people. */
export function formFromDraft(
  draft: PlanDraft | null,
  friends: common.UserSummary[],
  zone: string,
): PlanFormValue {
  if (!draft) return EMPTY_FORM;
  const wanted = new Set(draft.inviteeIds ?? []);
  return {
    ...EMPTY_FORM,
    circle: draft.circle,
    title: draft.title ?? "",
    emoji: draft.emoji ?? "",
    description: draft.description ?? "",
    ...timeFields(draft.time, zone),
    ...placeFields(draft.place),
    invitees: friends.filter((friend) => wanted.has(friend.id)),
  };
}

/**
 * What is wrong with the time of the form, as a key of the `plan.form.errors`
 * strings; `null` when nothing is. A day is needed unless the time is to be
 * decided, a time when the plan has one, and an end after the start, at most
 * 31 days later (`plan.rs`).
 */
export function timeProblem(value: PlanFormValue, zone: string): "date" | "time" | "end" | null {
  if (value.when !== "tbd" && !value.date) return "date";
  if (value.when === "time" && !combine(value.date, value.time, zone)) return "time";
  if (value.when !== "tbd" && value.hasEnd) {
    if (value.when === "date" && value.endDate) {
      const length = daysBetween(value.date, value.endDate);
      if (length < 0 || length > PLAN_MAX_LENGTH_DAYS) return "end";
    }
    if (value.when === "time") {
      const [start, end] = [
        combine(value.date, value.time, zone),
        combine(value.endDate || value.date, value.endTime, zone),
      ];
      // The server wants it to end after it starts; a time a daylight-saving jump skips is the jump's moment.
      if (
        !end ||
        !start ||
        end <= start ||
        end.getTime() - start.getTime() > PLAN_MAX_LENGTH_DAYS * 86_400_000
      )
        return "end";
    }
  }
  return null;
}

/**
 * The form with a new end time. One at or before the start time on the
 * start's day is taken as the next day (a night out past midnight); an end
 * day already after the start stays.
 */
export function withEndTime(value: PlanFormValue, endTime: string): PlanFormValue {
  const sameDay = !value.endDate || value.endDate === value.date;
  const overnight = sameDay && value.date !== "" && value.time !== "" && endTime <= value.time;
  return { ...value, endTime, ...(overnight ? { endDate: addDays(value.date, 1) } : {}) };
}

/** The form's time as the API takes it; an empty message means "to be decided". */
export function toPlanTime(
  value: PlanFormValue,
  zone: string,
): MessageInitShape<typeof plans.PlanTimeSchema> {
  if (value.when === "date") {
    return {
      start: { case: "startDate", value: value.date },
      end:
        value.hasEnd && value.endDate
          ? { case: "endDate", value: value.endDate }
          : { case: undefined },
      timeZone: zone,
    };
  }
  if (value.when === "time") {
    const start = combine(value.date, value.time, zone);
    const end = value.hasEnd ? combine(value.endDate || value.date, value.endTime, zone) : null;
    if (start)
      return {
        start: { case: "startAt", value: fromDate(start) },
        end: end ? { case: "endAt", value: fromDate(end) } : { case: undefined },
        timeZone: zone,
      };
  }
  return { timeZone: zone };
}

/** The form's place; an empty name removes the place. */
export function toPlanPlace(value: PlanFormValue): MessageInitShape<typeof plans.PlanPlaceSchema> {
  const name = value.placeName.trim();
  const location = name && value.pinning ? value.pin : undefined;
  // The place is where its pin is: moved, or taken off, it is a spot of its own.
  const kept = value.picked?.name === name && samePoint(location, value.picked.location);
  return {
    name,
    address: name ? value.address.trim() : "",
    location,
    placeId: kept ? (value.picked?.placeId ?? "") : "",
  };
}

const samePoint = (a: Spot | undefined, b: Spot | undefined) =>
  a?.lat === b?.lat && a?.lng === b?.lng;

/** What both sending a new plan and changing one say of it. */
const shared = (form: PlanFormValue) => ({
  title: form.title.trim(),
  emoji: form.emoji,
  description: form.description.trim(),
  online: form.online,
  onlineUrl: form.online ? form.onlineUrl.trim() : "",
  guestsCanInvite: form.guestsCanInvite,
  capacity: form.capacity ? Number(form.capacity) : 0,
  remindDayBefore: form.remindDayBefore,
  remindMinutesBefore: form.remindMinutesBefore,
  currency: form.currency,
});

export function toCreateRequest(
  value: PlanFormValue,
  zone: string,
): MessageInitShape<typeof plans.CreatePlanRequestSchema> {
  return {
    ...shared(value),
    communityId: value.circle?.id ?? "",
    // Nobody is invited to a community's plan: its members answer it.
    inviteeIds: value.circle ? [] : value.invitees.map((user) => user.id),
    time: value.when === "tbd" ? undefined : toPlanTime(value, zone),
    place: !value.online && value.placeName.trim() ? toPlanPlace(value) : undefined,
    coverAssetId: value.cover?.assetId ?? "",
  };
}

/**
 * What changed between two states of the form, as an update: only those
 * fields, so someone else's change made meanwhile stays. A change of the
 * time or the place tells everyone in the plan.
 */
export function toUpdateRequest(
  planId: string,
  before: PlanFormValue,
  value: PlanFormValue,
  zone: string,
): MessageInitShape<typeof plans.UpdatePlanRequestSchema> {
  const same = (a: unknown, b: unknown) =>
    JSON.stringify(a, (_key, item) => (typeof item === "bigint" ? item.toString() : item)) ===
    JSON.stringify(b, (_key, item) => (typeof item === "bigint" ? item.toString() : item));
  const fields = (form: PlanFormValue) => ({
    ...shared(form),
    time: toPlanTime(form, zone),
    // An online plan has none, and one that is no longer online says where it is, if anywhere.
    place: form.online ? undefined : toPlanPlace(form),
  });
  const [was, now] = [fields(before), fields(value)];
  const changed = Object.fromEntries(
    Object.entries(now).filter(([key, item]) => !same(was[key as keyof typeof was], item)),
  );
  return {
    planId,
    ...changed,
    coverAssetId: value.cover === undefined ? undefined : (value.cover?.assetId ?? ""),
  };
}

/** "12月24日(火) 18:00〜21:00", "12月24日(火)", or "日にち未定", in the language of `i18n`. */
export function planTimeText(
  i18n: I18n,
  time: plans.PlanTime | undefined,
  zone: string,
  now: Date = new Date(),
): string {
  const { language } = i18n;
  const today = todayYmd(zone, now);
  if (time?.start.case === "startDate") {
    const end =
      time.end.case === "endDate" && time.end.value !== time.start.value
        ? `${rangeMark(language)}${formatDay(time.end.value, language, today)}`
        : "";
    return `${formatDay(time.start.value, language, today)}${end}`;
  }
  if (time?.start.case === "startAt") {
    const start = toDate(time.start.value)!;
    const end = time.end.case === "endAt" ? toDate(time.end.value) : undefined;
    const startDay = ymd(start, zone);
    const startText = dayWithTime(
      language,
      formatDay(startDay, language, today),
      formatTime(start, language, zone),
    );
    if (!end) return openStart(language, startText);
    const endDay = ymd(end, zone);
    const endTime = formatTime(end, language, zone);
    const endText =
      endDay === startDay
        ? endTime
        : dayWithTime(language, formatDay(endDay, language, today), endTime);
    return `${startText}${rangeMark(language)}${endText}`;
  }
  return i18n.t("plan.tbd", { ns: "plans" });
}

/** The day a plan is on (on the zone's calendar), or nothing while it is to be decided. */
export function planDay(time: plans.PlanTime | undefined, zone: string): string | undefined {
  if (time?.start.case === "startDate") return time.start.value;
  if (time?.start.case === "startAt") return ymd(toDate(time.start.value)!, zone);
  return undefined;
}

/** "今日", "あした", "あと3日" for a plan that lies ahead. */
export function untilText(
  i18n: I18n,
  time: plans.PlanTime | undefined,
  zone: string,
  now: Date = new Date(),
): string | undefined {
  const day = planDay(time, zone);
  if (!day) return undefined;
  const days = daysBetween(todayYmd(zone, now), day);
  if (days < 0) return undefined;
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(key, { ns: "plans", ...options });
  return days === 0
    ? t("plan.today")
    : days === 1
      ? t("plan.tomorrow")
      : t("plan.inDays", { count: days });
}

/**
 * Where a plan is in its time; nothing while it is to be decided. One on a day runs that day.
 * `plan.over` is the server's, which knows the end of one that gave none.
 */
export function planPhase(
  plan: Pick<plans.Plan, "time" | "over">,
  zone: string,
  now: Date = new Date(),
): "upcoming" | "running" | "over" | undefined {
  const { start } = plan.time ?? {};
  if (!start?.case) return undefined;
  if (plan.over) return "over";
  const begun =
    start.case === "startAt"
      ? toDate(start.value)! <= now
      : daysBetween(start.value, todayYmd(zone, now)) >= 0;
  return begun ? "running" : "upcoming";
}

const HOUR_MS = 3_600_000;
/** What a plan at a time lasts when it gives no end, for the server too. */
const UNSAID_LENGTH_MS = 3 * HOUR_MS;

/** Check-in opens an hour before the start and closes six hours after the end; it needs a time. */
export function checkInOpen(
  plan: Pick<plans.Plan, "time" | "status">,
  zone: string,
  now: Date = new Date(),
): boolean {
  const { start, end } = plan.time ?? {};
  if (plan.status !== plans.PlanStatus.ACTIVE || !start?.case) return false;
  const [from, to] =
    start.case === "startAt"
      ? [
          toDate(start.value)!.getTime(),
          end?.case === "endAt"
            ? toDate(end.value)!.getTime()
            : toDate(start.value)!.getTime() + UNSAID_LENGTH_MS,
        ]
      : [
          combine(start.value, "00:00", zone)?.getTime() ?? Number.NaN,
          combine(
            addDays(end?.case === "endDate" ? end.value : start.value, 1),
            "00:00",
            zone,
          )?.getTime() ?? Number.NaN,
        ];
  return now.getTime() >= from - HOUR_MS && now.getTime() <= to + 6 * HOUR_MS;
}

/** The caller edits the plan and checks people in; among friends also invites and removes them. */
export const runsPlan = (plan: plans.Plan): boolean => Boolean(plan.myRights?.run);

/** "Anyone going" works on the checklist and the expenses. */
export function canWork(plan: plans.Plan): boolean {
  return (
    plan.status === plans.PlanStatus.ACTIVE && (runsPlan(plan) || plan.myRsvp === plans.Rsvp.GOING)
  );
}

/**
 * The hosts invite; guests too when the plan lets them, unless they said they are not coming. A
 * community's plan has nobody to invite: its members answer it.
 */
export function canInvite(plan: plans.Plan): boolean {
  return (
    !plan.community &&
    plan.status === plans.PlanStatus.ACTIVE &&
    (runsPlan(plan) || (plan.guestsCanInvite && plan.myRsvp !== plans.Rsvp.DECLINED))
  );
}

export type ParticipantAction = "makeCoHost" | "makeGuest" | "handOver" | "remove";

/**
 * What the viewer can do about someone in the plan: the host gives and takes co-hosts and hands the
 * plan over; the hosts take people out, a co-host only guests.
 */
export function participantActions(
  plan: plans.Plan,
  participant: plans.PlanParticipant,
  viewerId: string | undefined,
): ParticipantAction[] {
  const { HOST, CO_HOST, GUEST } = plans.PlanRole;
  if (
    plan.community ||
    plan.status !== plans.PlanStatus.ACTIVE ||
    participant.user?.id === viewerId ||
    participant.role === HOST
  )
    return [];
  if (plan.myRole === HOST)
    return [participant.role === CO_HOST ? "makeGuest" : "makeCoHost", "handOver", "remove"];
  return plan.myRole === CO_HOST && participant.role === GUEST ? ["remove"] : [];
}

/** The key of the short label for an answer under `rsvp.short` ("行く", "たぶん", ...). */
export function rsvpKey(
  rsvp: plans.Rsvp,
): "going" | "maybe" | "declined" | "interested" | "invited" | "waitlisted" | "none" {
  switch (rsvp) {
    case plans.Rsvp.GOING:
      return "going";
    case plans.Rsvp.MAYBE:
      return "maybe";
    case plans.Rsvp.DECLINED:
      return "declined";
    case plans.Rsvp.WAITLISTED:
      return "waitlisted";
    case plans.Rsvp.INTERESTED:
      return "interested";
    case plans.Rsvp.INVITED:
      return "invited";
    default:
      return "none";
  }
}

/** What is said once someone has answered a plan: a full one puts "going" on its waitlist. */
export function rsvpAnswer(asked: plans.Rsvp, made: plans.Rsvp) {
  if (asked === plans.Rsvp.MAYBE) return "rsvp.toast.maybe";
  if (asked === plans.Rsvp.INTERESTED) return "rsvp.toast.interested";
  if (asked !== plans.Rsvp.GOING) return "rsvp.toast.declined";
  return made === plans.Rsvp.WAITLISTED ? "rsvp.waitlistedToast" : "rsvp.toast.going";
}
