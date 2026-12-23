import { community, create, fromDate } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  memberActions,
  replyActions,
  threadActions,
  threadChanges,
  threadEditOf,
} from "./moderate";

const P = community.Permission;
const R = community.MemberRole;
const NOW = Date.UTC(2026, 11, 23);

const MODERATOR = [P.MODERATE_CONTENT, P.MANAGE_MEMBERS, P.ANNOUNCE, P.REVEAL_AUTHOR];
const ADMIN = [...MODERATOR, P.MANAGE_ROLES];
const OWNER = [...ADMIN, P.TRANSFER_OWNERSHIP];

const as = (role: community.MemberRole, permissions: community.Permission[]) =>
  create(community.CommunitySchema, { viewer: { role, permissions } });
const member = (role: community.MemberRole, timeoutMs?: number) =>
  create(community.MemberSchema, {
    user: { id: "them" },
    role,
    timeoutUntil: timeoutMs === undefined ? undefined : fromDate(new Date(timeoutMs)),
  });
const offered = (c: community.Community, of: community.Member, viewerId = "me") =>
  memberActions(c, of, viewerId, NOW).map((action) =>
    action.kind === "role" ? `role:${R[action.role]}` : action.kind,
  );

describe("the staff's menu on a member", () => {
  it("offers a moderator what they may do to members, and nothing on their equals or above", () => {
    const c = as(R.MODERATOR, MODERATOR);
    expect(offered(c, member(R.MEMBER))).toEqual(["timeout", "remove", "ban"]);
    for (const role of [R.MODERATOR, R.ADMIN, R.OWNER])
      expect(offered(c, member(role))).toEqual([]);
  });

  it("offers roles below the viewer's own", () => {
    const admin = as(R.ADMIN, ADMIN);
    expect(offered(admin, member(R.MEMBER))).toEqual([
      "role:MODERATOR",
      "timeout",
      "remove",
      "ban",
    ]);
    expect(offered(admin, member(R.ADMIN))).toEqual([]);
    expect(offered(as(R.OWNER, OWNER), member(R.ADMIN))).toEqual([
      "role:MEMBER",
      "role:MODERATOR",
      "transfer",
      "timeout",
      "remove",
      "ban",
    ]);
  });

  it("offers nothing on oneself, to a plain member, or before the viewer is known", () => {
    expect(offered(as(R.OWNER, OWNER), member(R.MEMBER), "them")).toEqual([]);
    expect(offered(as(R.MEMBER, [P.POST]), member(R.MEMBER))).toEqual([]);
    expect(memberActions(as(R.OWNER, OWNER), member(R.MEMBER), undefined, NOW)).toEqual([]);
    // The role alone gives nothing: the server's permissions do.
    expect(offered(as(R.OWNER, []), member(R.MEMBER))).toEqual([]);
  });

  it("offers to end a timeout only while it runs", () => {
    const c = as(R.MODERATOR, MODERATOR);
    expect(offered(c, member(R.MEMBER, NOW + 1000))[0]).toBe("clearTimeout");
    expect(offered(c, member(R.MEMBER, NOW - 1000))[0]).toBe("timeout");
  });
});

describe("the menu on a post", () => {
  it("follows what the server says of the viewer and the thread", () => {
    const thread = create(community.ThreadSchema, {
      locked: true,
      pseudonym: { tag: "k3f9" },
      poll: { closed: false },
      viewer: { canModerate: true, canDelete: true },
    });
    expect(threadActions(as(R.MODERATOR, MODERATOR), thread)).toEqual([
      "pin",
      "unlock",
      "announce",
      "closePoll",
      "history",
      "reveal",
      "delete",
    ]);
    const mine = create(community.ThreadSchema, {
      viewer: { mine: true, canEdit: true, canDelete: true },
    });
    expect(threadActions(as(R.MEMBER, [P.POST]), mine)).toEqual(["edit", "delete"]);
    expect(
      threadActions(as(R.MEMBER, [P.POST]), create(community.ThreadSchema, { viewer: {} })),
    ).toEqual([]);
  });

  it("does not offer to announce a thread that waits for review", () => {
    const thread = create(community.ThreadSchema, {
      state: community.PostState.HIDDEN,
      viewer: { canModerate: true },
    });
    expect(threadActions(as(R.MODERATOR, MODERATOR), thread)).toEqual(["pin", "lock", "history"]);
  });

  it("offers an author to close their poll only while they are a member", () => {
    const thread = create(community.ThreadSchema, { poll: {}, viewer: { mine: true } });
    const seen = (status: community.MembershipStatus) =>
      threadActions(create(community.CommunitySchema, { viewer: { status } }), thread);
    expect(seen(community.MembershipStatus.MEMBER)).toEqual(["closePoll"]);
    expect(seen(community.MembershipStatus.NONE)).toEqual([]);
  });

  it("looks up the author of an anonymous reply only", () => {
    const c = as(R.MODERATOR, MODERATOR);
    const viewer = { canDelete: true };
    expect(replyActions(c, create(community.ReplySchema, { viewer }))).toEqual([
      "history",
      "delete",
    ]);
    expect(replyActions(c, create(community.ReplySchema, { viewer, pseudonym: {} }))).toContain(
      "reveal",
    );
  });
});

it("sends only what an edit of a thread changed", () => {
  const before = threadEditOf({ title: "ねこ", body: "本文", tags: ["a", "b"] });
  expect(threadChanges(before, { ...before, title: " ねこ ", tags: "a b" })).toBeUndefined();
  expect(threadChanges(before, { ...before, body: "" })).toEqual({
    title: undefined,
    body: "",
    tags: undefined,
  });
  expect(threadChanges(before, { ...before, tags: "" })?.tags).toEqual({ values: [] });
});
