import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  AUDIENCE_OPTIONS,
  audienceFields,
  audienceOption,
  isOpenAudience,
  namesItsCircle,
  noteAudience,
  postsIntoChannel,
  replyAudience,
  sameAudience,
} from "./audience";

const { Visibility } = common;

describe("audienceOption", () => {
  it("tells a direct note from one only the author sees", () => {
    expect(audienceOption({ visibility: Visibility.PRIVATE }).key).toBe("private");
    expect(audienceOption({ visibility: Visibility.PRIVATE, directUserIds: ["u"] }).key).toBe(
      "chosen",
    );
    expect(audienceOption({ visibility: Visibility.PRIVATE, direct: true }).key).toBe("chosen");
  });

  it("reads a value it does not know as the narrowest, never as public", () => {
    expect(audienceOption({ visibility: 99 as common.Visibility }).key).toBe("private");
  });
});

describe("isOpenAudience", () => {
  it("is what anyone may come to see, followers included", () => {
    expect(AUDIENCE_OPTIONS.filter(isOpenAudience).map(({ key }) => key)).toEqual([
      "public",
      "followers",
    ]);
  });
});

describe("replyAudience", () => {
  const publicNote = { visibility: Visibility.PUBLIC };
  it("keeps what was chosen when the answered note is as wide", () => {
    expect(replyAudience({ visibility: Visibility.FRIENDS }, publicNote).key).toBe("friends");
    expect(replyAudience({ visibility: Visibility.PUBLIC }, undefined).key).toBe("public");
  });

  it("never answers wider than the note it answers", () => {
    expect(
      replyAudience({ visibility: Visibility.PUBLIC }, { visibility: Visibility.FOLLOWERS }).key,
    ).toBe("followers");
  });

  it("answers close friends, a circle or named people directly", () => {
    for (const visibility of [Visibility.CLOSE_FRIENDS, Visibility.CIRCLE])
      expect(replyAudience({ visibility: Visibility.PUBLIC }, { visibility }).key).toBe("chosen");
    const direct = noteAudience({
      visibility: Visibility.PRIVATE,
      directRecipients: [{ id: "u" }],
    });
    expect(replyAudience({ visibility: Visibility.FRIENDS }, direct).key).toBe("chosen");
  });
});

describe("audiences as the API takes them", () => {
  it("leaves the default to the account when nothing was chosen", () => {
    expect(audienceFields(undefined)).toEqual({
      visibility: Visibility.UNSPECIFIED,
      circleId: "",
      directUserIds: [],
    });
  });

  it("compares people regardless of their order", () => {
    expect(
      sameAudience(
        { visibility: Visibility.PRIVATE, directUserIds: ["a", "b"] },
        { visibility: Visibility.PRIVATE, directUserIds: ["b", "a"] },
      ),
    ).toBe(true);
  });

  it("knows a circle that is not named yet", () => {
    expect(namesItsCircle({ visibility: Visibility.CIRCLE })).toBe(false);
    expect(namesItsCircle({ visibility: Visibility.CIRCLE, circleId: "c1" })).toBe(true);
    expect(namesItsCircle({ visibility: Visibility.FRIENDS })).toBe(true);
    expect(namesItsCircle(undefined)).toBe(true);
  });

  it("knows a reply to a channel's note goes into the channel", () => {
    expect(postsIntoChannel(undefined, undefined)).toBe(false);
    expect(postsIntoChannel("", {})).toBe(false);
    expect(postsIntoChannel("c1", undefined)).toBe(true);
    expect(postsIntoChannel(undefined, { channel: { id: "c1" } })).toBe(true);
  });
});
