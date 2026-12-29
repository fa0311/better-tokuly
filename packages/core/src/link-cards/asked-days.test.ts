import { create } from "@bufbuild/protobuf";
import { engagement, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { askedDays } from "./index";

const NOW = new Date("2026-12-30T03:00:00Z");
const day = (date: string) => ({ start: { case: "date" as const, value: date } });
const at = (moment: string) => ({
  start: { case: "startAt" as const, value: fromDate(new Date(moment)) },
});
const asked = (...dates: (ReturnType<typeof day> | ReturnType<typeof at>)[]) =>
  create(engagement.AskedDatesSchema, { dates });

describe("the days a date poll asks about", () => {
  it("are said one after another, with the year once, where it changes", () => {
    const poll = asked(day("2026-12-31"), day("2027-01-04"), day("2027-01-08"));
    expect(askedDays(poll, "ja", "Asia/Tokyo", NOW)).toBe(
      "12月31日(木) · 2027年1月4日(月) · 1月8日(金)",
    );
    expect(askedDays(poll, "en", "Asia/Tokyo", NOW)).toBe(
      "Thu, Dec 31 · Mon, Jan 4, 2027 · Fri, Jan 8",
    );
  });

  it("stand once each, on the account's calendar, however many times are asked", () => {
    const poll = asked(at("2026-12-30T16:00:00Z"), at("2026-12-31T09:00:00Z"));
    expect(askedDays(poll, "ja", "Asia/Tokyo", NOW)).toBe("12月31日(木)");
    expect(askedDays(poll, "ja", "UTC", NOW)).toBe("12月30日(水) · 12月31日(木)");
  });
});
