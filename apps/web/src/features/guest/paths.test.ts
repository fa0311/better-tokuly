import { describe, expect, it } from "vitest";
import { isGuestPath } from "./paths";

describe("isGuestPath", () => {
  it("lets a guest open the page of one public thing", () => {
    for (const path of [
      "/watch/0193",
      "/shorts/0193",
      "/live/0193",
      "/clip/0193",
      "/playlist/0193",
      "/c/games",
      "/c/games/videos",
      "/notes/0193",
      "/u/mio",
      "/u/history",
      "/g/tennis",
    ]) {
      expect(isGuestPath(path), path).toBe(true);
    }
  });

  it("keeps every other page behind the sign-in form", () => {
    for (const path of [
      "/",
      "/map",
      "/watch",
      "/watch/history",
      "/notes/drafts",
      "/notes/lists/0193",
      "/shorts/studio/0193",
      "/live/gifts",
      "/g/tennis/manage",
      "/g/tennis/t/0193",
      "/u/mio/followers",
      "/settings",
      "/chat/0193",
    ]) {
      expect(isGuestPath(path), path).toBe(false);
    }
  });
});
