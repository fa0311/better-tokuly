import i18next from "i18next";
import { beforeAll, expect, it } from "vitest";
import { roomWhen } from "./when";

const i18n = i18next.createInstance();
const at = Date.UTC(2026, 11, 3, 11, 0);

beforeAll(() =>
  i18n.init({
    lng: "ja",
    resources: {
      ja: { spaces: { when: { today: "今日 {{time}}", tomorrow: "あした {{time}}" } } },
    },
  }),
);

it("says today and tomorrow, then the day, on the account's clock", () => {
  expect(roomWhen(i18n, at, "Asia/Tokyo", "2026-12-03")).toBe("今日 20:00");
  expect(roomWhen(i18n, at, "Asia/Tokyo", "2026-12-02")).toBe("あした 20:00");
  expect(roomWhen(i18n, at, "Asia/Tokyo", "2026-11-20")).toBe("12月3日(木) 20:00");
  expect(roomWhen(i18n, at, "Pacific/Auckland", "2026-11-20")).toBe("12月4日(金) 0:00");
});

it("names the year of a room of another one", () => {
  expect(roomWhen(i18n, at, "Asia/Tokyo", "2027-01-01")).toBe("2026年12月3日(木) 20:00");
});
