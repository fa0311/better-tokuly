import { common, create, geo, plans, social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { distanceMeters } from "../format";
import { draftFromStart, formFromDraft, planStart, toCreateRequest } from "../plans";
import {
  fairMiddle,
  inPlace,
  MEET_MOST,
  meetNote,
  meetPlanPath,
  middleOf,
  pickable,
  proposals,
  stillThere,
  toggled,
} from ".";
import { furthest } from "./middle";

const SHIBUYA = { lat: 35.6595, lng: 139.7005 };
const SHINJUKU = { lat: 35.6896, lng: 139.7006 };
const TOKYO = { lat: 35.6812, lng: 139.7671 };
const FUKUOKA = { lat: 33.5902, lng: 130.4207 };
const SAPPORO = { lat: 43.0686, lng: 141.3508 };

type At = { lat: number; lng: number };
const middle = (...points: At[]) => fairMiddle(points) as At;

describe("the fair middle", () => {
  it("is as far from both of two, on the ground", () => {
    for (const [a, b] of [
      [SHIBUYA, TOKYO],
      [FUKUOKA, SAPPORO],
    ] as const) {
      const at = middle(a, b);
      expect(Math.abs(distanceMeters(at, a) - distanceMeters(at, b))).toBeLessThan(5);
      expect(distanceMeters(at, a) * 2).toBeCloseTo(distanceMeters(a, b), -1);
    }
  });

  it("leaves nobody to come all the way because the others live side by side", () => {
    const neighbour = { lat: SHIBUYA.lat + 0.001, lng: SHIBUYA.lng };
    const at = middle(SHIBUYA, neighbour, TOKYO);
    expect(distanceMeters(at, TOKYO)).toBeLessThan(distanceMeters(SHIBUYA, TOKYO) * 0.55);
  });

  it("cannot be moved without somebody having further to come", () => {
    for (const points of [
      [SHIBUYA, SHINJUKU, TOKYO],
      [FUKUOKA, SAPPORO, TOKYO],
      [FUKUOKA, SAPPORO, { lat: 25.03, lng: 121.56 }, { lat: 37.56, lng: 126.99 }],
    ]) {
      const at = middle(...points);
      const most = furthest(at, points);
      for (const [lat, lng] of [
        [0.01, 0],
        [-0.01, 0],
        [0, 0.01],
        [0, -0.01],
      ] as const)
        expect(furthest({ lat: at.lat + lat, lng: at.lng + lng }, points)).toBeGreaterThan(most);
    }
  });

  it("is where everybody is when they are in one place, and nowhere without anybody", () => {
    expect(middle(SHIBUYA, { ...SHIBUYA }, { ...SHIBUYA })).toEqual(SHIBUYA);
    expect(fairMiddle([])).toBeNull();
  });

  it("is on the near side of the date line", () => {
    const at = middle({ lat: 0, lng: 179 }, { lat: 0, lng: -179 });
    expect(Math.abs(at.lng)).toBeCloseTo(180, 3);
  });
});

const pin = (userId: string, position?: At, more: Partial<geo.FriendLocation> = {}) =>
  create(geo.FriendLocationSchema, {
    userId,
    position,
    precision: geo.GhostMode.PRECISE,
    ...more,
  } as never);
const byId = (...pins: geo.FriendLocation[]) =>
  Object.fromEntries(pins.map((location) => [location.userId, location]));
const friend = (id: string) => create(social.FriendSchema, { user: { id, displayName: id } });

describe("who is picked", () => {
  it("is anybody with a pin, a coarse or an old one too, and nobody without", () => {
    const pins = byId(
      pin("far", TOKYO),
      pin("coarse", SHINJUKU, { precision: geo.GhostMode.BLURRED }),
      pin("near", SHIBUYA),
      pin("nowhere"),
      pin("stranger", SHIBUYA),
    );
    const friends = Object.fromEntries(
      ["far", "coarse", "near", "nowhere", "pinless"].map((id) => [id, friend(id)]),
    );
    expect(pickable(pins, friends, SHIBUYA)).toEqual(["near", "far", "coarse"]);
  });

  it("keeps the order somebody looks at", () => {
    expect(inPlace(["a", "b", "c"], ["c", "d", "a"])).toEqual(["a", "c", "d"]);
  });

  it("is switched on and off, a stack at once, up to the most there may be", () => {
    expect(toggled(["a"], ["b"])).toEqual(["a", "b"]);
    expect(toggled(["a", "b"], ["a"])).toEqual(["b"]);
    expect(toggled(["a"], ["a", "b", "c"])).toEqual(["a", "b", "c"]);
    expect(toggled(["a", "b", "c"], ["b", "c"])).toEqual(["a"]);
    const many = Array.from({ length: 12 }, (_, index) => `u${index}`);
    expect(toggled([], many)).toHaveLength(MEET_MOST);
    expect(toggled(many.slice(0, MEET_MOST), ["another"])).toEqual(many.slice(0, MEET_MOST));
  });

  it("counts only those who still have a pin", () => {
    expect(stillThere(["a", "gone", "hidden"], byId(pin("a", SHIBUYA), pin("hidden")))).toEqual([
      "a",
    ]);
  });

  it("is said in one line", () => {
    const shown = ["a", "b", "c"];
    expect(meetNote([], [])).toBe("nobody");
    expect(meetNote(["a"], ["a"])).toBe("nobody");
    expect(meetNote([], [], false)).toBeNull();
    expect(meetNote(shown, [])).toBe("pick");
    expect(meetNote(shown, ["a"])).toBe("one");
    expect(meetNote(shown, ["a", "b"])).toBe("ready");
    expect(meetNote(shown, Array(MEET_MOST).fill("a"))).toBe("full");
  });

  it("has a middle from two friends on, with oneself where that is known", () => {
    const pins = byId(pin("a", SHIBUYA), pin("b", TOKYO));
    expect(middleOf(pins, ["a"], SHINJUKU)).toBeNull();
    expect(middleOf(pins, ["a", "b"], null)?.points).toEqual([SHIBUYA, TOKYO]);
    expect(middleOf(pins, ["a", "b"], SHINJUKU)?.points).toEqual([SHIBUYA, TOKYO, SHINJUKU]);
  });
});

const place = (id: string, center: At, more: Partial<geo.Place> = {}) =>
  create(geo.PlaceSchema, {
    id,
    name: `place ${id}`,
    address: "1-2-3",
    center,
    ownerId: "somebody",
    visibility: common.Visibility.PUBLIC,
    ...more,
  } as never);
const found = (...places: geo.Place[]) =>
  places.map((entry) =>
    create(geo.PlaceSearchResultSchema, { place: entry, name: entry.name, position: entry.center }),
  );
/** `meters` north of the middle of the two. */
const between = middleOf(byId(pin("a", SHIBUYA), pin("b", TOKYO)), ["a", "b"], null)!;
const north = (meters: number, east = 0): At => ({
  lat: between.at.lat + meters / 111_195,
  lng: between.at.lng + east / 90_300,
});

describe("the places proposed", () => {
  const ids = (...places: geo.Place[]) =>
    proposals(found(...places), between, "me").map(({ placeId }) => placeId);

  it("are the nearest to the middle first, whatever the server put first", () => {
    expect(ids(place("c", north(900)), place("a", north(20)), place("b", north(350)))).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("are, as near as another, the one that whoever is furthest is nearer to", () => {
    // Both fifty to sixty metres off: one towards a friend, away from the other; one to the side.
    expect(ids(place("towards", north(0, 50)), place("side", north(60)))).toEqual([
      "side",
      "towards",
    ]);
  });

  it("are never what is private, nor somebody else's place for friends", () => {
    const { PRIVATE, FRIENDS } = common.Visibility;
    expect(
      ids(
        place("home", north(1), { ownerId: "me", visibility: PRIVATE }),
        place("theirs", north(2), { visibility: FRIENDS }),
        place("mine", north(3), { ownerId: "me", visibility: FRIENDS }),
        place("public", north(200)),
      ),
    ).toEqual(["mine", "public"]);
  });
});

describe("the plan it becomes", () => {
  /** What is sent, from the address through the form to the request, with the title typed. */
  const sent = (path: string, chosen?: geo.Place) => {
    const start = planStart(
      Object.fromEntries(new URL(path, "https://a.example").searchParams.entries()),
    );
    const zone = "Asia/Tokyo";
    const draft = draftFromStart(start, {
      draft: null,
      place: chosen,
      viewerId: "me",
      unnamed: "この場所",
      zone,
    });
    const users = ["a", "b", "c"].map((id) => create(common.UserSummarySchema, { id }));
    return create(
      plans.CreatePlanRequestSchema,
      toCreateRequest({ ...formFromDraft(draft, users, zone), title: "ごはん" }, zone),
    );
  };

  it("carries the place and who is asked, and not a word of the middle", () => {
    const cafe = place("cafe", north(300));
    const [proposal] = proposals(found(cafe), between, "me");
    const path = meetPlanPath(["a", "b"], proposal);
    expect(path).toBe("/plans/new?invite=a%2Cb&place=cafe");

    const request = sent(path, cafe);
    expect(request.inviteeIds).toEqual(["a", "b"]);
    expect(request.place).toMatchObject({
      name: "place cafe",
      address: "1-2-3",
      placeId: "cafe",
      location: north(300),
    });
    // Everything else is as in a plan nobody started from anywhere.
    const plain = sent("/plans/new");
    expect({ ...request, inviteeIds: [], place: undefined }).toEqual(plain);
  });

  it("has no place at all when none was picked: the middle is not one", () => {
    const request = sent(meetPlanPath(["a", "b"]));
    expect(request.inviteeIds).toEqual(["a", "b"]);
    expect(request.place).toBeUndefined();
  });
});
