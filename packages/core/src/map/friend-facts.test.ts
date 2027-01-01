import { create, fromDate, geo } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendChips, friendFacts } from "./friend-facts";

const NOW = Date.UTC(2026, 10, 22, 9, 0, 0);
const ago = (minutes: number) => fromDate(new Date(NOW - minutes * 60_000));
/** The strings' keys with what they are filled with: which facts, not their words. */
const i18n = {
  language: "ja",
  t: (key: string, { ns: _ns, ...values }: Record<string, unknown> = {}) =>
    [key, ...Object.values(values)].join(" "),
} as never;
const facts = (init: object, zone = "Asia/Tokyo") =>
  friendFacts(
    i18n,
    create(geo.FriendLocationSchema, {
      position: { lat: 35.66, lng: 139.7 },
      precision: geo.GhostMode.PRECISE,
      recordedAt: ago(1),
      ...init,
    }),
    NOW,
    zone,
  );
const ids = (init: object, zone?: string) => facts(init, zone).map(({ id }) => id);
const textOf = (init: object, id: string) => facts(init).find((fact) => fact.id === id)?.text;

describe("friendFacts", () => {
  it("says all a pin carries, in one order", () => {
    expect(
      ids({
        sleeping: true,
        activity: geo.Activity.STILL,
        stationarySince: ago(120),
        batteryPercent: 42,
        temperatureCelsius: 8.4,
        timeZone: "America/New_York",
      }),
    ).toEqual(["sleeping", "stay", "battery", "temperature", "localTime", "lastSeen"]);
  });

  it("says how they go and how fast, and how they went while they stand", () => {
    expect(textOf({ activity: geo.Activity.DRIVING, speedMps: 10 }, "activity")).toBe(
      "🚗 activity.driving · 36 km/h",
    );
    expect(textOf({ speedMps: 10 }, "activity")).toBe("💨 activity.moving · 36 km/h");
    expect(textOf({ activity: geo.Activity.DRIVING }, "activity")).toBe("🚗 activity.driving");
    expect(textOf({ activity: geo.Activity.STILL }, "activity")).toBe("activity.still");
  });

  it("tells a battery that charges and one that is nearly empty", () => {
    const tone = (init: object) => facts(init).find(({ id }) => id === "battery")?.tone;
    expect(tone({ batteryPercent: 20 })).toBe("warn");
    expect(tone({ batteryPercent: 20, charging: true })).toBe("good");
    expect(tone({ batteryPercent: 21 })).toBe("plain");
    expect(tone({})).toBeUndefined();
  });

  it("says the time there only where it is another", () => {
    expect(ids({ timeZone: "Asia/Tokyo" })).toEqual(["lastSeen"]);
    expect(ids({ timeZone: "Asia/Tokyo" }, "Europe/Paris")).toContain("localTime");
  });

  it("says nothing of what somebody does once the pin is old, and nothing while they do not share", () => {
    expect(ids({ recordedAt: ago(30), activity: geo.Activity.WALKING, speedMps: 2 })).toEqual([
      "lastSeen",
    ]);
    expect(ids({ sharingPaused: true, batteryPercent: 42 })).toEqual([]);
  });
});

describe("friendChips", () => {
  const studying = { id: "studying", emoji: "📖", text: "勉強中" } as const;
  const free = { id: "free", emoji: "🙌", text: "今ひま", path: "/map?at=35.66,139.7" } as const;
  const seen = { id: "lastSeen", text: "最終更新 1分前", tone: "plain" } as const;
  const ids = (chips: { id: string }[]) => chips.map(({ id }) => id);

  it("says what they are up to before how they are, and where a mark leads", () => {
    expect(friendChips([free], [seen])).toEqual([
      { id: "free", text: "🙌 今ひま", tone: "good", path: "/map?at=35.66,139.7" },
      seen,
    ]);
  });

  it("puts a mark that comes while it is open behind those that stood there, before how they are", () => {
    const open = ids(friendChips([free], [seen]));
    expect(ids(friendChips([studying, free], [seen], open))).toEqual([
      "free",
      "studying",
      "lastSeen",
    ]);
  });
});
