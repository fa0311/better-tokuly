import { create, stamp } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { usageDays } from "./model";
import { libraryTab } from "./tabs";

const at = (id: string, date: Date) =>
  create(stamp.UsageEntrySchema, {
    id,
    sentAt: { seconds: BigInt(Math.floor(date.getTime() / 1000)), nanos: 0 },
  });

describe("usageDays", () => {
  it("puts what was sent under its day, newest first", () => {
    const now = new Date(2026, 11, 23, 12);
    const days = usageDays(
      [
        at("c", new Date(2026, 11, 23, 9)),
        at("b", new Date(2026, 11, 23, 0, 1)),
        at("a", new Date(2026, 11, 22, 23, 59)),
      ],
      "ja",
      { today: "今日", yesterday: "昨日" },
      now,
    );
    expect(days.map((day) => [day.label, day.entries.map((entry) => entry.id)])).toEqual([
      ["今日", ["c", "b"]],
      ["昨日", ["a"]],
    ]);
  });
});

describe("libraryTab", () => {
  it("takes only the views there are", () => {
    expect(libraryTab("log")).toBe("log");
    expect(libraryTab("nowhere")).toBeUndefined();
    expect(libraryTab(undefined)).toBeUndefined();
  });
});
