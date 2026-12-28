import { type community, fromDate, toMillis } from "@tokuly/api";
import { minuteClock } from "../format/clock";
import { zonedMoment, zonedTime } from "../format/zoned";

interface Spot {
  lat: number;
  lng: number;
}

/**
 * A community event as its form edits it, new or already made, the same on every app: its
 * dates and times are typed on the account's clock (`YYYY-MM-DD`, `HH:MM`).
 */
export interface EventDraft {
  title: string;
  description: string;
  date: string;
  time: string;
  /** Both empty: no end given. */
  endDate: string;
  endTime: string;
  online: boolean;
  onlineUrl: string;
  placeName: string;
  address: string;
  /** Kept from a place chosen by itself, while its name and its pin stay. */
  picked?: { name: string; placeId: string; location?: Spot };
  /** Where its pin is, while it has one (`pinning`). */
  pin?: Spot;
  pinning: boolean;
  /** Empty: as many as come. */
  capacity: string;
}

/** A new event: tomorrow at 18:00 on the account's clock. */
export function newEventDraft(nowMs: number, zone: string): EventDraft {
  const tomorrow = zonedTime(nowMs + 24 * 3_600_000, zone);
  return {
    title: "",
    description: "",
    date: tomorrow.date,
    time: minuteClock(18 * 60),
    endDate: "",
    endTime: "",
    online: false,
    onlineUrl: "",
    placeName: "",
    address: "",
    pinning: false,
    capacity: "",
  };
}

/** An event that is made, for changing it. */
export function eventDraftOf(event: community.CalendarEvent, zone: string): EventDraft {
  const at = (moment: community.CalendarEvent["startsAt"]) => {
    if (!moment) return { date: "", time: "" };
    const { date, minute } = zonedTime(toMillis(moment), zone);
    return { date, time: minuteClock(minute) };
  };
  const start = at(event.startsAt);
  const end = at(event.endsAt);
  const { place } = event;
  const pin = place?.location && { lat: place.location.lat, lng: place.location.lng };
  return {
    title: event.title,
    description: event.description,
    date: start.date,
    time: start.time,
    endDate: end.date,
    endTime: end.time,
    online: event.online,
    onlineUrl: event.onlineUrl,
    placeName: place?.name ?? "",
    address: place?.address ?? "",
    picked: place && { name: place.name, placeId: place.placeId, location: pin },
    pin,
    pinning: Boolean(pin),
    capacity: event.capacity ? String(event.capacity) : "",
  };
}

const same = (a: Spot | undefined, b: Spot | undefined) => a?.lat === b?.lat && a?.lng === b?.lng;

const minuteOf = (time: string): number | undefined => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return undefined;
  const minute = Number(match[1]) * 60 + Number(match[2]);
  return Number(match[2]) < 60 && minute < 24 * 60 ? minute : undefined;
};

/** A date and time typed on the account's clock as a moment; 0 when either cannot be read. */
export function eventMoment(date: string, time: string, zone: string): number {
  const minute = minuteOf(time);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || minute === undefined) return 0;
  return zonedMoment(date, minute, zone);
}

/** What `CreateEvent` takes of a draft (and `UpdateEvent`, with the event's ID). */
export function eventFields(draft: EventDraft, zone: string) {
  const name = draft.placeName.trim();
  const location = draft.pinning ? draft.pin : undefined;
  // The place is where its pin is: moved, or taken off, it is a spot of its own.
  const picked =
    draft.picked?.name === name && same(location, draft.picked.location) ? draft.picked : undefined;
  const end = eventMoment(draft.endDate, draft.endTime, zone);
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    startsAt: fromDate(new Date(eventMoment(draft.date, draft.time, zone))),
    endsAt: end ? fromDate(new Date(end)) : undefined,
    place: draft.online
      ? undefined
      : {
          name,
          address: draft.address.trim(),
          placeId: picked?.placeId ?? "",
          location,
        },
    onlineUrl: draft.online ? draft.onlineUrl.trim() : "",
    capacity: Math.max(0, Math.floor(Number(draft.capacity) || 0)),
  };
}
