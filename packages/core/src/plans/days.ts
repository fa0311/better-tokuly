import { type common, type identity, plans, school } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { localized } from "../quest/text";
import { examCountdown } from "../school/model";
import { anniversaryEmoji, anniversaryTitle, milestoneEmoji } from "./anniversary";
import { countdownParts, tintOf } from "./countdown";
import { daysBetween, formatDay } from "./dates";

/**
 * あと◯日: everything a person counts the days to, in one list and on one card of a profile
 * (docs/develop/ui.md). A countdown, an exam and an anniversary are made and changed where they
 * always were; here each is a line that opens the thing itself.
 */

export type DayKind = "countdown" | "exam" | "anniversary";

/** What stands beside the emoji of a countdown: it comes every year, it is on the profile, others see it. */
export type DayMark = "yearly" | "pinned" | "shared";

export interface DayLine {
  /** Unique in the list: its kind and its ID. */
  key: string;
  kind: DayKind;
  id: string;
  emoji: string;
  /** Its colour, the same on a profile as in the list (theme classes both apps share). */
  tint: string;
  title: string;
  /** The day, and what else there is to say of it. */
  detail: string;
  /** The big number, or what is said in its place (an exam that is on, an invitation that waits). */
  count: { lead: string; number: string; unit: string } | undefined;
  state?: string;
  /** Where the thing itself opens; none when it is its owner's alone. */
  path?: string;
  /** The day is over. */
  passed: boolean;
  /** Whom it is with, or whose it is when it is another person's. */
  person?: common.UserSummary;
  marks: DayMark[];
}

/** What a line needs of the reader: their language, their day, and what they call people. */
export interface DayReader {
  i18n: I18n;
  today: string;
  myId: string | undefined;
  nameOf(user: common.UserSummary | undefined): string;
}

/** A line and where it stands: by group, then by days. */
type Placed = DayLine & { group: number; days: number };

const WAITING = 0;
const AHEAD = 1;
const COUNTING = 2;
const PASSED = 3;

const inOrder = (lines: Placed[]): DayLine[] =>
  lines
    .sort((a, b) => a.group - b.group || a.days - b.days || (a.key < b.key ? -1 : 1))
    .map(({ group: _group, days: _days, ...line }) => line);

const joined = (...parts: (string | undefined)[]): string => parts.filter(Boolean).join(" · ");

const plansText = (i18n: I18n, key: string, options?: Record<string, unknown>): string =>
  i18n.t(key, { ns: "plans", ...options });

function countdownLine(countdown: plans.Countdown, reader: DayReader): Placed {
  const { i18n, today, myId } = reader;
  const mine = countdown.owner?.id === myId;
  const marks: DayMark[] = [];
  if (countdown.repeatsYearly) marks.push("yearly");
  if (mine && countdown.sharing === plans.CountdownSharing.PROFILE) marks.push("pinned");
  if (mine && countdown.sharing === plans.CountdownSharing.CHOSEN) marks.push("shared");
  const passed = countdown.daysLeft < 0;
  return {
    key: `countdown:${countdown.id}`,
    kind: "countdown",
    id: countdown.id,
    emoji: countdown.emoji || "⏳",
    tint: tintOf(countdown.id),
    title: countdown.title,
    detail: formatDay(countdown.nextDate || countdown.date, i18n.language, today),
    count: countdownParts(i18n, countdown.daysLeft),
    path: `/plans/countdowns/${countdown.id}`,
    passed,
    person: mine ? undefined : countdown.owner,
    marks,
    group: passed ? PASSED : AHEAD,
    days: Math.abs(countdown.daysLeft),
  };
}

type ExamDays = Pick<
  school.Exam,
  "id" | "name" | "startDate" | "endDate" | "status" | "daysUntilStart" | "daysLeft"
>;

function examLine(exam: ExamDays, reader: Pick<DayReader, "i18n" | "today">): Placed {
  const { i18n, today } = reader;
  const day = (date: string) => formatDay(date, i18n.language, today);
  const ahead = exam.status === school.ExamStatus.UPCOMING && exam.daysUntilStart > 0;
  return {
    key: `exam:${exam.id}`,
    kind: "exam",
    id: exam.id,
    emoji: "📝",
    // Nobody but its owner is told its ID.
    tint: tintOf(exam.name),
    title: exam.name,
    detail:
      !exam.endDate || exam.endDate === exam.startDate
        ? day(exam.startDate)
        : `${day(exam.startDate)} – ${day(exam.endDate)}`,
    count: ahead ? countdownParts(i18n, exam.daysUntilStart) : undefined,
    state: ahead ? undefined : examCountdown(i18n, exam),
    path: exam.id ? `/school/exams/${exam.id}` : undefined,
    passed: false,
    marks: [],
    group: AHEAD,
    days: ahead ? exam.daysUntilStart : 0,
  };
}

