import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { noteServerTime } from "../server/clock";
import { deletionDaysLeft, namesAccount } from "./deletion";

const SECOND = 1000;
const HOUR = 3600 * SECOND;
const DAY = 24 * HOUR;
/** When the server was asked, by its own clock, and when it erases the account. */
const ASKED = Date.parse("2027-01-02T06:00:00Z");
const ERASED = timestampFromMs(ASKED + 30 * DAY);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  noteServerTime(1, 1);
  vi.useRealTimers();
});

/** Each time after the deletion was asked for, and the days left then. */
const LEFT = [
  [0, 30],
  [200, 30],
  [HOUR, 30],
  [DAY + HOUR, 29],
  [29 * DAY + HOUR, 1],
  [30 * DAY - HOUR, 1],
  [30 * DAY, 0],
  [31 * DAY, 0],
] as const;

it.each([
  ["right", 0],
  ["half a second behind", -SECOND / 2],
  ["half a second ahead", SECOND / 2],
  ["a day behind", -DAY],
  ["a day ahead", DAY],
])("says the same days on a device whose clock is %s", (_, off) => {
  for (const [after, days] of LEFT) {
    vi.setSystemTime(ASKED + after + off);
    noteServerTime(ASKED + after);
    expect(deletionDaysLeft(ERASED)).toBe(days);
  }
});

it("says 30 however long the answer that brought the date was on its way", () => {
  // The answer is given 3 ms after the time its days are counted from, and takes 2 s to come.
  vi.setSystemTime(ASKED + 2 * SECOND);
  noteServerTime(ASKED + 3);
  expect(deletionDaysLeft(ERASED)).toBe(30);
});

it("takes the handle as it is written, with its @ or without", () => {
  const account = { handle: "Haru" };
  for (const typed of ["Haru", "haru", " @HARU "]) expect(namesAccount(account, typed)).toBe(true);
  for (const typed of ["", "@", "haruka", "@@haru"])
    expect(namesAccount(account, typed)).toBe(false);
});
