import type { plans, school } from "@tokuly/api";
import { toMillis } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { formatMinute } from "../format/dates";
import { todayYmd } from "../plans/dates";
import { freeBadge, freeUntil, hasFreeEnded, isFreeRunning } from "../plans/free";
import { isWorking, timerAt } from "../school/timer";
import { foundPath, wherePoint } from "./address";

/**
 * What a friend is up to right now beside where they are: studying, in class, ひま, and their birthday
 * today. Each comes from the list of its own feature, which holds only the friends who show it to the
 * viewer; nothing here decides who may know what. A pin wears the emoji (`pinMarks`), a card says the words.
 */
export interface FriendMark {
  id: "studying" | "class" | "free" | "birthday";
  emoji: string;
  /** In the viewer's language. The room they study or sit in is not named: that is for who goes there. */
  text: string;
  /** Where it opens on the map: the rough area a ひま may carry. */
  path?: string;
}

/** The features' lists as they were last read; left out until they are. */
export interface MarkReads {
  studying?: readonly school.StudyingFriend[];
  timetables?: readonly school.FriendTimetable[];
  free?: readonly plans.FreeStatus[];
  birthdays?: readonly plans.Birthday[];
  /** The account's time zone: whose "today" it is, and the clock a ひま ends by. */
  zone: string;
}

/** The marks of each friend who has any, by user ID, in their one order. `now` is by the server's clock. */
export function friendMarks(
  i18n: I18n,
  { studying = [], timetables = [], free = [], birthdays = [], zone }: MarkReads,
  now: number,
): Readonly<Record<string, FriendMark[]>> {
  const marks: Record<string, FriendMark[]> = {};
  const add = (user: { id: string } | undefined, mark: FriendMark) => {
    if (!user) return;
    marks[user.id] ??= [];
    marks[user.id]?.push(mark);
  };
  const says = (...parts: string[]) => parts.filter(Boolean).join(" · ");

  for (const { user, subject, timer } of studying) {
    const working = isWorking(timerAt(timer, now));
    add(user, {
      id: "studying",
      emoji: working ? "📖" : "☕",
      text: says(
        i18n.t(working ? "school:study.studying" : "school:study.resting"),
        subject?.name ?? "",
      ),
    });
  }
  for (const { user, now: read } of timetables) {
    const item = classAt(read, now);
    if (!item) continue;
    add(user, {
      id: "class",
      emoji: "🏫",
      text: i18n.t("school:now.tileCurrent", {
        subject: item.subject?.name ?? "",
        end: formatMinute(i18n.language, item.endMinute),
      }),
    });
  }
  for (const status of free) {
    if (!isFreeRunning(status, now) || hasFreeEnded(status, now)) continue;
    const { areaName } = status;
    const path = freeAreaPath(status);
    add(status.user, {
      id: "free",
      emoji: "🙌",
      text: says(
        freeBadge(i18n, status, zone, now),
        freeUntil(i18n, status, zone, now),
        areaName && `📍${areaName}`,
      ),
      ...(path && { path }),
    });
  }
  const today = todayYmd(zone, new Date(now));
  for (const { user, nextDate } of birthdays)
    if (nextDate === today)
      add(user, { id: "birthday", emoji: "🎂", text: i18n.t("map:marks.birthday") });
  return marks;
}

/** The map at the rough area of a ひま, under the name its owner gave it; `undefined` when it carries none. */
export function freeAreaPath({
  area,
  areaName,
}: Pick<plans.FreeStatus, "area" | "areaName">): string | undefined {
  if (!area) return undefined;
  return areaName
    ? foundPath({ location: area, name: areaName })
    : `/map?at=${encodeURIComponent(wherePoint(area))}`;
}

/**
 * What of them a pin has room for: three. Who studies in a class is said to study; the card says both.
 */
export const pinMarks = (marks: readonly FriendMark[]): FriendMark[] =>
  marks.filter(({ id }) => id !== "class" || !marks.some((other) => other.id === "studying"));

/** The class that is on at `now`: the one that was, until it ends, then the next one once it begins. */
function classAt(read: school.ClassNow | undefined, now: number) {
  return [read?.current, read?.next].find(
    (item) => item && toMillis(item.startsAt) <= now && now < toMillis(item.endsAt),
  );
}

/**
 * When the friends' classes are to be read again (`rereadAt`): what was read knows the class that is on and the
 * one after it, so the moment that one begins. 0 when nobody has one.
 */
export function nextClassStart(
  timetables: readonly school.FriendTimetable[] | undefined,
  now: number,
): number {
  const starts = (timetables ?? [])
    .map(({ now: read }) => toMillis(read?.next?.startsAt))
    .filter((start) => start > now);
  return starts.length > 0 ? Math.min(...starts) : 0;
}
