import { describe, expect, it } from "vitest";
import { dayLabel, filterKinds, kindEmoji, rangeStart } from "./activity";

const kind = (name: string, label: string, entryCount: number) =>
  ({ kind: name, label, entryCount, visibleToOthers: true }) as never;

describe("the activity log's kinds", () => {
  it("leads a kind with the emoji of its longest known prefix", () => {
    expect(kindEmoji("social.bumped")).toBe("👊");
    expect(kindEmoji("social.followed")).toBe("💜");
    expect(kindEmoji("notebook.opened")).toBe("✨");
  });

  it("offers each name once, as its widest kind, and only kinds the log holds", () => {
    const offered = filterKinds([
      kind("note.posted", "ノート", 3),
      kind("note", "ノート", 5),
      kind("story.posted", "記憶", 0),
    ]);
    expect(offered.map((entry) => entry.kind)).toEqual(["note"]);
  });
});

describe("clearing the log", () => {
  const now = new Date(2026, 11, 9, 15, 30);

  it("starts a range at the local midnight that many days back", () => {
    expect(rangeStart("today", now)).toEqual(new Date(2026, 11, 9));
    expect(rangeStart("week", now)).toEqual(new Date(2026, 11, 3));
    expect(rangeStart("month", now)).toEqual(new Date(2026, 10, 10));
    expect(rangeStart("everything", now)).toBeUndefined();
  });
});

describe("dayLabel", () => {
  const words = { today: "今日", yesterday: "昨日" };
  const now = new Date(2026, 0, 1, 9);

  it("names today and yesterday, across a year's end too", () => {
    expect(dayLabel(new Date(2026, 0, 1, 0, 5), "ja", words, now)).toBe("今日");
    expect(dayLabel(new Date(2025, 11, 31, 23), "ja", words, now)).toBe("昨日");
  });

  it("adds the year to a day of another year", () => {
    expect(dayLabel(new Date(2025, 10, 20), "ja", words, now)).toContain("2025");
    expect(dayLabel(new Date(2026, 0, 1), "ja", words, new Date(2026, 0, 5))).not.toContain("2026");
  });
});
