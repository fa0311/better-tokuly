import { create } from "@bufbuild/protobuf";
import { notify } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { SAID_AS_NEWS, SAID_WITH_EFFECTS } from "../map";
import { announcementId, announcements, shouldAnnounce } from "./announce";
import { SAID_BY, saysItself } from "./said-here";

const received = (kind: string, more: Partial<{ silent: boolean; read: boolean }> = {}) =>
  create(notify.NotificationReceivedSchema, {
    silent: more.silent ?? false,
    notification: { id: "n1", kind, read: more.read ?? false },
  });

describe("a toast for a new notification", () => {
  it("announces what arrives while someone is looking, away from the inbox", () => {
    expect(shouldAnnounce(received("chat.message"), { path: "/map", looking: true })).toBe(true);
    expect(
      shouldAnnounce(received("chat.message"), { path: "/notifications/", looking: true }),
    ).toBe(false);
    expect(shouldAnnounce(received("chat.message"), { path: "/map", looking: false })).toBe(false);
    expect(
      shouldAnnounce(received("chat.message", { silent: true }), { path: "/map", looking: true }),
    ).toBe(false);
    expect(
      shouldAnnounce(received("chat.message", { read: true }), { path: "/map", looking: true }),
    ).toBe(false);
  });

  it("leaves what an area says from an event of its own to it, for as long as it listens", () => {
    const announced = (kind: string) =>
      shouldAnnounce(received(kind), { path: "/map", looking: true });
    const byArea = Object.values(SAID_BY).flat();
    const offs = Object.values(SAID_BY).map(saysItself);
    expect(byArea.filter(announced)).toEqual([]);
    // Of the same areas, and said by nobody else.
    const left = ["quest.season", "school.class_soon", "moments.reaction", "plans.friend_free"];
    expect(left.filter(announced)).toEqual(left);
    for (const off of offs) off();
    expect(byArea.filter(announced)).toEqual(byArea);
  });

  it("leaves what the open page says itself to it, and tells it elsewhere", () => {
    const off = saysItself(["social.knock"]);
    expect(shouldAnnounce(received("social.knock"), { path: "/map", looking: true })).toBe(false);
    expect(shouldAnnounce(received("social.friends_bumped"), { path: "/map", looking: true })).toBe(
      true,
    );
    off();
    expect(shouldAnnounce(received("social.knock"), { path: "/notes", looking: true })).toBe(true);
  });

  it("is silent for everything the open map says, and for nothing else of the map", () => {
    const off = saysItself([...SAID_WITH_EFFECTS, ...SAID_AS_NEWS]);
    const announced = (kind: string) =>
      shouldAnnounce(received(kind), { path: "/map", looking: true });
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

describe("the toasts that stand", () => {
  it("go when their entry is read or taken back, and a request's when it is answered", () => {
    const dismiss = vi.fn();
    const { noteAnnounced, dismissAnnounced, requestAnswered } = announcements(dismiss);
    noteAnnounced({ id: "n1", collapseKey: "social.friend_request:aoi" });
    requestAnswered("follow", "aoi");
    requestAnswered("friend", "ren");
    expect(dismiss).not.toHaveBeenCalled();
    requestAnswered("friend", "aoi");
    requestAnswered("friend", "aoi");
    expect(dismiss.mock.calls).toEqual([[announcementId("n1")]]);
    dismissAnnounced(["n2", "n3"]);
    expect(dismiss).toHaveBeenLastCalledWith(announcementId("n3"));
  });
});
