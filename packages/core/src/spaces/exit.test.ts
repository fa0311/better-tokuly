import { create } from "@bufbuild/protobuf";
import { Code, ConnectError, spaces } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { exitReasonOf, refusedFor, whyOutsideGroupRoom, whyOutsideSpace } from "./exit";

const room = (state: spaces.SpaceState, inside: boolean) =>
  create(spaces.SpaceSchema, { id: "s1", state, viewer: { inside } });

describe("exitReasonOf", () => {
  it("says the server's reason in the apps' words", () => {
    expect(exitReasonOf(spaces.SpaceLeaveReason.BANNED)).toBe("banned");
    expect(exitReasonOf(spaces.SpaceLeaveReason.DISCONNECTED)).toBe("lost");
    expect(exitReasonOf(spaces.SpaceLeaveReason.LEFT)).toBe("elsewhere");
  });
});

describe("whyOutsideSpace", () => {
  it("is still inside a live room", () => {
    expect(whyOutsideSpace(room(spaces.SpaceState.LIVE, true), true)).toBeNull();
  });

  it("is outside a room that is gone or over", () => {
    expect(whyOutsideSpace(undefined, false)).toBe("removed");
    expect(whyOutsideSpace(room(spaces.SpaceState.ENDED, true), false)).toBe("ended");
  });

  it("is removed only when a moderator cut the connection", () => {
    expect(whyOutsideSpace(room(spaces.SpaceState.LIVE, false), true)).toBe("removed");
    expect(whyOutsideSpace(room(spaces.SpaceState.LIVE, false), false)).toBeNull();
  });
});

describe("whyOutsideGroupRoom", () => {
  it("is outside where the group is not theirs any more, and where a moderator closed its room", () => {
    const room = create(spaces.GroupRoomSchema, { groupId: "g1" });
    expect(whyOutsideGroupRoom(room)).toBeNull();
    expect(whyOutsideGroupRoom({ ...room, closed: true })).toBe("closed");
    expect(whyOutsideGroupRoom(undefined)).toBe("closed");
  });
});

describe("refusedFor", () => {
  const refused = (code: Code, reason: string) =>
    new ConnectError("no", code, new Headers({ "x-tokuly-error": reason }));

  it("is why the person is outside when entering is refused for good, and nothing otherwise", () => {
    expect(refusedFor("hangout", refused(Code.NotFound, "GROUP_NOT_FOUND"))).toBe("closed");
    expect(refusedFor("hangout", refused(Code.FailedPrecondition, "GROUP_ROOM_CLOSED"))).toBe(
      "closed",
    );
    expect(refusedFor("space", refused(Code.PermissionDenied, "BANNED_FROM_SPACE"))).toBe(
      "removed",
    );
    expect(refusedFor("space", refused(Code.ResourceExhausted, "SPACE_FULL"))).toBeNull();
    expect(refusedFor("hangout", new Error("offline"))).toBeNull();
  });
});
