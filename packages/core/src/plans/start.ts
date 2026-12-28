import { create, fromDate, type geo, plans } from "@tokuly/api";
import { pointOf } from "../map/address";
import { mayNamePlace } from "../places";
import { addDays, combine, todayYmd } from "./dates";
import type { StartPeople } from "./people";
import type { PlanCircle, PlanDraft } from "./plan";

/**
 * What `/plans/new` starts from, read out of its address: whoever and wherever the plan was started
 * from is filled in when the form opens. The actions of `@tokuly/core/actions` write these
 * addresses, and both apps read them here.
 */
export interface PlanStart {
  /** `invite`: the people asked along, comma-separated. */
  inviteeIds: string[];
  /** `group`: a group chat by its ID, and `community` by its handle: their members who are friends. */
  group?: string;
  community?: string;
  /** `circle=community`: a plan of that community, for all its members to answer. */
  ofCommunity: boolean;
  /** `place`: a place by its ID. */
  placeId?: string;
  /** `at=<lat>,<lng>`, and `name` when it has one: a spot on the map. */
  spot?: { lat: number; lng: number; name?: string };
  /** `day` (`YYYY-MM-DD`): a day of the calendar. */
  day?: string;
}

/** The address's query; the parts nobody can read are left out. */
export function planStart(query: Readonly<Record<string, unknown>>): PlanStart {
  const word = (key: string) => {
    const value = query[key];
    // The web's router reads a value of digits as a number.
    return typeof value === "string" || typeof value === "number"
      ? String(value).trim() || undefined
      : undefined;
  };
  const day = word("day");
  const point = pointOf(word("at") ?? "");
  return {
    inviteeIds: [...new Set((word("invite") ?? "").split(",").filter(Boolean))],
    group: word("group"),
    community: word("community"),
    ofCommunity: word("circle") === "community",
    placeId: word("place"),
    spot: point ? { ...point, name: word("name") } : undefined,
    day: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined,
  };
}

/**
 * The new plan's draft: what was handed over (`draft`, the parts an address cannot carry), and over
 * it what the address says. `people` is the answer for `group` and `community` (`startPeople`), `place`
 * the one for `placeId`; `unnamed` names a spot without a name.
 */
export function draftFromStart(
  start: PlanStart,
  {
    draft,
    people,
    place,
    circle,
    viewerId,
    unnamed,
    zone,
    now = new Date(),
  }: {
    draft: PlanDraft | null;
    people?: StartPeople;
    place: geo.Place | undefined;
    /** The community behind `community`, once it is read. */
    circle?: PlanCircle;
    viewerId: string | undefined;
    unnamed: string;
    zone: string;
    now?: Date;
  },
): PlanDraft {
  const { spot, day } = start;
  const inviteeIds = people?.friends.map((friend) => friend.id) ?? start.inviteeIds;
  const named = place && mayNamePlace(place, viewerId) ? place : undefined;
  return {
    ...draft,
    circle: start.ofCommunity ? circle : undefined,
    inviteeIds: inviteeIds.length > 0 ? inviteeIds : draft?.inviteeIds,
    place: named
      ? create(plans.PlanPlaceSchema, {
          name: named.name,
          address: named.address,
          location: named.center,
          placeId: named.id,
        })
      : spot
        ? create(plans.PlanPlaceSchema, {
            name: spot.name ?? unnamed,
            location: { lat: spot.lat, lng: spot.lng },
          })
        : draft?.place,
    time: day
      ? create(plans.PlanTimeSchema, {
          start: { case: "startDate", value: day },
          timeZone: zone,
        })
      : (draft?.time ?? (start.ofCommunity ? tomorrowEvening(now, zone) : undefined)),
  };
}

/** What a community meets at while nobody said when: tomorrow at 18:00 on the account's clock. */
function tomorrowEvening(now: Date, zone: string): plans.PlanTime | undefined {
  const start = combine(addDays(todayYmd(zone, now), 1), "18:00", zone);
  return start
    ? create(plans.PlanTimeSchema, {
        start: { case: "startAt", value: fromDate(start) },
        timeZone: zone,
      })
    : undefined;
}
