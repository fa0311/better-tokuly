import { create } from "@bufbuild/protobuf";
import { quest } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { describe, expect, it } from "vitest";
import { type Here, questMoments } from "./live";

const i18n = { language: "ja", t: (key: string) => key } as unknown as I18n;
const away: Here = {
  path: "/chat",
  loud: "card",
  client: "app",
  i18n,
  nameOf: () => "はる",
  now: 1_000_000,
};
const atQuest = { ...away, path: "/quest" };
const event = (init: quest.QuestEvent["event"]) => create(quest.QuestEventSchema, { event: init });
const xp = (gained: number) =>
  event({ case: "xpGained", value: create(quest.XpGainedSchema, { xp: gained }) });
const streak = (change: quest.StreakChange, init: { days?: number; restorable?: boolean } = {}) =>
  event({
    case: "streakChanged",
    value: create(quest.StreakChangedSchema, {
      change,
      streak: {
        friend: { id: "u1", handle: "haru" },
        days: init.days ?? 7,
        lostDays: 9,
        restorableUntil: init.restorable ? { seconds: 1n } : undefined,
      },
    }),
  });

describe("questMoments", () => {
  it("gathers the XP earned away from the quest pages and tells it now and then", () => {
    const moments = questMoments();
    expect(moments.of(xp(3), away)?.values).toEqual({ xp: 3 });
    expect(moments.of(xp(4), { ...away, now: away.now + 1000 })).toBeUndefined();
    expect(moments.of(xp(5), { ...away, now: away.now + 21_000 })?.values).toEqual({ xp: 9 });
  });

  it("tells every XP on the quest pages, and none elsewhere when celebrations are quiet", () => {
    const moments = questMoments();
    const quiet = { ...away, loud: "toast" } as const;
    expect(moments.of(xp(3), quiet)).toBeUndefined();
    expect(moments.of(xp(4), { ...atQuest, loud: "toast" })?.values).toEqual({ xp: 4 });
    expect(moments.of(xp(5), atQuest)?.values).toEqual({ xp: 5 });
  });

  it("forgets the XP not told yet with the account", () => {
    const moments = questMoments();
    moments.of(xp(3), away);
    moments.of(xp(4), away);
    moments.forget();
    expect(moments.of(xp(5), atQuest)?.values).toEqual({ xp: 5 });
  });

  it("shows a level reached, with its coins when there are any", () => {
    const level = (coins: number) =>
      event({ case: "levelUp", value: create(quest.LevelUpSchema, { level: 4, coins }) });
    expect(questMoments().of(level(50), away)).toMatchObject({
      say: "live.levelUp",
      detail: true,
      to: { page: "/quest" },
      reveal: { kind: "level", level: 4, coins: 50 },
    });
    expect(questMoments().of(level(0), atQuest)).toMatchObject({ detail: false, to: undefined });
  });

  it("keeps the badge of a sign-up for the quest pages", () => {
    const badge = (key: string) =>
      event({ case: "badgeUnlocked", value: create(quest.BadgeSchema, { key }) });
    expect(questMoments().of(badge("welcome"), away)).toBeUndefined();
    expect(questMoments().of(badge("welcome"), atQuest)?.say).toBe("live.badge");
    expect(questMoments().of(badge("first"), away)?.to).toEqual({ page: "/quest/badges/first" });
  });

  it("leads from a finished mission to where it is claimed, unless that is in front", () => {
    const done = event({
      case: "missionCompleted",
      value: create(quest.MissionSchema, { id: "m1", emoji: "🎈" }),
    });
    expect(questMoments().of(done, away)).toMatchObject({
      say: "live.missionDone",
      to: { page: "/quest" },
      rain: ["🎈", "✨"],
    });
    expect(questMoments().of(done, atQuest)?.to).toBeUndefined();
  });

  it("tells a streak by what became of it", () => {
    const moments = questMoments();
    const { StreakChange: Change } = quest;
    expect(moments.of(streak(Change.MILESTONE), away)?.reveal).toMatchObject({ kind: "streak" });
    expect(moments.of(streak(Change.EXTENDED), away)?.say).toBe("live.streakExtended");
    expect(moments.of(streak(Change.EXTENDED), { ...away, loud: "toast" })).toBeUndefined();
    expect(moments.of(streak(Change.LOST), away)).toBeUndefined();
    expect(moments.of(streak(Change.LOST, { restorable: true }), away)).toMatchObject({
      say: "live.streakLost",
      values: { name: "はる", count: 9 },
      to: { page: "/quest/streaks" },
    });
  });
});
