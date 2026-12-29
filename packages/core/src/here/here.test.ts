import { expect, it, vi } from "vitest";
import {
  carriedBy,
  HERE_TEXT_MAX,
  keptKinds,
  kindsAt,
  leftToMake,
  losesOnLeaving,
  makeHere,
  notePlaceAt,
  textMaxOf,
  tooLongFor,
  withKind,
} from ".";

const SPOT = { lat: 35.66, lng: 139.7 };

it("keeps the kinds in their one order as they are put in and taken out", () => {
  expect(withKind(["drop"], "checkIn")).toEqual(["checkIn", "drop"]);
  expect(withKind(["checkIn", "drop"], "checkIn")).toEqual(["drop"]);
});

it("takes back the kinds that were kept, and none it does not know", () => {
  expect(keptKinds(["drop", "note", "letter"])).toEqual(["note", "drop"]);
  expect(keptKinds([])).toBeUndefined();
  expect(keptKinds(undefined)).toBeUndefined();
});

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
  for (const put of [
    { pictures: 1 },
    { stamp: {} },
    { people: 1 },
    { placeFound: true },
    { poll: {} },
    { scheduleAt: 1 },
  ])
    expect(losesOnLeaving({ ...nothing, ...put }, kept)).toBe(true);
});

it("offers a place that is not passed on for a check-in only, as its sheet does", () => {
  expect(kindsAt({ ...SPOT, placeId: "p", named: false })).toEqual(["checkIn"]);
  expect(kindsAt({ ...SPOT, placeId: "p", named: true })).toEqual(["checkIn", "note", "drop"]);
  expect(kindsAt(undefined)).toEqual(["checkIn", "note", "drop"]);
});

it("holds the one text to what each chosen kind takes", () => {
  const long = "あ".repeat(HERE_TEXT_MAX.checkIn + 1);
  expect(tooLongFor(long, ["note", "drop"])).toBeUndefined();
  expect(tooLongFor(long, ["note", "checkIn"])).toBe("checkIn");
  expect(tooLongFor(`${"あ".repeat(HERE_TEXT_MAX.checkIn)}\n`, ["checkIn"])).toBeUndefined();
});

it("says one length for what is chosen, before it is made and after", () => {
  const all = ["checkIn", "note", "drop"] as const;
  expect(textMaxOf(["drop"], {}, all)).toBe(HERE_TEXT_MAX.drop);
  expect(textMaxOf(["drop"], { drop: { made: true } }, all)).toBe(HERE_TEXT_MAX.drop);
  expect(textMaxOf(["checkIn", "drop"], { checkIn: { made: true } }, all)).toBe(HERE_TEXT_MAX.drop);
  expect(textMaxOf([], {}, all)).toBe(HERE_TEXT_MAX.checkIn);
  expect(textMaxOf([], {}, [])).toBeUndefined();
});

it("puts all pictures into the note and the first few into the drop", () => {
  expect(carriedBy("image", 3)).toEqual(["note", "drop"]);
  expect(carriedBy("image", 4)).toEqual(["note"]);
  expect(carriedBy("video", 0)).toEqual(["note"]);
});

it("tells a note a spot nobody named from one somebody did", () => {
  expect(notePlaceAt(SPOT)).toMatchObject({ name: "", filledIn: true });
  expect(notePlaceAt({ ...SPOT, name: "公園" })).toMatchObject({ name: "公園", filledIn: false });
  expect(notePlaceAt(undefined)).toBeUndefined();
});

it("makes the others when one fails, takes nothing back, and tries only that one again", async () => {
  const refused = new Error("no");
  const make = {
    checkIn: vi.fn(async () => true),
    note: vi.fn(async () => true).mockRejectedValueOnce(refused),
    drop: vi.fn(async () => true),
  };
  const first = await makeHere(["drop", "note", "checkIn"], {}, make);
  expect(first).toEqual({
    stopped: false,
    outcome: { checkIn: { made: true }, note: { made: false, why: refused }, drop: { made: true } },
  });
  expect(leftToMake(["checkIn", "note", "drop"], first.outcome)).toEqual(["note"]);

  const again = await makeHere(["checkIn", "note", "drop"], first.outcome, make);
  expect(leftToMake(["checkIn", "note", "drop"], again.outcome)).toEqual([]);
  expect(make.checkIn).toHaveBeenCalledTimes(1);
  expect(make.note).toHaveBeenCalledTimes(2);
  expect(make.drop).toHaveBeenCalledTimes(1);
});

it("tries nothing more once another account took over", async () => {
  const drop = vi.fn(async () => true);
  const answer = await makeHere(
    ["checkIn", "drop"],
    {},
    {
      checkIn: async () => false,
      note: async () => true,
      drop,
    },
  );
  expect(answer).toEqual({ stopped: true, outcome: {} });
  expect(drop).not.toHaveBeenCalled();
});
