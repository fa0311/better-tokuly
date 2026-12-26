import { community } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { CATEGORY_KEYS } from "./categories";
import {
  assignableRoles,
  CATEGORIES,
  canRead,
  checkInOpen,
  eventHref,
  eventPhase,
  handleOfPath,
  inviteCodeOf,
  isFollowable,
  parseTags,
  placesLeft,
  safeColor,
  splitMentions,
  threadHref,
  uniqueById,
} from "./model";

const R = community.MemberRole;
const at = (ms: number) => ({ seconds: BigInt(ms / 1000), nanos: 0 }) as never;

describe("CATEGORIES", () => {
  it("names every category the address may carry, in the same order", () => {
    expect(CATEGORIES.map((category) => category.key)).toEqual([...CATEGORY_KEYS]);
  });
});

describe("inviteCodeOf", () => {
  it("takes a bare code or a link", () => {
    expect(inviteCodeOf(" UwVvf0F6yd ")).toBe("UwVvf0F6yd");
    expect(inviteCodeOf("https://tokuly.example/join/UwVvf0F6yd")).toBe("UwVvf0F6yd");
    expect(inviteCodeOf("https://tokuly.example/c/join/UwVvf0F6yd?x=1")).toBe("UwVvf0F6yd");
  });
});

describe("handleOfPath", () => {
  it("reads the community of a thread or an event off the path the server gives it", () => {
    expect(handleOfPath("/g/neko/t/bXou6FpLkfK")).toBe("neko");
    expect(handleOfPath("/g/neko/events/0199-ab?comment=1")).toBe("neko");
    expect(handleOfPath(threadHref("neko", "a"))).toBe("neko");
    expect(handleOfPath(eventHref("neko", "a"))).toBe("neko");
  });
  it("takes a video channel for no community", () => {
    expect(handleOfPath("/c/neko")).toBe("");
    expect(handleOfPath("")).toBe("");
  });
});

describe("assignableRoles", () => {
  it("lets the owner appoint admins and moderators", () => {
    expect(assignableRoles(R.OWNER, R.MEMBER)).toEqual([R.MODERATOR, R.ADMIN]);
    expect(assignableRoles(R.OWNER, R.ADMIN)).toEqual([R.MEMBER, R.MODERATOR]);
  });
  it("lets admins appoint and dismiss moderators only", () => {
    expect(assignableRoles(R.ADMIN, R.MEMBER)).toEqual([R.MODERATOR]);
    expect(assignableRoles(R.ADMIN, R.MODERATOR)).toEqual([R.MEMBER]);
    expect(assignableRoles(R.ADMIN, R.ADMIN)).toEqual([]);
    expect(assignableRoles(R.MODERATOR, R.MEMBER)).toEqual([]);
  });
});

describe("posts", () => {
  it("normalizes tags", () => {
    expect(parseTags("#Neko, 犬　＃neko  bird", 5)).toEqual(["neko", "犬", "bird"]);
    expect(parseTags("a b c", 2)).toEqual(["a", "b"]);
  });
  it("links only the mentions the server recognised", () => {
    expect(splitMentions("hi @aoi and @nobody!", [{ handle: "aoi" }])).toEqual([
      { text: "hi " },
      { text: "@aoi", handle: "aoi" },
      { text: " and @nobody!" },
    ]);
    expect(splitMentions("plain", [])).toEqual([{ text: "plain" }]);
  });
  it("drops threads a moving hot list repeats", () => {
    expect(uniqueById([{ id: "a" }, { id: "b" }, { id: "a" }])).toEqual([{ id: "a" }, { id: "b" }]);
  });
  it("only lets colours into styles", () => {
    expect(safeColor("#12abEF")).toBe("#12abEF");
    expect(safeColor("red; background:url(x)")).toBeUndefined();
  });
});

describe("events", () => {
  const event = { startsAt: at(10 * 3_600_000), endsAt: at(12 * 3_600_000), cancelled: false };
  it("knows the phase", () => {
    expect(eventPhase(event, 9 * 3_600_000)).toBe("upcoming");
    expect(eventPhase(event, 11 * 3_600_000)).toBe("running");
    expect(eventPhase(event, 13 * 3_600_000)).toBe("over");
  });
  it("opens check-in an hour before and closes it six hours after", () => {
    expect(checkInOpen(event, 8.5 * 3_600_000)).toBe(false);
    expect(checkInOpen(event, 9.5 * 3_600_000)).toBe(true);
    expect(checkInOpen(event, 17.5 * 3_600_000)).toBe(true);
    expect(checkInOpen(event, 18.5 * 3_600_000)).toBe(false);
    expect(checkInOpen({ ...event, cancelled: true }, 11 * 3_600_000)).toBe(false);
  });
  it("counts the places left", () => {
    expect(placesLeft({ capacity: 0, goingCount: 9 })).toBeUndefined();
    expect(placesLeft({ capacity: 3, goingCount: 1 })).toBe(2);
    expect(placesLeft({ capacity: 3, goingCount: 5 })).toBe(0);
  });
});

describe("canRead", () => {
  const V = community.CommunityVisibility;
  const S = community.MembershipStatus;
  const of = (visibility: community.CommunityVisibility, status = S.NONE) =>
    ({ visibility, viewer: { status } }) as unknown as community.Community;
  it("opens public communities to everyone and closed ones to members", () => {
    expect(canRead(of(V.PUBLIC))).toBe(true);
    expect(canRead(of(V.RESTRICTED))).toBe(false);
    expect(canRead(of(V.HIDDEN, S.MEMBER))).toBe(true);
    expect(canRead(of(V.RESTRICTED, S.REQUESTED), ["staff"])).toBe(false);
  });
  it("lets site moderators and admins read every community", () => {
    expect(canRead(of(V.RESTRICTED), ["moderator"])).toBe(true);
    expect(canRead(of(V.HIDDEN), ["admin"])).toBe(true);
    expect(canRead(undefined, ["admin"])).toBe(false);
  });
  it("lets only a public community and its members follow what happens", () => {
    expect(isFollowable(of(V.PUBLIC))).toBe(true);
    expect(isFollowable(of(V.HIDDEN, S.MEMBER))).toBe(true);
    expect(isFollowable(of(V.RESTRICTED))).toBe(false);
    expect(isFollowable(undefined)).toBe(false);
  });
});
