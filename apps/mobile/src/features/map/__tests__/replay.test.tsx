import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, feed, geo, social } from "@tokuly/api";
import { zonedDate } from "@tokuly/core/format";
import { applyFeedEvent, type ReplaySpan, replaySpan } from "@tokuly/core/happenings";
import { noteServerTime } from "@tokuly/core/server/clock";
import { useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { testQueryClient } from "#/testing/query";
import { useActiveSos, useFriendsById } from "../data";
import { clearHappenings } from "../happenings";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { useReplay } from "../replay-store";

const mockJumpTo = jest.fn();
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ id, children }: { id?: string; children?: ReactNode }) =>
    require("react").createElement(View, { testID: id }, children);
  return {
    Map: Stub,
    Camera: React.forwardRef((_props: unknown, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({
        fitBounds: () => undefined,
        easeTo: () => undefined,
        flyTo: () => undefined,
        jumpTo: mockJumpTo,
      }));
      return null;
    }),
    GeoJSONSource: Stub,
    Layer: () => null,
    Marker: Stub,
  };
});
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useFriendsById: jest.fn(),
  useGhostSettings: () => ({ data: undefined }),
  useActiveSos: jest.fn(() => ({ data: undefined })),
}));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], rooms: new Set() }),
}));
const mockList = jest.fn();
const mockRoute = jest.fn();
const mockLook = jest.fn(async () => ({}));
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listHappenings: (request: unknown) => mockList(request),
      getRoute: () => mockRoute(),
      lookAtMap: mockLook,
      listGatherings: async () => ({ gatherings: [] }),
    }),
  }),
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => undefined,
    onForeground: () => () => undefined,
    onWelcome: () => () => undefined,
    start: () => undefined,
  }),
}));

const aoi = create(common.UserSummarySchema, { id: "aoi", handle: "aoi", displayName: "あおい" });
/** A minute ago, so that it is of today whenever this runs but at midnight. */
const at = Date.now() - 60_000;
const posted = create(feed.HappeningSchema, {
  activity: {
    id: "n1",
    kind: "note.posted",
    actor: aoi,
    summary: "渋谷なう",
    path: "/notes/1",
    occurredAt: timestampFromMs(at),
    where: {
      id: "w1",
      point: create(common.LatLngSchema, { lat: 35.66, lng: 139.7 }),
      at: timestampFromMs(at),
    },
  },
});

let queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  clearHappenings();
  useLocations.getState().clear();
  jest.mocked(useFriendsById).mockReturnValue({ aoi: create(social.FriendSchema, { user: aoi }) });
  jest.mocked(useActiveSos).mockReturnValue({ data: undefined } as never);
  mockList.mockResolvedValue({ happenings: [posted], nextPageToken: "" });
  mockRoute.mockResolvedValue({ points: [] });
  useSessionStore.setState({
    state: {
      status: "signedIn",
      me: { user: { id: "me", handle: "me", displayName: "わたし" }, timeZone: "Asia/Tokyo" },
    },
  } as never);
});

const Screen = () => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <QueryClientProvider client={queryClient}>
      <MapScreen />
    </QueryClientProvider>
  </SafeAreaProvider>
);

/** The map with the friend's pin on it, and the replay started from the menu. */
async function replayed() {
  const view = await render(<Screen />);
  await act(() => {
    const { upsert, askSnapshot } = useLocations.getState();
    upsert(
      create(geo.FriendLocationSchema, {
        userId: "aoi",
        position: { lat: 35.66, lng: 139.7 },
        recordedAt: timestampFromMs(Date.now()),
      }),
    );
    // Pins arrive with the next frame, or with the next edit that does not wait.
    askSnapshot();
  });
  expect(screen.getByTestId("friend-pin-aoi")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("map-more"));
  await fireEvent.press(screen.getByTestId("map-replay"));
  return view;
}

const DAY_MS = 24 * 3_600_000;
const zonedDayStart = () =>
  replaySpan(zonedDate(Date.now(), "Asia/Tokyo"), "Asia/Tokyo", Date.now()) as ReplaySpan;
const shown = () => useReplay.getState().replay?.things.map(({ id }) => id);

