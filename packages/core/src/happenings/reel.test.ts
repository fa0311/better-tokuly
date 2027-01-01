import { common, create, feed } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { reelEntry, reelPeople } from "./reel";

const aoi = { id: "aoi", displayName: "Aoi" };
const ren = { id: "ren", displayName: "Ren" };
const hina = { id: "hina", displayName: "Hina" };
const entry = (kind: string, more: object = {}) =>
  create(feed.ActivitySchema, {
    id: "thing",
    kind,
    actor: aoi,
    path: "/map",
    summary: "summary",
    where: { id: "w", source: common.WhereSource.OWN_POSITION, point: { lat: 1, lng: 2 } },
    ...more,
  } as object);
const shown = (kind: string, more: object = {}) => reelEntry(entry(kind, more), "ren");
const people = (kind: string, withUsers: object[]) =>
  reelPeople(
    shown(kind, { withUsers, subject: { id: "d" } }),
    ({ displayName }) => displayName,
    (names) => names.join("+"),
  );

describe("an entry of a reel", () => {
  it("is a moment, a 2-second vlog and a watch party as the map gives them, and opens their page", () => {
    for (const [kind, path] of [
      ["moment.posted", "/moments/thing"],
      ["vlog.posted", "/moments/vlogs/thing"],
      ["party.started", "/party/abc"],
    ] as const)
      expect(shown(kind, { path, summary: "ラーメン", imageUrl: "/p.webp" })).toEqual({
        at: { lat: 1, lng: 2 },
        words: "ラーメン",
        picture: "/p.webp",
        people: [],
        found: false,
        opens: path,
      });
  });

  it("is a drop, sealed, opened or found, and opens its sheet", () => {
    for (const kind of ["drop.sealed", "drop.opened", "drop.found"])
      expect(shown(kind, { path: "/map?drop=d", subject: { id: "d" } })).toMatchObject({
        words: "summary",
        found: kind === "drop.found",
        opens: "/map?drop=d",
      });
  });

  it("opens the spot for what has no page: the place, or the point where it has no name", () => {
    expect(shown("geo.visit").opens).toBe("/map?at=1%2C2");
    const where = { id: "w", point: { lat: 1, lng: 2 }, placeId: "cafe" };
    expect(shown("geo.visit", { where }).opens).toBe("/map?place=cafe");
  });

  it("stands a trip's recap where it led, as the map does, and opens that spot", () => {
    const where = {
      id: "w",
      point: { lat: 1, lng: 2 },
      route: {
        points: [
          { lat: 1, lng: 2 },
          { lat: 3, lng: 4 },
        ],
      },
    };
    expect(shown("geo.trip", { where })).toMatchObject({
      at: { lat: 3, lng: 4 },
      opens: "/map?at=3%2C4",
    });
  });

  it("keeps what the map has as a flag, with its words and its page", () => {
    expect(shown("plans.attended", { path: "/plans/p" })).toMatchObject({
      at: { lat: 1, lng: 2 },
      words: "summary",
      opens: "/plans/p",
    });
  });

  it("says a note's own words, not those behind a content warning", () => {
    const said = (content_warning: boolean) =>
      shown("note.posted", { dataJson: JSON.stringify({ text: "long words", content_warning }) });
    expect(said(false).words).toBe("long words");
    expect(said(true).words).toBe("summary");
  });

  it("says who was there too, and of a found drop who found it", () => {
    expect(people("geo.visit", [hina, ren])).toEqual({
      key: "map:stories.with",
      names: "Hina+Ren",
    });
    expect(people("geo.visit", [])).toBeUndefined();
    expect(people("drop.found", [hina, ren])).toEqual({ key: "map:drops.foundWith", one: "Hina" });
    expect(people("drop.sealed", [])).toBeUndefined();
  });
});
