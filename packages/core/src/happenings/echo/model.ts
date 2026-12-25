import { type feed, toMillis } from "@tokuly/api";
import { differenceInCalendarDays, subMonths } from "date-fns";
import { cellToBoundary, latLngToCell } from "h3-js";
import * as v from "valibot";
import { distanceMeters } from "../../format";
import { formatDay, parseDay, shiftDay } from "../../format/days";
import { zonedDate } from "../../format/zoned";
import { dayRange } from "../../history/dates";
import type { Area, Listing } from "../listing";
import { type Happening, type Point, STAYS_MS } from "../model";
import { listedHappenings } from "../sources";
import type { Ago } from "./place";

/**
 * An echo: something posted here before, shown again for a moment to somebody who passes the spot.
 * It is an entry the server's list gives this viewer today and nothing else; what is worked out here,
 * on their device, is which of those are near and old enough. `watch.ts` says when one shows.
 */

/** "Here" is this near: as far as one sees down a street. */
export const ECHO_REACH_METERS = 100;
/** The months after which the days around this one come again; the last is the year. */
const COMES_AGAIN_MONTHS = [1, 3, 6, 12] as const;
/** "Around this day": so many days before and after it. */
const AROUND_DAYS = 2;
const DAY_MS = 24 * 60 * 60_000;
/** The longest span the server lists at once. */
const LONGEST_MS = 31 * DAY_MS;

/** How often: a handful a day, one long after the other, and the same thing not for a week. */
export const ECHOES_A_DAY = 5;
export const ECHO_PAUSE_MS = 3 * 60_000;
const RESTS_MS = 7 * DAY_MS;

/**
 * The cells the ground is asked by, about 400 m across (H3, the size footprints are kept in): the
 * request says which of them somebody is in, and not where in it.
 */
const CELL_RESOLUTION = 9;

export const echoCell = ({ lat, lng }: Point): string => latLngToCell(lat, lng, CELL_RESOLUTION);

/** The ground to ask for from anywhere in this cell: all of it and what is in reach of its edge. */
export function echoArea(cell: string): Area {
  const corners = cellToBoundary(cell);
  const lats = corners.map(([lat]) => lat);
  // Across the antimeridian the corners are on both sides of it: counted on from the first.
  const first = corners[0]?.[1] ?? 0;
  const lngs = corners.map(([, lng]) => first + wrapped(lng - first));
  const up = ECHO_REACH_METERS / 111_320;
  const [south, north] = [Math.min(...lats) - up, Math.max(...lats) + up];
  const across =
    up / Math.max(0.01, Math.cos((Math.max(Math.abs(south), Math.abs(north)) * Math.PI) / 180));
  return {
    south: Math.max(-90, south),
    west: wrapped(Math.min(...lngs) - across),
    north: Math.min(90, north),
    east: wrapped(Math.max(...lngs) + across),
  };
}

const wrapped = (lng: number) => ((((lng + 180) % 360) + 360) % 360) - 180;

/** One piece of the past to ask for; `name` is the same all day. */
export interface EchoSpan {
  name: string;
  from: number;
  to: number;
}

/**
 * What of the past is asked for: the month before what the live map shows, and the days around this
 * one three months, half a year and a year ago. (The month reaches back over the days around this
 * one a month ago.)
 */
export function echoSpans(now: number, zone: string): EchoSpan[] {
  const today = zonedDate(now, zone);
  const left = now - STAYS_MS;
  return [
    { name: "month", from: left - LONGEST_MS, to: left },
    ...COMES_AGAIN_MONTHS.slice(1).flatMap((months) => {
      const then = monthsBefore(today, months);
      const from = dayRange(shiftDay(then, -AROUND_DAYS), zone)?.from;
      const to = dayRange(shiftDay(then, AROUND_DAYS), zone)?.to;
      return from && to ? [{ name: `${months}`, from: from.getTime(), to: to.getTime() }] : [];
    }),
  ];
}

function monthsBefore(day: string, months: number): string {
  const date = parseDay(day);
  return date ? formatDay(subMonths(date, months)) : day;
}

const daysFrom = (day: string, to: string): number => {
  const [a, b] = [parseDay(day), parseDay(to)];
  return a && b ? differenceInCalendarDays(b, a) : 0;
};

