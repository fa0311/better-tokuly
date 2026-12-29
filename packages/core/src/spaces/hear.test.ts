import { QueryClient } from "@tanstack/query-core";
import { chat, create, spaces } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import type { TopicFrame } from "../query";
import { Bursts } from "./bursts";
import { FollowedRooms } from "./followed";
import { hearRooms } from "./hear";

type Event = spaces.SpacesEvent["event"];

function hearing(at: { kind: string; id: string; mayTalk?: boolean } | null) {
  const listeners = new Set<(frame: TopicFrame) => void>();
  const told = {
    active: () => at,
    burst: vi.fn(),
    roleChanged: vi.fn(),
    outOfSpace: vi.fn(),
    outOfHangout: vi.fn(),
    muted: vi.fn(),
    invited: vi.fn(),
  };
  const push = (body: TopicFrame["body"]) => {
    for (const listener of [...listeners]) listener({ topic: "", body });
  };
  const stop = hearRooms(
    new QueryClient(),
    {
      connectionStatus: "connected",
      onFrame(listener: (frame: TopicFrame) => void) {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
      isSubscribed: () => false,
      start: () => {},
    },
    "me",
    told,
  );
  return {
    ...told,
    stop,
    listening: () => listeners.size,
    space: (event: Event) =>
      push({ case: "spaces", value: create(spaces.SpacesEventSchema, { event }) }),
    removed: (reason: chat.ConversationRemovalReason) =>
      push({
        case: "chat",
        value: create(chat.ChatEventSchema, {
          event: { case: "conversationRemoved", value: { conversationId: "g", reason } },
        }),
      }),
  };
}

const role = (spaceId: string, its: spaces.SpaceRole): Event => ({
  case: "participantUpdated",
  value: create(spaces.SpaceParticipantUpdatedSchema, {
    spaceId,
    participant: { user: { id: "me" }, role: its },
  }),
});
const outside = (groupId: string, inside = false): Event => ({
  case: "groupRoomPresence",
  value: create(spaces.GroupRoomPresenceSchema, { groupId, user: { id: "me" }, inside }),
});

describe("what the server decided about the person", () => {
  it("a role is told once it changes whether they may talk here", () => {
    const told = hearing({ kind: "space", id: "s", mayTalk: false });
    told.space(role("s", spaces.SpaceRole.LISTENER));
    expect(told.roleChanged).not.toHaveBeenCalled();
    told.space(role("s", spaces.SpaceRole.SPEAKER));
    expect(told.roleChanged).toHaveBeenCalledWith("s", spaces.SpaceRole.SPEAKER);
  });

  it("out of a hangout: the connection was given up, or they went into another room elsewhere", () => {
    const told = hearing({ kind: "hangout", id: "g" });
    told.space(outside("g"));
    expect(told.outOfHangout).toHaveBeenLastCalledWith("g", "lost");
    told.space(role("another", spaces.SpaceRole.LISTENER));
    told.space(outside("g"));
    expect(told.outOfHangout).toHaveBeenLastCalledWith("g", "elsewhere");
  });

  it("a group they are out of closes its room; one hidden from the talks does not", () => {
    const told = hearing({ kind: "hangout", id: "g" });
    told.removed(chat.ConversationRemovalReason.HIDDEN);
    expect(told.outOfHangout).not.toHaveBeenCalled();
    told.removed(chat.ConversationRemovalReason.UNSPECIFIED);
    expect(told.outOfHangout).toHaveBeenCalledWith("g", "closed");
  });

  it("a room that is over puts them outside, and a mute of their own says nothing", () => {
    const told = hearing({ kind: "space", id: "s" });
    const muted = (mutedById: string): Event => ({
      case: "speakerMuted",
      value: create(spaces.SpeakerMutedSchema, { spaceId: "s", userId: "me", mutedById }),
    });
    told.space(muted("me"));
    expect(told.muted).not.toHaveBeenCalled();
    told.space(muted("host"));
    expect(told.muted).toHaveBeenCalledTimes(1);
    told.space({
      case: "spaceUpdated",
      value: create(spaces.SpaceUpdatedSchema, {
        space: { id: "s", state: spaces.SpaceState.ENDED },
      }),
    });
    expect(told.outOfSpace).toHaveBeenCalledWith("s", "ended");
    told.stop();
    expect(told.listening()).toBe(0);
  });
});

describe("a followed room", () => {
  it("is subscribed once, and let go with its last follower", async () => {
    const release = vi.fn();
    const subscribe = vi.fn((_topic: string) => ({ release }));
    const rooms = new FollowedRooms(() => ({ onFrame: () => () => {}, subscribe, start() {} }));
    const queryClient = new QueryClient();
    const screen = rooms.follow(queryClient, "s");
    const session = rooms.follow(queryClient, "s");
    expect(subscribe).toHaveBeenCalledTimes(1);
    screen();
    screen();
    await Promise.resolve();
    expect(release).not.toHaveBeenCalled();
    session();
    const back = rooms.follow(queryClient, "s");
    await Promise.resolve();
    expect(release).not.toHaveBeenCalled();
    back();
    await Promise.resolve();
    expect(release).toHaveBeenCalledTimes(1);
  });
});

describe("emoji bursts", () => {
  it("draw one's own once and everybody else's as it arrives", () => {
    const bursts = new Bursts(() => "mine");
    const drawn = vi.fn();
    const stop = bursts.listen(drawn);
    const nonce = bursts.newNonce();
    bursts.heard({ spaceId: "s", emoji: "🎉", nonce });
    expect(drawn).not.toHaveBeenCalled();
    bursts.heard({ spaceId: "s", emoji: "🎉", nonce: "theirs" });
    expect(drawn).toHaveBeenCalledWith({ spaceId: "s", emoji: "🎉" });
    stop();
    bursts.show({ spaceId: "s", emoji: "🎉" });
    expect(drawn).toHaveBeenCalledTimes(1);
  });
});
