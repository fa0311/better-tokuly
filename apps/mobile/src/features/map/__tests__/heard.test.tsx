import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import type { MapEffect } from "@tokuly/core/map";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import type { ReactNode } from "react";
import { Vibration } from "react-native";
import { testQueryClient } from "#/testing/query";
import { emitEffect } from "../effects";
import { useHeard } from "../heard";

const mockPending = jest.fn();
const mockAck = jest.fn(async (_request: { reactionIds: string[] }) => ({}));
jest.mock("../data", () => ({
  interactionClient: () => ({
    listPendingMapReactions: async () => ({ reactions: mockPending() }),
    ackMapReactions: mockAck,
  }),
}));
const mockStamp = jest.fn();
jest.mock("#/features/stamps/data", () => ({ storeClient: () => ({ getStamp: mockStamp }) }));
const mockSaid = jest.fn();
jest.mock("#/lib/say", () => ({
  say: (_table: unknown, line: string, values: unknown) => mockSaid(line, values),
}));
jest.mock("#/features/settings/preferences", () => ({
  ...jest.requireActual("#/features/settings/preferences"),
  useVibrate: () => (pattern: number[]) => require("react-native").Vibration.vibrate(pattern),
}));
const mockListeners = new Set<(frame: unknown) => void>();
const mockFrame = (frame: unknown) => {
  for (const listener of mockListeners) listener(frame);
};
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: unknown) => void) => {
      mockListeners.add(listener);
      return () => mockListeners.delete(listener);
    },
  }),
}));

const thrown = (id: string) =>
  create(social.MapReactionSchema, {
    id,
    kind: social.MapReactionKind.HEARTS,
    intensity: 1,
    from: { id: "aoi", handle: "aoi", displayName: "あおい" },
  });
const pushed = (event: social.SocialEvent["event"]) =>
  mockFrame({ topic: "", body: { case: "social", value: { event } } });
const arrives = (id: string) => pushed({ case: "mapReaction", value: thrown(id) });
const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };

const play = jest.fn<void, [MapEffect]>();
const signedIn = () => {
  const client = testQueryClient();
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};
const playedKinds = () => play.mock.calls.map(([{ kind }]) => kind);
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockPending.mockReturnValue([]);
});
afterEach(() => jest.useRealTimers());

describe("reactions thrown at me", () => {
  it("plays what arrived while the app was closed, once, and tells the server", async () => {
    mockPending.mockReturnValue([thrown("1"), thrown("2")]);
    const { rerender } = await renderHook(
      ({ watched }: { watched: boolean }) => useHeard("me", watched, play),
      { initialProps: { watched: true }, wrapper: signedIn() },
    );
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(
      play.mock.calls.map(([effect]) => effect.kind === "reaction" && effect.reaction.id),
    ).toEqual(["1", "2"]);
    expect(mockAck).toHaveBeenCalledWith({ reactionIds: ["1", "2"] });
    // The server has not heard yet: the next look at the map does not play them again.
    await rerender({ watched: false });
    await rerender({ watched: true });
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("plays one as it arrives, and leaves what arrives unseen for the next look", async () => {
    const { rerender } = await renderHook(
      ({ watched }: { watched: boolean }) => useHeard("me", watched, play),
      { initialProps: { watched: true }, wrapper: signedIn() },
    );
    await act(async () => arrives("3"));
    await act(async () => arrives("3"));
    expect(play).toHaveBeenCalledTimes(1);
    expect(mockAck).toHaveBeenCalledWith({ reactionIds: ["3"] });
    await rerender({ watched: false });
    mockAck.mockClear();
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(mockAck).not.toHaveBeenCalled();
  });

  const stampArrives = (id: string) => {
    const kind = social.MapReactionKind.STAMP;
    const value = create(social.MapReactionSchema, { id, kind, stamp: { id: "s" }, from: aoi });
    pushed({ case: "mapReaction", value });
  };

  it("calls a stamp by its name, which the reaction does not bring", async () => {
    mockStamp.mockResolvedValue({ stamp: { stampRef: { id: "s", name: "ねこ" } } });
    await renderHook(() => useHeard("me", true, play), { wrapper: signedIn() });
    await act(async () => stampArrives("5"));
    await act(() => jest.advanceTimersByTimeAsync(10));
    expect(JSON.stringify(mockSaid.mock.calls)).toContain("ねこ");
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("leaves a stamp for the next look where the map is left before its name is there", async () => {
    mockStamp.mockReturnValue(new Promise(() => undefined));
    const { rerender } = await renderHook(
      ({ watched }: { watched: boolean }) => useHeard("me", watched, play),
      { initialProps: { watched: true }, wrapper: signedIn() },
    );
    await act(async () => stampArrives("6"));
    await rerender({ watched: false });
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(play).not.toHaveBeenCalled();
    expect(mockAck).not.toHaveBeenCalled();
  });

  it("is what says these kinds only while the map is looked at", async () => {
    const { rerender } = await renderHook(
      ({ watched }: { watched: boolean }) => useHeard("me", watched, play),
      { initialProps: { watched: true }, wrapper: signedIn() },
    );
    expect(isSaidHere("social.knock")).toBe(true);
    await rerender({ watched: false });
    expect(isSaidHere("social.knock")).toBe(false);
  });
});

describe("what friends do while the map is looked at", () => {
  const vibrate = jest.spyOn(Vibration, "vibrate").mockImplementation(() => undefined);

  it("plays and says a knock and a buzz, and a buzz is felt", async () => {
    await renderHook(() => useHeard("me", true, play), { wrapper: signedIn() });
    const knock = create(social.KnockEventSchema, { from: aoi, count: 3 });
    await act(async () => pushed({ case: "knock", value: knock }));
    expect(vibrate).not.toHaveBeenCalled();
    const buzz = create(social.BuzzEventSchema, { from: aoi });
    await act(async () => pushed({ case: "buzz", value: buzz }));
    expect(playedKinds()).toEqual(["knock", "buzz"]);
    expect(mockSaid.mock.calls).toEqual([
      ["reactions.knocked", { name: "あおい", count: 3 }],
      ["reactions.buzzed", { name: "あおい" }],
    ]);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it("plays one's own bump once, though the call and the push both tell it", async () => {
    await renderHook(() => useHeard("me", true, play), { wrapper: signedIn() });
    const bump = create(social.BumpSchema, { id: "b", participants: [{ id: "me" }, aoi] });
    await act(async () => pushed({ case: "bump", value: bump }));
    await act(async () => {
      emitEffect({
        kind: "bump",
        id: "b",
        with: bump.participants[1]!,
        pairCount: 1,
        placeName: "",
      });
    });
    expect(playedKinds()).toEqual(["bump"]);
  });

  it("leaves it to who asked while the map is out of sight", async () => {
    await renderHook(() => useHeard("me", false, play), { wrapper: signedIn() });
    expect(emitEffect({ kind: "celebrate" })).toBe(false);
    expect(play).not.toHaveBeenCalled();
  });
});