/** How long ago that is on the account's calendar, and whether the day comes again about now. */
export function echoAgo(at: number, now: number, zone: string): Ago & { again: boolean } {
  const [day, today] = [zonedDate(at, zone), zonedDate(now, zone)];
  for (const months of COMES_AGAIN_MONTHS) {
    const off = daysFrom(day, monthsBefore(today, months));
    if (Math.abs(off) > AROUND_DAYS) continue;
    const ago = months === 12 ? { unit: "years", count: 1 } : { unit: "months", count: months };
    return { ...(ago as Ago), sameDay: off === 0, again: true };
  }
  const days = daysFrom(day, today);
  return {
    ...(days < 14 ? { unit: "days", count: days } : { unit: "weeks", count: Math.floor(days / 7) }),
    sameDay: false,
    again: false,
  };
}

/** What echoed on this device, and when: the names of the things and nothing about them. */
export type EchoMemory = Readonly<Record<string, number>>;
/** How an app keeps it, as JSON. */
export const EchoMemorySchema = v.record(v.string(), v.number());

/** With this one; what may echo again is forgotten, and so is what a clock set back put ahead. */
export function withEchoed(memory: EchoMemory, id: string, now: number): EchoMemory {
  const kept = Object.entries(memory).filter(([, at]) => at <= now && now - at < RESTS_MS);
  return { ...Object.fromEntries(kept), [id]: now };
}

/** Whether it had its day: no more is shown before the next one. */
export function echoedEnough(memory: EchoMemory, now: number, zone: string): boolean {
  const today = zonedDate(now, zone);
  return Object.values(memory).filter((at) => zonedDate(at, zone) === today).length >= ECHOES_A_DAY;
}

/** When the next one may show: a while after the one before. */
export const nextEchoAt = (memory: EchoMemory): number =>
  Math.max(0, ...Object.values(memory)) + ECHO_PAUSE_MS;

export interface EchoInput {
  /** Of what the server listed: the same thing may be in it twice. */
  listing: Listing;
  viewerId: string;
  /** The viewer's friends; anyone else's things are not theirs to see any more. */
  friendIds: ReadonlySet<string>;
  /** Where the viewer is. */
  at: Point;
  now: number;
  zone: string;
  memory: EchoMemory;
}

/** Something that may echo where the viewer is. */
export interface Echo {
  thing: Happening;
  ago: Ago;
}

/**
 * What may echo where the viewer is, the best first: from this very day, the longest ago, then the
 * nearest. Only posts, which their authors put on the map themselves, once they left the live map;
 * the viewer's own only when their day comes again.
 */
export function echoesAt(input: EchoInput): Echo[] {
  const { viewerId, friendIds, at, now, zone, memory } = input;
  const theirs = input.listing.filter(({ activity }) => {
    const id = activity?.actor?.id;
    const old = now - toMillis(activity?.occurredAt) >= STAYS_MS;
    return old && id !== undefined && (id === viewerId || friendIds.has(id));
  });
  // Whoever is on air or has a new story is on the live map with it.
  const things = listedHappenings(theirs, { viewerId, streams: [], reels: [] });
  return [...new Map(things.map((thing) => [thing.id, thing])).values()]
    .flatMap((thing) => {
      if (!thing.post || !thing.where || thing.at === "pin") return [];
      if (thing.endedAt !== undefined && thing.endedAt <= now) return [];
      const last = memory[thing.id];
      if (last !== undefined && last <= now && now - last < RESTS_MS) return [];
      const away = distanceMeters(at, thing.at);
      if (away > ECHO_REACH_METERS) return [];
      const { again, ...ago } = echoAgo(thing.startedAt, now, zone);
      if (thing.user?.id === viewerId && !again) return [];
      return [{ thing, ago, again, away }];
    })
    .sort(
      (a, b) =>
        Number(b.ago.sameDay) - Number(a.ago.sameDay) ||
        Number(b.again) - Number(a.again) ||
        (a.again ? a.thing.startedAt - b.thing.startedAt : 0) ||
        a.away - b.away ||
        (a.thing.id < b.thing.id ? -1 : 1),
    )
    .map(({ thing, ago }) => ({ thing, ago }));
}

/** The one entry with this place. The listing also takes in what is pushed from anywhere. */
export const entryAt = (listing: Listing, whereId: string): feed.Happening | undefined =>
  listing.find(({ activity }) => activity?.where?.id === whereId);
