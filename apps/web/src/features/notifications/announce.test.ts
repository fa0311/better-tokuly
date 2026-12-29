import { create } from "@bufbuild/protobuf";
import { notify } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { saysItself } from "#/lib/announced";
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

  it("leaves what the open page says itself to it, and tells it elsewhere", () => {
    const off = saysItself(["social.knock"]);
    expect(shouldAnnounce(received("social.knock"), "/map", true)).toBe(false);
    expect(shouldAnnounce(received("social.friends_bumped"), "/map", true)).toBe(true);
    off();
    expect(shouldAnnounce(received("social.knock"), "/notes", true)).toBe(true);
  });
});
