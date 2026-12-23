import { Code, ConnectError, create, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { FOLLOW_CARD } from "./follows";
import { friendRequestOffered, friendRequestRefused } from "./reach";

const profile = (data?: Record<string, string>) =>
  create(identity.ProfileSchema, {
    user: { id: "aoi", handle: "aoi" },
    cards: data ? [{ kind: FOLLOW_CARD, data }] : [],
  });

const refusal = (reason: string) =>
  new ConnectError("no", Code.PermissionDenied, { "x-tokuly-error": reason });

describe("a friend request", () => {
  it("is not offered where the server takes no follow either", () => {
    expect(friendRequestOffered(profile({ may_follow: "false" }))).toBe(false);
    expect(friendRequestOffered(profile({ may_follow: "true" }))).toBe(true);
  });

  it("is offered while nothing is known: the server has the last word", () => {
    expect(friendRequestOffered(profile())).toBe(true);
  });

  it("knows the refusal that leaves the QR code and the invite link", () => {
    expect(friendRequestRefused(refusal("FRIEND_REQUESTS_RESTRICTED"))).toBe(true);
    expect(friendRequestRefused(refusal("FRIEND_LIMIT_REACHED"))).toBe(false);
  });
});
