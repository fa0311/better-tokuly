import { create, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { partyEventUpdate, partyMemberPowers, partyRoomFromSession } from "./party";

const session = (sequence: bigint, positionSeconds: number) =>
  create(video.PartySessionSchema, {
    party: { id: "p", playback: { sequence, positionSeconds, playing: true } },
    self: { id: "me" },
  });

describe("a read of the party", () => {
  it("keeps the newer playback a heartbeat brought while it was on its way", () => {
    // The heartbeat answered with sequence 5 during a reload whose answer was made at sequence 3.
    const held = partyRoomFromSession(session(5n, 42));
    const read = partyRoomFromSession(session(3n, 10), held);
    expect(read.playback).toMatchObject({ sequence: 5n, positionSeconds: 42 });
  });

  it("takes the playback it read when that is the newer one", () => {
    const held = partyRoomFromSession(session(5n, 42));
    const read = partyRoomFromSession(session(6n, 50), held);
    expect(read.playback).toMatchObject({ sequence: 6n, positionSeconds: 50 });
  });
});

describe("a pushed event of the party", () => {
  const room = () =>
    partyRoomFromSession(
      create(video.PartySessionSchema, {
        party: { id: "p", memberCount: 2, playback: { sequence: 4n } },
        self: { id: "me", role: video.PartyRole.HOST },
        members: [
          { id: "me", name: "Me", role: video.PartyRole.HOST },
          { id: "b", name: "Bee", role: video.PartyRole.MEMBER },
        ],
      }),
    );
  const apply = (event: video.VideoEvent["event"], nowMs = 1000) => {
    const update = partyEventUpdate(event, nowMs);
    if (!update) throw new Error("not a party event");
    return update;
  };

  it("adds someone who joined once, however often the update is applied", () => {
    const joined = apply({
      case: "partyMemberJoined",
      value: create(video.PartyMemberSchema, { id: "c", name: "Cee" }),
    });
    const once = joined(room());
    const twice = joined(once);
    expect(twice.members.map((member) => member.id)).toEqual(["me", "b", "c"]);
    expect(twice.notices).toHaveLength(1);
    expect(twice.party.memberCount).toBe(3);
  });

  it("says why the viewer is out when they are the one who left", () => {
    const removed = apply({
      case: "partyMemberLeft",
      value: create(video.PartyMemberLeftSchema, {
        memberId: "me",
        reason: video.PartyLeaveReason.REMOVED,
      }),
    });
    expect(removed(room()).exit).toEqual({ kind: "removed" });
  });

  it("ignores a playback older than the one held", () => {
    const stale = apply({
      case: "partyPlayback",
      value: create(video.PartyPlaybackSchema, { sequence: 3n, positionSeconds: 9 }),
    });
    expect(stale(room()).playback.sequence).toBe(4n);
  });

  it("is nothing for an event that is not the party's", () => {
    expect(partyEventUpdate({ case: undefined }, 0)).toBeUndefined();
  });
});

describe("what a member may do to another", () => {
  const member = (id: string, role: video.PartyRole, isGuest = false) =>
    create(video.PartyMemberSchema, { id, role, isGuest });
  const { HOST, COHOST, MEMBER } = video.PartyRole;

  it("lets the host do everything to a member, and only remove a guest", () => {
    expect(partyMemberPowers(member("h", HOST), member("m", MEMBER))).toEqual({
      toggleCohost: true,
      handOver: true,
      remove: true,
    });
    expect(partyMemberPowers(member("h", HOST), member("g", MEMBER, true))).toEqual({
      toggleCohost: false,
      handOver: false,
      remove: true,
    });
  });

  it("lets a co-host remove plain members only, and nobody act on themselves", () => {
    expect(partyMemberPowers(member("c", COHOST), member("m", MEMBER)).remove).toBe(true);
    expect(partyMemberPowers(member("c", COHOST), member("h", HOST)).remove).toBe(false);
    expect(partyMemberPowers(member("h", HOST), member("h", HOST)).remove).toBe(false);
  });
});
