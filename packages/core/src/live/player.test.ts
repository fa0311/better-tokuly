import { expect, test } from "vitest";
import { asPlayer, recordingUrl } from "./player";

test("a player names itself beside the token, or alone", () => {
  expect(asPlayer("https://a.test/index.m3u8", "abc")).toBe("https://a.test/index.m3u8?player=abc");
  expect(asPlayer("/live/index.m3u8?t=1.x", "abc")).toBe("/live/index.m3u8?t=1.x&player=abc");
  expect(asPlayer("", "abc")).toBe("");
});

test("a recording is asked for from a moment on, with the token there is", () => {
  const from = Date.UTC(2026, 10, 22, 0, 33, 39, 250);
  const asked = "start=2026-11-22T00%3A33%3A39.250Z&duration=12.5";
  expect(recordingUrl("/live/dvr/a/index.m3u8", from, 12.5)).toBe(
    `/live/dvr/a/index.m3u8?${asked}`,
  );
  expect(recordingUrl("/live/dvr/a/index.m3u8?t=1.x", from, 12.5)).toBe(
    `/live/dvr/a/index.m3u8?t=1.x&${asked}`,
  );
});
