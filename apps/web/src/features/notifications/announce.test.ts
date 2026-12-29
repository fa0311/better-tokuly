import { create } from "@bufbuild/protobuf";
import { notify } from "@tokuly/api";
import { SAID_AS_NEWS, SAID_WITH_EFFECTS } from "@tokuly/core/map";
import { saysItself } from "@tokuly/core/notifications/said-here";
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

  it("leaves what the open page says itself to it, and tells it elsewhere", () => {
    const off = saysItself(["social.knock"]);
    expect(shouldAnnounce(received("social.knock"), "/map", true)).toBe(false);
    expect(shouldAnnounce(received("social.friends_bumped"), "/map", true)).toBe(true);
    off();
    expect(shouldAnnounce(received("social.knock"), "/notes", true)).toBe(true);
  });

  it("is silent for everything the open map says, and for nothing else of the map", () => {
    const off = saysItself([...SAID_WITH_EFFECTS, ...SAID_AS_NEWS]);
    const announced = (kind: string) => shouldAnnounce(received(kind), "/map", true);
    const said = ["social.map_reaction", "social.knock", "social.buzz", "live.gift"];
    const news = ["geo.trip_arrived", "geo.place_alert", "geo.sos", "geo.sos_resolved"];
    expect([...said, ...news].filter(announced)).toEqual([]);
    // The map plays these without a word, or knows nothing of them.
    const left = ["social.friends_bumped", "geo.trip_started", "geo.drop", "geo.checkin_tagged"];
    expect(left.filter(announced)).toEqual(left);
    off();
    expect([...said, ...news].every(announced)).toBe(true);
  });
});
