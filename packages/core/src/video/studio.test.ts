import { common, fromDate, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  offeredVisibilities,
  publishesWhenReady,
  titleFromFile,
  VIDEO_VISIBILITIES,
} from "./studio";

const { Visibility } = common;
const offered = (limited: boolean, current?: common.Visibility) =>
  offeredVisibilities(VIDEO_VISIBILITIES, (option) => option.value, limited, current).map(
    (option) => option.value,
  );

describe("offeredVisibilities", () => {
  it("offers everything from 16", () => {
    expect(offered(false)).toEqual(VIDEO_VISIBILITIES.map((option) => option.value));
  });

  it("offers nothing open to everyone under 16", () => {
    const values = offered(true);
    for (const open of [Visibility.PUBLIC, Visibility.NO_FEED, Visibility.UNLISTED])
      expect(values).not.toContain(open);
    expect(values).toContain(Visibility.FOLLOWERS);
  });

  it("keeps the audience content already has", () => {
    expect(offered(true, Visibility.PUBLIC)).toContain(Visibility.PUBLIC);
    expect(offered(true, Visibility.PUBLIC)).not.toContain(Visibility.UNLISTED);
  });
});

describe("titleFromFile", () => {
  it.each([
    ["文化祭のダンス.mp4", "文化祭のダンス"],
    ["summer_trip-in Okinawa.mov", "summer trip in Okinawa"],
    ["文化祭-trim.mp4", "文化祭"],
    ["夏祭り 2026.mp4", "夏祭り 2026"],
  ])("takes %s", (file, title) => expect(titleFromFile(file)).toBe(title));

  it.each([
    "1000000021.mp4",
    "IMG_1234.MOV",
    "vid-trim.mp4",
    "VID_20261223_101112.mp4",
    "PXL_20261223_101112345.TS.mp4",
    "Screen Recording 2026-12-23 at 10.11.12.mov",
    "画面収録 2026-12-23 10.11.12.mov",
    "WhatsApp Video 2026-12-23 at 10.11.12.mp4",
    "3f9c1e2a-77b0-4d1e-9a55-0c2f6d1b8e4a.mp4",
    "movie.mp4",
    ".mp4",
  ])("leaves %s to the person", (file) => expect(titleFromFile(file)).toBe(""));
});

describe("publishesWhenReady", () => {
  const now = Date.UTC(2026, 11, 23);
  const at = (
    minutes: number,
    processing: video.ProcessingState = video.ProcessingState.PROCESSING,
  ) =>
    publishesWhenReady(
      {
        status: video.VideoStatus.SCHEDULED,
        processing,
        scheduledAt: fromDate(new Date(now + minutes * 60_000)),
      },
      now,
    );

  it("tells a video published before it was ready from one planned for later", () => {
    expect(at(-1)).toBe(true);
    // The server's clock is a little ahead.
    expect(at(0.5)).toBe(true);
    expect(at(60)).toBe(false);
    expect(at(-1, video.ProcessingState.READY)).toBe(false);
  });
});
