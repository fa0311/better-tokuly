import { expect, test } from "vitest";
import { asPlayer } from "./player";

test("a player names itself beside the token, or alone", () => {
  expect(asPlayer("https://a.test/index.m3u8", "abc")).toBe("https://a.test/index.m3u8?player=abc");
  expect(asPlayer("/live/index.m3u8?t=1.x", "abc")).toBe("/live/index.m3u8?t=1.x&player=abc");
  expect(asPlayer("", "abc")).toBe("");
});
