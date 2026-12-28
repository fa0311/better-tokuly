import { common, create, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { leads } from "../actions/samples";
import { draftFromStart, planStart } from "./start";

const read = (address: string) =>
  planStart(Object.fromEntries(new URL(address, "https://a.example").searchParams));
const place = (visibility: common.Visibility, ownerId = "someone") =>
  create(geo.PlaceSchema, {
    id: "s1",
    ownerId,
    name: "駅前のカフェ",
    address: "1-2-3",
    center: { lat: 35.6, lng: 139.7 },
    visibility,
  });
const draft = (address: string, found?: geo.Place) =>
  draftFromStart(read(address), {
    draft: null,
    place: found,
    viewerId: "me",
    unnamed: "この場所",
    zone: "Asia/Tokyo",
  });

describe("what a new plan starts from", () => {
  it("is read out of every address the actions write", () => {
    for (const client of ["web", "app"] as const)
      for (const { action, path, subject } of leads(client)) {
        if (action !== "plan" || !path || subject === "me" || subject === "ownPin") continue;
        const { inviteeIds, group, community, placeId, spot } = read(path);
        expect(inviteeIds.length > 0 || group || community || placeId || spot, path).toBeTruthy();
      }
  });

  it("takes several people, a spot with its name, and a day", () => {
    expect(read("/plans/new?invite=u1%2Cu2,u1&day=2026-12-24")).toMatchObject({
      inviteeIds: ["u1", "u2"],
      day: "2026-12-24",
    });
    expect(read("/plans/new?at=35.68%2C139.76&name=駅").spot).toEqual({
      lat: 35.68,
      lng: 139.76,
      name: "駅",
    });
    expect(planStart({ name: 109, at: "35,139" }).spot?.name).toBe("109");
  });

  it("leaves out what nobody can read", () => {
    for (const at of ["", "35", "35,139,1", "x,y", "91,0", "0,181", "35x,139", "NaN,0"])
      expect(planStart({ at }).spot, at).toBeUndefined();
    expect(planStart({ day: "tomorrow", invite: ["u1"] })).toEqual({
      inviteeIds: [],
      placeId: undefined,
      spot: undefined,
      group: undefined,
      community: undefined,
      ofCommunity: false,
      day: undefined,
    });
  });

  it("fills in a public place and one's own, never someone's place for friends", () => {
    const filled = draft("/plans/new?place=s1", place(common.Visibility.PUBLIC)).place;
    expect(filled).toMatchObject({ name: "駅前のカフェ", address: "1-2-3", placeId: "s1" });
    expect(filled?.location).toMatchObject({ lat: 35.6, lng: 139.7 });
    expect(draft("/plans/new?place=s1", place(common.Visibility.PRIVATE, "me")).place?.name).toBe(
      "駅前のカフェ",
    );
    expect(draft("/plans/new?place=s1", place(common.Visibility.FRIENDS)).place).toBeUndefined();
  });

  it("asks along the friends of a group or a community", () => {
    const user = create(common.UserSummarySchema, { id: "u1", displayName: "あおい" });
    const filled = draftFromStart(read("/plans/new?group=c1"), {
      draft: null,
      people: { friends: [user], others: [], tellsGroup: true },
      place: undefined,
      viewerId: "me",
      unnamed: "",
      zone: "Asia/Tokyo",
    });
    expect(filled.inviteeIds).toEqual(["u1"]);
  });

  it("names a spot nobody named", () => {
    expect(draft("/plans/new?at=35.68,139.76").place).toMatchObject({
      name: "この場所",
      placeId: "",
    });
  });
});
