import { create, type geo, plans } from "@tokuly/api";
import { mayNamePlace } from "../places";
import type { StartPeople } from "./people";
import type { PlanDraft } from "./plan";

/**
 * What `/plans/new` starts from, read out of its address: whoever and wherever the plan was started
 * from is filled in when the form opens. The actions of `@tokuly/core/actions` write these
 * addresses, and both apps read them here.
 */
export interface PlanStart {
  /** `invite`: the people asked along, comma-separated. */
  inviteeIds: string[];
  /** `handle`: of the one person asked, which finds them among more friends than one page holds. */
  handle?: string;
  /** `group`: a group chat by its ID, and `community` by its handle: their members who are friends. */
  group?: string;
  community?: string;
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
  const point = pointOf(word("at"));
  return {
    inviteeIds: [...new Set((word("invite") ?? "").split(",").filter(Boolean))],
    handle: word("handle"),
    group: word("group"),
    community: word("community"),
    placeId: word("place"),
    spot: point && { ...point, name: word("name") },
    day: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : undefined,
  };
}

function pointOf(text: string | undefined): { lat: number; lng: number } | undefined {
  const [lat, lng, ...rest] = (text ?? "").split(",").map((part) => Number.parseFloat(part));
  if (lat === undefined || lng === undefined || rest.length > 0) return undefined;
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : undefined;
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
    viewerId,
    unnamed,
    zone,
  }: {
    draft: PlanDraft | null;
    people?: StartPeople;
    place: geo.Place | undefined;
    viewerId: string | undefined;
    unnamed: string;
    zone: string;
  },
): PlanDraft {
  const { spot, day } = start;
  const inviteeIds = people?.friends.map((friend) => friend.id) ?? start.inviteeIds;
  const named = place && mayNamePlace(place, viewerId) ? place : undefined;
  return {
    ...draft,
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
      : draft?.time,
  };
}
