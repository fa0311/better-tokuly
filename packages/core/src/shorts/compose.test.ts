import { common, create, live } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  canMakeShort,
  carryShortEdits,
  circleOf,
  DEFAULT_SETTINGS,
  type SoundChoice,
  shortFormChanges,
  soundInput,
  VISIBILITIES,
  validateCreateSearch,
  visibilityKey,
} from "./compose";

describe("soundInput", () => {
  it("leaves an unnamed own sound to the server", () => {
    expect(soundInput({ kind: "own", title: "  " })).toBeUndefined();
  });

  it("names an own sound, trimmed", () => {
    expect(soundInput({ kind: "own", title: " 夏の音 " })).toEqual({
      sound: { case: "originalTitle", value: "夏の音" },
    });
  });

  it("points at an existing sound by its id", () => {
    const choice = { kind: "existing", sound: { id: "s1" } } as SoundChoice;
    expect(soundInput(choice)).toEqual({ sound: { case: "soundId", value: "s1" } });
  });

  it("sends an external track only with a title", () => {
    expect(soundInput({ kind: "external", title: "", artist: "a" })).toBeUndefined();
    expect(soundInput({ kind: "external", title: " t ", artist: " a " })).toEqual({
      sound: { case: "external", value: { title: "t", artist: "a" } },
    });
  });
});

describe("audiences", () => {
  it("names every audience, and an unknown one as the narrowest", () => {
    for (const [value, key] of VISIBILITIES) expect(visibilityKey(value)).toBe(key);
    expect(visibilityKey(999 as common.Visibility)).toBe("private");
  });

  it("sends a circle only for the circle audience", () => {
    const settings = { ...DEFAULT_SETTINGS, circleId: "c1" };
    expect(circleOf(settings)).toBe("");
    expect(circleOf({ ...settings, visibility: common.Visibility.CIRCLE })).toBe("c1");
  });
});

describe("shortFormChanges", () => {
  const before = { ...DEFAULT_SETTINGS, caption: "a" };

  it("sends only what changed", () => {
    expect(shortFormChanges(before, { ...before, caption: "a " })).toEqual({});
    expect(shortFormChanges(before, { ...before, caption: " b" })).toEqual({ caption: "b" });
    expect(shortFormChanges(before, { ...before, allowDuet: false })).toEqual({ allowDuet: false });
  });

  it("sends an audience with its circle", () => {
    const circle = { ...before, visibility: common.Visibility.CIRCLE, circleId: "c1" };
    expect(shortFormChanges(before, circle)).toEqual({
      visibility: common.Visibility.CIRCLE,
      circleId: "c1",
    });
    expect(shortFormChanges(circle, { ...circle, circleId: "c2" })).toEqual({
      visibility: common.Visibility.CIRCLE,
      circleId: "c2",
    });
    expect(shortFormChanges(circle, before)).toEqual({
      visibility: common.Visibility.FRIENDS,
      circleId: "",
    });
  });
});

describe("carryShortEdits", () => {
  const before = { ...DEFAULT_SETTINGS, visibility: common.Visibility.PUBLIC, caption: "a" };
  const narrowed = { ...before, visibility: common.Visibility.FRIENDS };

  it("follows an audience changed elsewhere and keeps what was typed here", () => {
    const form = carryShortEdits(before, { ...before, caption: "a b " }, narrowed);
    expect(form).toEqual({ ...narrowed, caption: "a b " });
    expect(shortFormChanges(narrowed, form)).toEqual({ caption: "a b" });
  });

  it("keeps an audience chosen while a save was on its way", () => {
    const sent = { ...before, caption: "b" };
    const form = carryShortEdits(sent, { ...sent, visibility: common.Visibility.PRIVATE }, sent);
    expect(form.visibility).toBe(common.Visibility.PRIVATE);
  });

  it("shows the audience the server settled on", () => {
    const followers = { ...before, visibility: common.Visibility.FOLLOWERS };
    expect(carryShortEdits(before, before, followers)).toEqual(followers);
  });
});

describe("validateCreateSearch", () => {
  it("keeps what a link asks for, and a remix defaults to a remix, not a duet", () => {
    expect(validateCreateSearch({ remix: "s", kind: "duet", tag: "ねこ", junk: 1 })).toEqual({
      remix: "s",
      kind: "duet",
      tag: "ねこ",
    });
    expect(validateCreateSearch({ remix: "s" })).toEqual({ remix: "s", kind: "remix" });
    expect(validateCreateSearch({ sound: "", clip: 3 })).toEqual({});
  });
});

describe("canMakeShort", () => {
  it("takes a clip that is ready and whose media the viewer is told", () => {
    const clip = create(live.ClipSchema, { status: live.ClipStatus.READY, assetId: "a1" });
    expect(canMakeShort(clip)).toBe(true);
    expect(canMakeShort({ ...clip, assetId: "" })).toBe(false);
    expect(canMakeShort({ ...clip, status: live.ClipStatus.PROCESSING })).toBe(false);
  });
});
