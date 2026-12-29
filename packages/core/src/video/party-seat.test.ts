import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { Code, ConnectError, create, video } from "@tokuly/api";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { TopicFrame } from "../query";
import { PARTY_HEARTBEAT_MS, type PartyRoomState, partyRoomKey } from "./party";
import { PartySeat } from "./party-seat";

const TOPIC = "party:p";
const session = (sequence = 1n) =>
  create(video.PartySessionSchema, {
    party: { id: "p", memberCount: 1, playback: { sequence, positionSeconds: Number(sequence) } },
    self: { id: "me", name: "Me" },
    members: [{ id: "me", name: "Me" }],
    realtimeTopic: TOPIC,
  });

/** The connection of an app, and what the server does to it. */
function connection() {
  const frames = new Set<(frame: TopicFrame) => void>();
  let topic: { onSubscribed(): void; onRevoked(reason: string): void } | undefined;
  return {
    onFrame(listener: (frame: TopicFrame) => void) {
      frames.add(listener);
      return () => void frames.delete(listener);
    },
    subscribe(_: string, options: NonNullable<typeof topic>) {
      topic = options;
      return {
        release: () => {
          topic = undefined;
        },
      };
    },
    start: vi.fn(),
    push: (event: video.VideoEvent["event"], of = TOPIC) => {
      for (const listener of frames)
        listener({
          topic: of,
          body: { case: "video", value: create(video.VideoEventSchema, { event } as never) },
        });
    },
    comesBack: () => topic?.onSubscribed(),
    revoke: (reason: string) => topic?.onRevoked(reason),
    get followed() {
      return topic !== undefined && frames.size === 1;
    },
  };
}

const service = {
  getParty: vi.fn(),
  heartbeatParty: vi.fn(),
  leaveParty: vi.fn(),
  sendPartyMessage: vi.fn(),
  setPartyPlayback: vi.fn(),
};
let queryClient: QueryClient;
let unwatch: () => void;
let seat: PartySeat;
const room = () => queryClient.getQueryData<PartyRoomState>(partyRoomKey("p")) as PartyRoomState;

beforeEach(() => {
  vi.useFakeTimers();
  vi.resetAllMocks();
  service.leaveParty.mockResolvedValue({});
  service.getParty.mockResolvedValue({ session: session(2n) });
  queryClient = new QueryClient();
  seat = new PartySeat({ queryClient, client: () => service as never, session: session() });
  unwatch = new QueryObserver(queryClient, seat.query()).subscribe(() => {});
});
afterEach(() => {
  unwatch();
  queryClient.clear();
  vi.useRealTimers();
});

it("starts from what joining answered, and reads the party when its topic is in effect, each time", async () => {
  const its = connection();
  seat.follow(its);
  expect(its.start).toHaveBeenCalled();
  expect(room().playback.sequence).toBe(1n);
  expect(service.getParty).not.toHaveBeenCalled();
  its.comesBack();
  await vi.waitFor(() => expect(room().playback.sequence).toBe(2n));
  its.comesBack();
  await vi.waitFor(() => expect(service.getParty).toHaveBeenCalledTimes(2));
});

it("keeps a message pushed while the party is being read", async () => {
  const its = connection();
  seat.follow(its);
  its.comesBack();
  its.push({
    case: "partyMessage",
    value: create(video.PartyMessageSchema, { id: "m", text: "hi" }),
  });
  its.push(
    { case: "partyMessage", value: create(video.PartyMessageSchema, { id: "x", text: "no" }) },
    "party:another",
  );
  await vi.waitFor(() => expect(room().playback.sequence).toBe(2n));
  expect(room().messages.map(({ id }) => id)).toEqual(["m"]);
});

it("holds the seat with a beat every twenty seconds, until it is no longer followed", async () => {
  service.heartbeatParty.mockResolvedValue({
    playback: create(video.PartyPlaybackSchema, { sequence: 7n }),
    memberCount: 4,
  });
  const its = connection();
  const stop = seat.follow(its);
  await vi.advanceTimersByTimeAsync(PARTY_HEARTBEAT_MS);
  expect(service.heartbeatParty).toHaveBeenCalledWith({ partyId: "p", guestToken: "" });
  expect(room().playback.sequence).toBe(7n);
  expect(room().party.memberCount).toBe(4);
  stop();
  expect(its.followed).toBe(false);
  await vi.advanceTimersByTimeAsync(3 * PARTY_HEARTBEAT_MS);
  expect(service.heartbeatParty).toHaveBeenCalledTimes(1);
});

it("a beat that fails with the network changes nothing", async () => {
  service.heartbeatParty.mockRejectedValue(new ConnectError("away", Code.Unavailable));
  seat.follow(connection());
  await vi.advanceTimersByTimeAsync(PARTY_HEARTBEAT_MS);
  expect(room().exit).toBeUndefined();
});

it("says why the room is over when its topic is taken away", () => {
  const its = connection();
  seat.follow(its);
  its.revoke("NOT_ALLOWED");
  expect(room().exit).toEqual({ kind: "removed" });
});

it("leaving says so at once, whatever the server answers", async () => {
  service.leaveParty.mockRejectedValue(new ConnectError("gone", Code.NotFound));
  const left = seat.leave();
  expect(room().exit).toEqual({ kind: "left" });
  await left;
  expect(service.leaveParty).toHaveBeenCalledWith({ partyId: "p", guestToken: "" });
});
