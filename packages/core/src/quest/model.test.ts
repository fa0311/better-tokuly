import { create, type MessageInitShape, quest } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  badgeLines,
  claimable,
  formatDay,
  formatShare,
  fraction,
  friendStreak,
  milestoneProgress,
  nextInLine,
  restoreFailure,
  restoreState,
  streakRuns,
} from "./model";
import { enqueue, loudness } from "./moments";

const stamp = (iso: string) => {
  const ms = Date.parse(iso);
  return { seconds: BigInt(Math.floor(ms / 1000)), nanos: 0 };
};

const badge = (init: MessageInitShape<typeof quest.BadgeSchema>) => create(quest.BadgeSchema, init);
const mission = (id: string, state: quest.MissionState) =>
  create(quest.MissionSchema, { id, state });

describe("fraction", () => {
  it("stays between 0 and 1 and survives an empty target", () => {
    expect(fraction(5n, 10n)).toBe(0.5);
    expect(fraction(15n, 10n)).toBe(1);
    expect(fraction(3n, 0n)).toBe(0);
  });
});

describe("formatShare", () => {
  it("keeps small shares readable", () => {
    expect(formatShare(0.42)).toBe("42%");
    expect(formatShare(0.032)).toBe("3.2%");
    expect(formatShare(0.0004)).toBe("<0.1%");
  });
});

describe("badgeLines", () => {
  it("puts the tiers of a line together, lowest first, and leaves single badges alone", () => {
    const lines = badgeLines([
      badge({ key: "chatter_gold", line: "chatter", tier: quest.BadgeTier.GOLD }),
      badge({ key: "chatter_bronze", line: "chatter", tier: quest.BadgeTier.BRONZE }),
      badge({ key: "welcome", line: "welcome" }),
      badge({ key: "secret_1", secret: true }),
      badge({ key: "secret_2", secret: true }),
    ]);
    expect(lines.map((line) => line.map((item) => item.key))).toEqual([
      ["chatter_bronze", "chatter_gold"],
      ["welcome"],
      ["secret_1"],
      ["secret_2"],
    ]);
  });

  it("names the tier to work towards", () => {
    const line = [
      badge({ key: "a_bronze", owned: true }),
      badge({ key: "a_silver" }),
      badge({ key: "a_gold" }),
    ];
    expect(nextInLine(line)?.key).toBe("a_silver");
    expect(nextInLine(line.map((item) => ({ ...item, owned: true })))?.key).toBe("a_gold");
  });
});

describe("friendStreak", () => {
  const zone = "Asia/Tokyo";
  // 2026-11-23 10:00 in Tokyo.
  const now = Date.parse("2026-11-23T01:00:00Z");
  const streak = (init: MessageInitShape<typeof quest.StreakSchema>) =>
    create(quest.StreakSchema, { days: 3, state: quest.StreakState.ACTIVE, ...init });
  const { MINE, THEIRS, BOTH } = quest.StreakTurn;

  it("says whose turn it is while today is open, and until when", () => {
    // Ends at tonight's midnight in Tokyo.
    const expiresAt = stamp("2026-11-23T15:00:00Z");
    expect(friendStreak(streak({ waitingOn: MINE, expiresAt }), now, zone)).toEqual({
      look: "running",
      turn: "mine",
      tone: "todo",
      endsAtMs: Date.parse("2026-11-23T15:00:00Z"),
    });
    expect(friendStreak(streak({ waitingOn: THEIRS, expiresAt }), now, zone)).toMatchObject({
      turn: "theirs",
      tone: "wait",
    });
  });

  it("is done for today once the open day is tomorrow", () => {
    const expiresAt = stamp("2026-11-24T15:00:00Z");
    expect(friendStreak(streak({ waitingOn: BOTH, expiresAt }), now, zone).turn).toBe("done");
  });

  it("still says whose turn it is when it is about to end", () => {
    const expiresAt = stamp("2026-11-23T03:00:00Z");
    const soon = streak({ state: quest.StreakState.EXPIRING, waitingOn: MINE, expiresAt });
    expect(friendStreak(soon, now, zone)).toMatchObject({ look: "soon", turn: "mine" });
  });

  it("follows the state of one that ended or never started", () => {
    expect(friendStreak(streak({ state: quest.StreakState.LOST }), now, zone).look).toBe("lost");
    const never = streak({ state: quest.StreakState.NONE, days: 0 });
    expect(friendStreak(never, now, zone).look).toBe("none");
  });

  it("only calls a running streak running", () => {
    expect(streakRuns(streak({}))).toBe(true);
    expect(streakRuns(streak({ state: quest.StreakState.LOST }))).toBe(false);
    expect(streakRuns(streak({ days: 0 }))).toBe(false);
    expect(streakRuns(undefined)).toBe(false);
  });
});

