import { act, renderHook } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import { useReactions } from "../happenings/reactions";

const mockPending = jest.fn();
const mockAck = jest.fn(async (_request: { reactionIds: string[] }) => ({}));
jest.mock("../data", () => ({
  interactionClient: () => ({
    listPendingMapReactions: async () => ({ reactions: mockPending() }),
    ackMapReactions: mockAck,
  }),
}));
let mockFrame: (frame: unknown) => void = () => undefined;
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: typeof mockFrame) => {
      mockFrame = listener;
      return () => undefined;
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
const arrives = (id: string) =>
  mockFrame({
    topic: "",
    body: { case: "social", value: { event: { case: "mapReaction", value: thrown(id) } } },
  });

const play = jest.fn();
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
      ({ watched }: { watched: boolean }) => useReactions("me", watched, play),
      { initialProps: { watched: true } },
    );
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(play.mock.calls.map(([reaction]) => reaction.id)).toEqual(["1", "2"]);
    expect(mockAck).toHaveBeenCalledWith({ reactionIds: ["1", "2"] });
    // The server has not heard yet: the next look at the map does not play them again.
    await rerender({ watched: false });
    await rerender({ watched: true });
    await act(() => jest.advanceTimersByTimeAsync(5_000));
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("plays one as it arrives, and leaves what arrives unseen for the next look", async () => {
    const { rerender } = await renderHook(
      ({ watched }: { watched: boolean }) => useReactions("me", watched, play),
      { initialProps: { watched: true } },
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
});
