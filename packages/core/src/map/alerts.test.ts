import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  type AlertSpot,
  alertPlace,
  alertRow,
  alertSpots,
  alertsAskingMe,
  createAlert,
} from "./alerts";

const NOW = 1_800_000_000_000;
const seen = (ageMs = 0) =>
  create(geo.FriendLocationSchema, {
    userId: "aoi",
    position: { lat: 35.68, lng: 139.76 },
    recordedAt: timestampFromMs(NOW - ageMs),
    locality: { ja: "丸の内", en: "Marunouchi" },
  });
const own = { lat: 35, lng: 139 };
const place = { mine: true, placeId: "p", emoji: "☕", name: "カフェ", location: own };
const alert = (over: Partial<geo.PlaceAlert>): geo.PlaceAlert => ({
  ...create(geo.PlaceAlertSchema, { owner: { id: "me" }, subject: { id: "aoi" } }),
  ...over,
});

describe("where an alert may watch", () => {
  const values = (...args: Parameters<typeof alertSpots>) =>
    alertSpots(...args).map(({ value }) => value);

  it("is their labelled places, and where one of us is only while that is known", () => {
    expect(values({ theirs: undefined, own: null }, undefined, NOW)).toEqual([
      "home",
      "school",
      "work",
    ]);
    expect(values({ theirs: seen(), own }, place, NOW)).toEqual([
      "home",
      "school",
      "work",
      "theirSpot",
      "mySpot",
      "found",
    ]);
    expect(values({ theirs: seen(24 * 3_600_000), own: null }, undefined, NOW)).not.toContain(
      "theirSpot",
    );
  });
});

describe("setting an alert", () => {
  const set = async (spot: AlertSpot, status = geo.AlertStatus.ACTIVE, found = place) => {
    const create_ = vi.fn(async (_request: unknown) =>
      create(geo.CreatePlaceAlertResponseSchema, { alert: { status } }),
    );
    const { pending } = await createAlert(
      new QueryClient(),
      () => ({ createPlaceAlert: create_ }) as never,
      {
        subjectId: "aoi",
        spot,
        found,
        trigger: "arrive",
        recurring: false,
        theirs: seen(),
        own,
        names: { thisSpot: "この場所", mySpot: "待ち合わせ場所" },
        language: "ja",
      },
    );
    return { pending, request: create_.mock.calls[0]?.[0] };
  };

  it("names their home by its label alone", async () => {
    expect((await set("home")).request).toEqual({
      subjectUserId: "aoi",
      trigger: geo.AlertTrigger.ARRIVE,
      recurring: false,
      where: { case: "subjectPlaceLabel", value: geo.PlaceLabel.HOME },
    });
  });

  it("gives a point its name, and one's own place its id", async () => {
    expect((await set("theirSpot")).request).toMatchObject({
      where: { case: "center", value: { lat: 35.68, lng: 139.76 } },
      placeName: "丸の内",
    });
    expect((await set("mySpot")).request).toMatchObject({
      where: { case: "center", value: own },
      placeName: "待ち合わせ場所",
    });
    expect((await set("found")).request).toMatchObject({
      where: { case: "placeId", value: "p" },
    });
    expect((await set("found", undefined, { ...place, mine: false })).request).toMatchObject({
      where: { case: "center", value: own },
      placeName: "カフェ",
    });
  });

  it("says when it waits for their yes", async () => {
    expect((await set("home")).pending).toBe(false);
    expect((await set("home", geo.AlertStatus.PENDING_APPROVAL)).pending).toBe(true);
  });
});

describe("an alert in its row", () => {
  it("speaks of the other one, and asks only the one it is about", () => {
    const waiting = alert({
      status: geo.AlertStatus.PENDING_APPROVAL,
      trigger: geo.AlertTrigger.LEAVE,
    });
    expect(alertRow(waiting, true)).toMatchObject({
      other: { id: "aoi" },
      sentence: "safety.mineLeave",
      status: "pending",
      asksMe: false,
    });
    expect(alertRow(waiting, false)).toMatchObject({
      other: { id: "me" },
      sentence: "safety.aboutMeLeave",
      asksMe: true,
    });
    const aboutMe = [waiting, alert({ status: geo.AlertStatus.ACTIVE })];
    expect(alertsAskingMe(create(geo.ListPlaceAlertsResponseSchema, { aboutMe }))).toBe(1);
    expect(alertsAskingMe(undefined)).toBe(0);
  });

  it("names the place by its label, its name, or as a place", () => {
    expect(alertPlace(alert({ subjectPlaceLabel: geo.PlaceLabel.HOME }))).toEqual({
      key: "place.home",
    });
    expect(alertPlace(alert({ placeName: "駅" }))).toEqual({ name: "駅" });
    expect(alertPlace(alert({}))).toEqual({ key: "safety.thisSpot" });
  });
});