function anniversaryLine(anniversary: plans.Anniversary, reader: DayReader): Placed {
  const { i18n, nameOf } = reader;
  const pending = anniversary.status === plans.AnniversaryStatus.PENDING;
  const next = pending ? undefined : anniversary.upcoming[0];
  const days = String(anniversary.days);
  const unit = plansText(i18n, anniversary.countStartDay ? "anniv.dayNth" : "anniv.daysUnit", {
    count: anniversary.days,
  });
  return {
    key: `anniversary:${anniversary.id}`,
    kind: "anniversary",
    id: anniversary.id,
    emoji: next?.daysLeft === 0 ? milestoneEmoji(next) : anniversaryEmoji(anniversary),
    tint: tintOf(anniversary.id),
    title: plansText(i18n, "anniv.with", { name: nameOf(anniversary.partner) }),
    detail: joined(
      anniversaryTitle(i18n, anniversary),
      next && plansText(i18n, "days.sofar", { days, unit }),
      next && localized(next.label, i18n.language),
    ),
    count: pending
      ? undefined
      : next
        ? countdownParts(i18n, next.daysLeft)
        : { lead: "", number: days, unit },
    state: pending
      ? plansText(i18n, anniversary.invitedByMe ? "anniv.waiting" : "anniv.invitedYou")
      : undefined,
    path: `/plans/anniversaries/${anniversary.id}`,
    passed: false,
    person: anniversary.partner,
    marks: [],
    group: pending ? WAITING : next ? AHEAD : COUNTING,
    days: next?.daysLeft ?? 0,
  };
}

/**
 * The list: invitations that wait for an answer, then what lies ahead with the nearest first (an
 * exam that is on counts as today), then the days that are over, the latest first. An exam that is
 * over is left out, as from everything that is due.
 */
export function dayLines(
  given: {
    countdowns?: readonly plans.Countdown[];
    exams?: readonly school.Exam[];
    anniversaries?: readonly plans.Anniversary[];
  },
  reader: DayReader,
): DayLine[] {
  return inOrder([
    ...(given.countdowns ?? []).map((countdown) => countdownLine(countdown, reader)),
    ...(given.exams ?? [])
      .filter((exam) => exam.status !== school.ExamStatus.FINISHED)
      .map((exam) => examLine(exam, reader)),
    ...(given.anniversaries ?? []).map((anniversary) => anniversaryLine(anniversary, reader)),
  ]);
}

/** The kinds of a profile's cards that are lines of its one あと◯日 card. */
export const DAY_CARDS: readonly string[] = ["plans.countdown", "plans.anniversary", "school.exam"];

/**
 * The lines of the あと◯日 card of a profile: what its owner chose to show there. The server
 * decides which of them the reader may see. The days are counted here, so the number is right for
 * whoever is looking, today.
 */
export function profileDayLines(
  cards: readonly identity.ProfileCard[],
  isSelf: boolean,
  reader: Omit<DayReader, "nameOf">,
): DayLine[] {
  const { i18n, today, myId } = reader;
  const language = i18n.language;
  return inOrder(
    cards.flatMap((card): Placed[] => {
      const { data } = card;
      if (card.kind === "plans.countdown") {
        const left = data.date ? daysBetween(today, data.date) : Number(data.days_left ?? 0);
        const id = data.countdown_id ?? "";
        return [
          {
            key: `countdown:${id}`,
            kind: "countdown",
            id,
            emoji: card.emoji || "⏳",
            tint: tintOf(id),
            title: localized(card.title, language),
            detail: data.date ? formatDay(data.date, language, today) : "",
            count: countdownParts(i18n, left),
            path: card.path,
            passed: left < 0,
            marks: [],
            group: left < 0 ? PASSED : AHEAD,
            days: Math.abs(left),
          },
        ];
      }
      if (card.kind === "school.exam") {
        const start = data.start_date ?? "";
        const until = start ? daysBetween(today, start) : Number(data.days_until_start ?? 0);
        const end = data.end_date || start;
        const line = examLine(
          {
            id: "",
            name: data.name || localized(card.text, language),
            startDate: start,
            endDate: end,
            status: until > 0 ? school.ExamStatus.UPCOMING : school.ExamStatus.ONGOING,
            daysUntilStart: Math.max(until, 0),
            daysLeft: end ? Math.max(daysBetween(today, end) + 1, 1) : Number(data.days_left ?? 1),
          },
          reader,
        );
        // The exam itself is its owner's alone: the server gives nobody else a path.
        return [{ ...line, path: card.path || undefined }];
      }
      if (card.kind === "plans.anniversary") {
        const id = data.anniversary_id ?? "";
        const days = data.days ?? "";
        // The counter opens for the two it counts for; for others the card leads to the partner.
        const theirs = isSelf || (myId !== undefined && data.partner_id === myId);
        return [
          {
            key: `anniversary:${id}`,
            kind: "anniversary",
            id,
            emoji: card.emoji || "💞",
            tint: tintOf(id),
            title: localized(card.title, language) || plansText(i18n, "anniv.couple"),
            detail: localized(card.text, language),
            count: days
              ? {
                  lead: "",
                  number: days,
                  unit: plansText(i18n, "anniv.daysUnit", { count: Number(days) }),
                }
              : undefined,
            path: theirs && id ? `/plans/anniversaries/${id}` : card.path,
            passed: false,
            marks: [],
            group: COUNTING,
            days: 0,
          },
        ];
      }
      return [];
    }),
  );
}