describe("formatDay", () => {
  it("reads the date as written, whatever zone the device is in", () => {
    expect(formatDay("2026-11-23", "en")).toBe("Nov 23");
    expect(formatDay("2026-01-01", "ja", true)).toBe("2026年1月1日");
  });
});

describe("claimable", () => {
  it("collects completed missions once each", () => {
    const done = mission("b", quest.MissionState.COMPLETED);
    const list = create(quest.ListMissionsResponseSchema, {
      daily: [mission("a", quest.MissionState.ACTIVE), done],
      weekly: mission("w", quest.MissionState.CLAIMED),
      unclaimed: [mission("old", quest.MissionState.COMPLETED), done],
    });
    expect(claimable(list).map((item) => item.id)).toEqual(["b", "old"]);
    expect(claimable(undefined)).toEqual([]);
  });
});

describe("loudness", () => {
  it("grows with the ドパガキ度", () => {
    expect(loudness(0)).toBe("toast");
    expect(loudness(0.5)).toBe("toast");
    expect(loudness(1)).toBe("card");
    expect(loudness(1.6)).toBe("full");
  });
});

describe("restoreState", () => {
  const now = 1_000_000;
  const offer = { cost: 100, available: true, restorableUntilMs: now + 60_000, nowMs: now };
  it("can be confirmed only when the balance covers the cost", () => {
    expect(restoreState({ ...offer, coins: 100n })).toBe("ready");
    expect(restoreState({ ...offer, coins: 99n })).toBe("short");
    expect(restoreState({ ...offer, coins: undefined })).toBe("checking");
  });
  it("says why it cannot be done at all", () => {
    expect(restoreState({ ...offer, coins: 500n, available: false })).toBe("used");
    expect(restoreState({ ...offer, coins: 500n, restorableUntilMs: now })).toBe("over");
  });
  it("sends people who were short to buy coins", () => {
    expect(restoreFailure("INSUFFICIENT_COINS")).toBe("buy");
    expect(restoreFailure("RESTORE_ALREADY_USED")).toBe("explain");
    expect(restoreFailure(undefined)).toBe("explain");
  });
});

describe("loudness steps", () => {
  it("changes exactly at the ドパガキ度 levels", () => {
    // Levels 0–5 give --dopa 0, 0.5, 0.75, 1, 1.3, 1.6.
    expect([0, 0.5, 0.75, 1, 1.3, 1.6].map(loudness)).toEqual([
      "toast",
      "toast",
      "card",
      "card",
      "full",
      "full",
    ]);
    expect(loudness(0.74)).toBe("toast");
    expect(loudness(1.29)).toBe("card");
  });
});

describe("enqueue", () => {
  it("keeps the reveal on screen and drops the oldest waiting ones past the limit", () => {
    let queue: number[] = [];
    for (let id = 1; id <= 5; id++) queue = enqueue(queue, id, 3);
    expect(queue).toEqual([1, 4, 5]);
  });

  it("just appends below the limit", () => {
    expect(enqueue([1, 2], 3, 3)).toEqual([1, 2, 3]);
  });
});

describe("milestoneProgress", () => {
  it("measures the way from the last milestone passed to the next", () => {
    expect(milestoneProgress({ days: 5, nextMilestone: 7 })).toEqual({
      next: 7,
      left: 2,
      fraction: 0.5,
    });
    expect(milestoneProgress({ days: 1, nextMilestone: 3 })?.fraction).toBeCloseTo(1 / 3);
    expect(milestoneProgress({ days: 1000, nextMilestone: 0 })).toBeUndefined();
  });
});
