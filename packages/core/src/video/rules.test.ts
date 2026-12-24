import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  channelDescriptionRule,
  channelNameRule,
  guestNameRule,
  linkTitleRule,
  linkUrlRule,
  playlistTitleRule,
  subtitleFileRule,
  subtitleLabelRule,
  videoTitleRule,
} from "./rules";

const reason = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the channel rules", () => {
  it("count a name and a description in graphemes after trimming, as the server does", () => {
    expect(reason(channelNameRule, " ゆるゲーム部 ")).toBeUndefined();
    for (const bad of ["   ", "あ".repeat(51), "a\u0007b"])
      expect(reason(channelNameRule, bad), bad).toBe("CHANNEL_NAME_INVALID");
    expect(reason(channelDescriptionRule, "一行目\r\n\t二行目")).toBeUndefined();
    expect(reason(channelDescriptionRule, "あ".repeat(1001))).toBe("CHANNEL_DESCRIPTION_TOO_LONG");
  });

  it("want a titled http(s) link of at most 500 bytes", () => {
    expect(reason(linkTitleRule, "X")).toBeUndefined();
    expect(reason(linkTitleRule, " ")).toBe("CHANNEL_LINKS_INVALID");
    expect(reason(linkUrlRule, "http://example.com/")).toBeUndefined();
    for (const bad of ["example.com", "mailto:a@example.com", "https://"])
      expect(reason(linkUrlRule, bad), bad).toBe("CHANNEL_LINKS_INVALID");
    // 500 characters but more bytes: the server counts bytes.
    const multibyte = `https://example.com/${"あ".repeat(170)}`;
    expect(multibyte.length).toBeLessThan(500);
    expect(reason(linkUrlRule, multibyte)).toBe("CHANNEL_LINKS_INVALID");
  });
});

const refusal = (rule: v.GenericSchema, value: unknown) =>
  v.safeParse(rule, value).issues?.[0]?.message;

describe("the rules of a video, a playlist and a guest", () => {
  it("want a title, each with its own reason", () => {
    expect(refusal(videoTitleRule, "文化祭")).toBeUndefined();
    expect(refusal(videoTitleRule, " ")).toBe("TITLE_INVALID");
    expect(refusal(playlistTitleRule, " ")).toBe("PLAYLIST_TITLE_INVALID");
    expect(refusal(guestNameRule, "")).toBe("GUEST_NAME_INVALID");
    expect(refusal(guestNameRule, "あ".repeat(25))).toBe("GUEST_NAME_INVALID");
  });

  it("let a track go without a name, and refuse a file that is too large", () => {
    expect(refusal(subtitleLabelRule, "")).toBeUndefined();
    expect(refusal(subtitleLabelRule, "あ".repeat(41))).toBe("SUBTITLE_LABEL_INVALID");
    expect(refusal(subtitleFileRule, "WEBVTT")).toBeUndefined();
    expect(refusal(subtitleFileRule, "あ".repeat(1_000_000))).toBe("SUBTITLE_TOO_LARGE");
  });
});
