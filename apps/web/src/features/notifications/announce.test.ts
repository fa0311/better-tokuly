import { create } from "@bufbuild/protobuf";
import { notify } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { shouldAnnounce } from "./background";

const received = (kind: string, more: Partial<{ silent: boolean; read: boolean }> = {}) =>
  create(notify.NotificationReceivedSchema, {
    silent: more.silent ?? false,
    notification: { id: "n1", kind, read: more.read ?? false },
  });

describe("a toast for a new notification", () => {
  it("announces what arrives while someone is looking, away from the inbox", () => {
    expect(shouldAnnounce(received("chat.message"), "/map", true)).toBe(true);
    expect(shouldAnnounce(received("chat.message"), "/notifications/", true)).toBe(false);
    expect(shouldAnnounce(received("chat.message"), "/map", false)).toBe(false);
    expect(shouldAnnounce(received("chat.message", { silent: true }), "/map", true)).toBe(false);
    expect(shouldAnnounce(received("chat.message", { read: true }), "/map", true)).toBe(false);
  });

  it("leaves a new badge to the quest's own celebration", () => {
    expect(shouldAnnounce(received("quest.badge"), "/map", true)).toBe(false);
  });

  it("leaves a knock, a buzz and a reaction to a map that is open, and tells them elsewhere", () => {
    for (const kind of ["social.knock", "social.buzz", "social.map_reaction"]) {
      expect(shouldAnnounce(received(kind), "/map", true, true)).toBe(false);
      expect(shouldAnnounce(received(kind), "/notes", true, false)).toBe(true);
    }
    expect(shouldAnnounce(received("social.friends_bumped"), "/map", true, true)).toBe(true);
  });
});
