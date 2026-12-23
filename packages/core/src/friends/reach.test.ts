import { Code, ConnectError } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendRequestRefused } from "./reach";

const refusal = (reason: string) =>
  new ConnectError("no", Code.PermissionDenied, { "x-tokuly-error": reason });

describe("a friend request", () => {
  it("knows the refusal that leaves the QR code and the invite link", () => {
    expect(friendRequestRefused(refusal("FRIEND_REQUESTS_RESTRICTED"))).toBe(true);
    expect(friendRequestRefused(refusal("FRIEND_LIMIT_REACHED"))).toBe(false);
    expect(friendRequestRefused(new Error("offline"))).toBe(false);
  });
});
