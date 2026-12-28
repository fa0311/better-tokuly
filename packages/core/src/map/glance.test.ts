import { create, fromDate, geo, type MessageInitShape, social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendsAtAGlance } from "./glance";
import { placeText, placeWords } from "./place-text";

const NOW = Date.UTC(2026, 11, 24, 9, 0, 0);
const HERE = { lat: 35.66, lng: 139.7 };
const friend = (id: string, favorite = false) =>
  create(social.FriendSchema, { user: { id, handle: id }, favorite });
/** A pin `north` hundredths of a degree (about 1.1 km each) from here. */
const pin = (
  userId: string,
  north: number,
  init: MessageInitShape<typeof geo.FriendLocationSchema> = {},
  minutesAgo = 1,
) =>
  create(geo.FriendLocationSchema, {
    userId,
    position: { lat: HERE.lat + north / 100, lng: HERE.lng },
    precision: geo.GhostMode.PRECISE,
    recordedAt: fromDate(new Date(NOW - minutesAgo * 60_000)),
    ...(init as object),
  });
const ids = (
  friends: social.Friend[],
  pins: geo.FriendLocation[],
  more: Partial<Parameters<typeof friendsAtAGlance>[0]> = {},
) =>
  friendsAtAGlance(
    {
      friends,
      locations: Object.fromEntries(pins.map((each) => [each.userId, each])),
      own: HERE,
      ghost: undefined,
      ...more,
    },
    4,
    NOW,
  ).map((each) => each.location.userId);

describe("friendsAtAGlance", () => {
  const five = ["a", "b", "c", "d", "e"].map((id) => friend(id));

  it("takes the favourites first, then the closest, and four of them", () => {
    const friends = [friend("far", true), ...five];
    const pins = [pin("far", 90), ...["e", "c", "a", "d", "b"].map((id, i) => pin(id, i + 1))];
    expect(ids(friends, pins)).toEqual(["far", "e", "c", "a"]);
  });

  it("shows nobody the map draws no pin of, and nobody who is no friend", () => {
    const hidden = pin("b", 1, { position: undefined });
    expect(ids(five, [pin("a", 2), hidden, pin("stranger", 1)])).toEqual(["a"]);
  });

  it("orders by a distance only where the two see each other", () => {
    const blurred = pin("a", 1, { precision: geo.GhostMode.BLURRED });
    const frozen = pin("b", 1, {}, 600);
    expect(ids(five, [blurred, frozen, pin("c", 50)])).toEqual(["c", "a", "b"]);
    const ghost = create(geo.GetGhostSettingsResponseSchema, {
      overrides: { c: { mode: geo.GhostMode.FROZEN } },
    });
    expect(ids(five, [pin("c", 1, {}, 5), pin("d", 9)], { ghost })).toEqual(["d", "c"]);
  });

  it("keeps the order shown before while the own position is not known", () => {
    const pins = [pin("a", 1, {}, 3), pin("b", 2, {}, 2), pin("c", 3, {}, 1)];
    expect(ids(five, pins, { own: null, before: ["b", "a"] })).toEqual(["b", "a", "c"]);
    expect(ids(five, pins, { own: null })).toEqual(["c", "b", "a"]);
    expect(ids(five, pins, { before: ["c", "b", "a"] })).toEqual(["a", "b", "c"]);
  });
});

describe("where a pin says someone is", () => {
  const words = (init: MessageInitShape<typeof geo.FriendLocationSchema>, language = "en-US") =>
    placeText(placeWords(pin("a", 0, init)), (key) => `<${key}>`, language);
  const locality = { ja: "渋谷区", en: "Shibuya" };
  const cafe = { placeName: "Blue Cafe", placeEmoji: "☕", locality };

  it("is their label, else the place's name, else the town", () => {
    expect(words({ ...cafe, placeLabel: geo.PlaceLabel.HOME })).toBe("<place.home>");
    expect(words({ ...cafe, placeLabel: geo.PlaceLabel.CUSTOM })).toBe("☕ Blue Cafe");
    expect(words({ locality })).toBe("Shibuya");
    expect(words({ locality }, "ja")).toBe("渋谷区");
    expect(words({})).toBe("");
  });

  it("is the area alone for a blurred pin", () => {
    const blurred = { ...cafe, precision: geo.GhostMode.BLURRED };
    expect(words({ ...blurred, placeLabel: geo.PlaceLabel.HOME })).toBe("Shibuya");
  });
});
