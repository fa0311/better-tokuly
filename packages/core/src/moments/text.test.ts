import { fromDate, moments } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { testI18n } from "../testing/i18n";
import {
  countdownText,
  latenessText,
  momentDayLabel,
  vlogHourLabel,
  vlogStamp,
  vlogWhen,
} from "./text";

describe("latenessText", () => {
  const ja = testI18n("ja");

  it("says on time, or how late in minutes and then hours", () => {
    expect(latenessText(ja, 0n)).toBe("時間内！");
    expect(latenessText(ja, 1)).toBe("1分遅れ");
    expect(latenessText(ja, 59 * 60)).toBe("59分遅れ");
    expect(latenessText(ja, 3 * 3600 + 120)).toBe("3時間遅れ");
    expect(latenessText(testI18n("en"), 3 * 3600)).toBe("3 h late");
  });
});

describe("countdownText", () => {
  it("rounds the second up and stops at zero", () => {
    expect(countdownText(120_000)).toBe("2:00");
    expect(countdownText(59_001)).toBe("1:00");
    expect(countdownText(9_000)).toBe("0:09");
    expect(countdownText(-5)).toBe("0:00");
  });
});

describe("momentDayLabel", () => {
  it("says the moment's day itself, in either language, whatever the device's zone", () => {
    expect(momentDayLabel("2026-11-23", "ja")).toBe("2026年11月23日");
    expect(momentDayLabel("2026-11-23", "en")).toBe("November 23, 2026");
    expect(momentDayLabel("not a day", "ja")).toBe("not a day");
  });
});

describe("vlogWhen", () => {
  it("says the day and the time, and on one's own who sees it", () => {
    const vlog = {
      date: "2026-11-23",
      postedAt: fromDate(new Date(2026, 10, 23, 14, 5)),
      mine: false,
      audience: moments.VlogAudience.CLOSE_FRIENDS,
    };
    expect(vlogWhen(testI18n("ja"), vlog)).toBe("2026年11月23日 14:05");
    expect(vlogWhen(testI18n("ja"), { ...vlog, mine: true })).toBe(
      "2026年11月23日 14:05 · 親しいともだち",
    );
  });
});

describe("vlogStamp", () => {
  const vlog = {
    date: "2027-01-02",
    postedAt: fromDate(new Date(2027, 0, 2, 14, 32)),
    where: { placeName: "渋谷駅" } as moments.Vlog["where"],
  };

  it("is the time, the day with its weekday and the place, in the reader's writing", () => {
    expect(vlogStamp(vlog, "ja")).toEqual({ time: "14:32", day: "1月2日(土)", place: "渋谷駅" });
    expect(vlogStamp(vlog, "en")).toEqual({
      time: expect.stringMatching(/^2:32\sPM$/),
      day: "Sat, January 2",
      place: "渋谷駅",
    });
  });

  it("names no place where the viewer is given none", () => {
    expect(vlogStamp({ ...vlog, where: undefined }, "ja").place).toBe("");
  });
});

describe("vlogHourLabel", () => {
  it("is the hour, with the day where several are listed", () => {
    const ja = testI18n("ja");
    const at = (date: string) => vlogHourLabel(ja, { date, hour: 14 }, "2026-12-10");
    expect(vlogHourLabel(ja, { date: "2026-12-10", hour: 14 })).toBe("14時");
    expect(at("2026-12-10")).toBe("きょう 14時");
    expect(at("2026-12-09")).toBe("きのう 14時");
    expect(at("2026-12-01")).toBe("2026年12月1日 14時");
    const en = testI18n("en");
    expect(vlogHourLabel(en, { date: "2026-12-10", hour: 14 }, "2026-12-10")).toBe("Today, 2 PM");
    expect(vlogHourLabel(en, { date: "2026-12-10", hour: 0 })).toBe("12 AM");
  });
});