describe("a day played on the map", () => {
  it("takes the place of now, and gives it back as it was", async () => {
    await replayed();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.queryByTestId("friend-pin-aoi")).toBeNull();
    await waitFor(() => expect(screen.getByTestId("replay-ready")).toBeOnTheScreen());
    expect(shown()).toHaveLength(1);
    // Looking at a day that was is no look at what is new.
    expect(mockLook).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("replay-close"));
    expect(screen.queryByTestId("replay-bar")).toBeNull();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.getByTestId("friend-pin-aoi")).toBeOnTheScreen();
    expect(mockJumpTo).toHaveBeenCalledWith(
      expect.objectContaining({ center: [139.7005, 35.6595], zoom: 11 }),
    );
  });

  it("loses what its author takes back", async () => {
    await replayed();
    await waitFor(() => expect(shown()).toHaveLength(1));
    await act(() =>
      applyFeedEvent(queryClient, "ja", {
        event: { case: "goneWhereId", value: "w1" },
        goneReadNumber: 0n,
      } as never),
    );
    await waitFor(() => expect(shown()).toEqual([]));
    expect(screen.getByTestId("replay-empty")).toBeOnTheScreen();
  });

  it("plays a day that is only the viewer's own way, however late that is read", async () => {
    mockList.mockResolvedValue({ happenings: [], nextPageToken: "" });
    let answer = (_: object) => {};
    mockRoute.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await replayed();
    await waitFor(() => expect(mockList).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.getByTestId("replay-loading")).toBeOnTheScreen();
    const { from } = zonedDayStart();
    await act(async () =>
      answer({
        points: [0, 1].map((step) => ({
          position: { lat: 35.66 + step * 0.001, lng: 139.7 },
          recordedAt: timestampFromMs(from + (step * (Date.now() - from)) / 2),
        })),
      }),
    );
    await waitFor(() => expect(screen.getByTestId("replay-ready")).toBeOnTheScreen());
    expect(useReplay.getState().playing).toBe(true);
    expect(screen.getByTestId("replay-traveller")).toBeOnTheScreen();
  });

  it("opens the server's today on a phone whose clock is a day ahead", async () => {
    noteServerTime(Date.now() - DAY_MS);
    try {
      await replayed();
      expect(useReplay.getState().date).toBe(zonedDate(Date.now() - DAY_MS, "Asia/Tokyo"));
      expect(screen.getByTestId("replay-bar")).toBeOnTheScreen();
      // The phone's own today has not begun.
      expect(screen.getByTestId("replay-next")).toBeDisabled();
    } finally {
      noteServerTime(Date.now());
    }
  });

  it("ends for a friend's SOS", async () => {
    const view = await replayed();
    jest
      .mocked(useActiveSos)
      .mockReturnValue({ data: { friends: [{ id: "s1", user: aoi }] } } as never);
    await view.rerender(<Screen />);
    expect(screen.queryByTestId("replay-bar")).toBeNull();
    expect(screen.getByTestId("friend-pin-aoi")).toBeOnTheScreen();
  });

  it("offers to read a day again that could not be read, under a bar that is whole", async () => {
    let fail = () => {};
    mockList.mockImplementation(
      () =>
        new Promise((_, reject) => {
          fail = () => reject(new Error("down"));
        }),
    );
    await replayed();
    expect(screen.getByTestId("replay-loading")).toBeOnTheScreen();
    expect(screen.getByTestId("replay-play")).toBeDisabled();
    await act(() => fail());
    await waitFor(() => expect(screen.getByTestId("replay-failed")).toBeOnTheScreen());
    mockList.mockResolvedValue({ happenings: [], nextPageToken: "" });
    await fireEvent.press(screen.getByTestId("replay-play"));
    await waitFor(() => expect(screen.getByTestId("replay-empty")).toBeOnTheScreen());
  });

  it("opens from its address, on today", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValueOnce({ panel: "replay" });
    await render(<Screen />);
    expect(useReplay.getState().date).toBe(zonedDate(Date.now(), "Asia/Tokyo"));
    expect(screen.getByTestId("replay-bar")).toBeOnTheScreen();
  });
});
