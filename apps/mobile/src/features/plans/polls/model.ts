import { fromDate, type MessageInitShape, plans, toDate } from "@tokuly/api";
import { combine, formatDay, formatTime, todayYmd, ymd } from "@tokuly/core/plans";

/**
 * The candidates of a poll from what was picked, on the account's clock:
 * every chosen day as a whole day, or every chosen day at the time (until
 * `end`, when there is one).
 */
export function buildSlots(
  days: string[],
  time: { start: string; end: string } | null,
  zone: string,
): MessageInitShape<typeof plans.PollSlotInputSchema>[] {
  const sorted = [...new Set(days)].sort();
  if (!time) return sorted.map((day) => ({ start: { case: "date", value: day } }));
  return sorted.flatMap((day) => {
    const start = combine(day, time.start, zone);
    if (!start) return [];
    const end = time.end ? combine(day, time.end, zone) : null;
    return [
      {
        start: { case: "startAt" as const, value: fromDate(start) },
        endAt: end && end > start ? fromDate(end) : undefined,
      },
    ];
  });
}

/** "12月24日(木)" and, for a candidate with a time, "18:00〜21:00". */
export function slotLabel(
  slot: plans.PollSlot,
  language: string,
  zone: string,
  today = todayYmd(zone),
): { day: string; time?: string } {
  if (slot.start.case === "date") return { day: formatDay(slot.start.value, language, today) };
  const start = slot.start.case === "startAt" ? toDate(slot.start.value) : undefined;
  if (!start) return { day: "" };
  const end = toDate(slot.endAt);
  return {
    day: formatDay(ymd(start, zone), language, today),
    time: `${formatTime(start, language, zone)}〜${end ? formatTime(end, language, zone) : ""}`,
  };
}

export function slotText(slot: plans.PollSlot, language: string, zone: string): string {
  const label = slotLabel(slot, language, zone);
  return label.time ? `${label.day} ${label.time}` : label.day;
}

export const ANSWER_MARK: Record<number, string> = {
  [plans.PollAnswer.YES]: "○",
  [plans.PollAnswer.MAYBE]: "△",
  [plans.PollAnswer.NO]: "×",
};

/** A poll takes answers: open, and its deadline (if any) has not passed. */
export function takesAnswers(poll: plans.Poll, now: number): boolean {
  const deadline = toDate(poll.deadline);
  return poll.status === plans.PollStatus.OPEN && (!deadline || deadline.getTime() > now);
}

/** The status chip of a poll: "受付中", "しめきり", "決定！". */
export function statusKey(poll: plans.Poll, now: number): "open" | "closed" | "finalized" {
  if (poll.status === plans.PollStatus.FINALIZED) return "finalized";
  return takesAnswers(poll, now) ? "open" : "closed";
}
