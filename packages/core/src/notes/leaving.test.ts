import { expect, it } from "vitest";
import { losesOnLeaving } from "./leaving";

it("loses on leaving all that was put in, but not the words that are kept", () => {
  const nothing = {
    pictures: 0,
    stamp: undefined,
    people: 0,
    placeFound: false,
    poll: undefined,
    scheduleAt: undefined,
  };
  const kept = { text: "ベンチの裏", kept: true };
  expect(losesOnLeaving(nothing, kept)).toBe(false);
  expect(losesOnLeaving(nothing, { text: " ", kept: false })).toBe(false);
  expect(losesOnLeaving(nothing, { ...kept, kept: false })).toBe(true);
  expect(losesOnLeaving({ ...nothing, placeTyped: " " }, kept)).toBe(false);
  // The words over a hidden note are kept with its words, not alone.
  expect(losesOnLeaving(nothing, { ...kept, over: "ネタバレ" })).toBe(false);
  expect(losesOnLeaving(nothing, { text: "", over: "ネタバレ", kept: true })).toBe(true);
  for (const put of [
    { pictures: 1 },
    { stamp: {} },
    { people: 1 },
    { placeFound: true },
    { placeTyped: "駅の" },
    { poll: {} },
    { scheduleAt: 1 },
  ])
    expect(losesOnLeaving({ ...nothing, ...put }, kept)).toBe(true);
});
