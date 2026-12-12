import ical, { ICalCalendarMethod } from "ical-generator";
import { addDays } from "./dates";
import type { IcsEvent } from "./ics-event";

/**
 * Plans as an `.ics` calendar file, for "add to my calendar" on the web (a download) and in the
 * app (a file handed to the share sheet). Its own entry point (`@tokuly/core/plans/ics`): the
 * web loads it, and ical-generator with it, when a calendar is made, not with the page.
 */

/**
 * The text of an `.ics` calendar (RFC 5545) holding `events`, written by ical-generator:
 * escaping, 75-octet folding and UTC times are its own.
 */
export function icsText(events: IcsEvent[], now: Date = new Date()): string {
  const calendar = ical({ prodId: "//Tokuly//Plans//JA", method: ICalCalendarMethod.PUBLISH });
  for (const event of events) {
    const common = {
      id: `${event.uid}@tokuly`,
      stamp: now,
      summary: event.title,
      description: event.description || null,
      location: event.location || null,
      url: event.url || null,
    };
    if (event.start)
      calendar.createEvent({
        ...common,
        start: event.start,
        end: event.end ?? new Date(event.start.getTime() + 3_600_000),
      });
    // An all-day event ends on the day after its last day.
    else if (event.date)
      calendar.createEvent({
        ...common,
        allDay: true,
        start: event.date,
        end: addDays(event.endDate ?? event.date, 1),
      });
  }
  // Every content line ends in CRLF, the last one too.
  return `${calendar.toString().replace(/\r\n$/, "")}\r\n`;
}
