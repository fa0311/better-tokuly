import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { create, feed } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { AROUND_METERS, areaAround, happenedAt, happenedQuery } from "./here";

const NOW = Date.UTC(2026, 11, 24, 12);
const HERE = { lat: 35.68, lng: 139.76 };
const north = (meters: number) => ({ lat: HERE.lat + meters / 111_320, lng: HERE.lng });
const STANDING = { viewerId: "me", streams: [], reels: [] };

const thing = (
  id: string,
  point: object | undefined,
  more: { placeId?: string; kind?: string; hoursAgo?: number } = {},
) =>
  create(feed.HappeningSchema, {
    activity: {
      id,
      kind: more.kind ?? "note.posted",
      actor: { id: "aoi" },
      occurredAt: timestampFromMs(NOW - (more.hoursAgo ?? 1) * 3_600_000),
      where: { id: `w-${id}`, point, placeId: more.placeId ?? "" },
    },
  } as object);
const ids = (things: readonly { id: string }[]) =>
  things.map(({ id }) => id.replace("activity:", ""));

describe("what happened at a spot", () => {
  it("is what is near it, the newest first, whatever else the list holds", () => {
    const listing = [
      thing("old", north(20), { hoursAgo: 500 }),
      thing("far", north(AROUND_METERS + 20)),
      thing("new", north(AROUND_METERS - 20)),
      thing("nowhere", undefined),
    ];
    expect(ids(happenedAt(HERE, listing, STANDING, NOW))).toEqual(["new", "old"]);
  });

  it("is a place's own and what names none, as far as the place reaches", () => {
    const place = { ...HERE, placeId: "p", radiusMeters: 400 };
    const listing = [
      thing("its", north(900), { placeId: "p" }),
      thing("next door", north(10), { placeId: "q" }),
      thing("inside", north(390), { hoursAgo: 2 }),
      thing("outside", north(420)),
    ];
    expect(ids(happenedAt(place, listing, STANDING, NOW))).toEqual(["its", "inside"]);
    // A point has no name to go by: what is near is near.
    expect(ids(happenedAt(HERE, listing, STANDING, NOW))).toEqual(["next door"]);
  });

  it("is over when the thing is: a story of yesterday, a stream that ended", () => {
    const listing = [
      thing("story", HERE, { kind: "story.posted", hoursAgo: 25 }),
      thing("stream", HERE, { kind: "live.started" }),
      thing("note", HERE),
    ];
    expect(ids(happenedAt(HERE, listing, STANDING, NOW))).toEqual(["note"]);
  });
});

describe("the ground asked for", () => {
  it("holds everything near the spot, also at the edge of the map", () => {
    const area = areaAround(HERE);
    expect(area.north).toBeGreaterThan(north(AROUND_METERS - 1).lat);
    expect(area.north).toBeLessThan(north(AROUND_METERS + 1).lat);
    const date = areaAround({ lat: 0, lng: 180 });
    expect(date.west).toBeGreaterThan(date.east);
    // Past where the map ends the server takes no box.
    expect(areaAround({ lat: 85.05, lng: 0 }).north).toBe(85.05112878);
  });

  it("is asked for a month back, page by page", async () => {
    vi.useFakeTimers({ now: NOW });
    const listHappenings = vi
      .fn()
      .mockResolvedValueOnce({ happenings: [thing("a", HERE)], page: { nextCursor: "2" } })
      .mockResolvedValueOnce({ happenings: [thing("b", HERE)], page: { nextCursor: "" } });
    const query = happenedQuery(() => ({ listHappenings }) as never, HERE);
    const found = await query.queryFn({ signal: new AbortController().signal });
    expect(found.map(({ activity }) => activity?.id)).toEqual(["a", "b"]);
    const [asked] = listHappenings.mock.calls[0] as [feed.ListHappeningsRequest];
    expect(Number(asked.from?.seconds) * 1000).toBe(NOW - 30 * 86_400_000);
    expect(asked.bounds?.southWest?.lat).toBeLessThan(HERE.lat);
    vi.useRealTimers();
  });
});
