import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, feed, social } from "@tokuly/api";
import { applyFeedEvent } from "@tokuly/core/happenings";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { testQueryClient } from "#/testing/query";
import { useActiveSos, useFriendsById } from "../data";
import { clearHappenings, useHappenings } from "../happenings";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { useSharing } from "../sharing";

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
        jumpTo: () => undefined,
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
  useLocalSearchParams: () => ({}),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useFriendsById: jest.fn(),
  useGhostSettings: () => ({ data: undefined }),
  useActiveSos: jest.fn(),
}));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], rooms: new Set() }),
}));
const mockList = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listHappenings: (request: unknown) => mockList(request),
      lookAtMap: async () => ({}),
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

/** The middle of the map as it opens. */
const HERE = { lat: 35.6595, lng: 139.7006 };
const DAY_MS = 24 * 3_600_000;
const aoi = create(common.UserSummarySchema, { id: "aoi", handle: "aoi", displayName: "あおい" });
const then = Date.now() - 5 * DAY_MS;
const posted = create(feed.HappeningSchema, {
  activity: {
    id: "n1",
    kind: "note.posted",
    actor: aoi,
    summary: "ここのラーメン",
    subject: { type: common.SubjectType.NOTE, id: "note-1" },
    path: "/notes/1",
    occurredAt: timestampFromMs(then),
    where: {
      id: "w1",
      point: create(common.LatLngSchema, HERE),
      at: timestampFromMs(then),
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
  useSessionStore.setState({
    state: {
      status: "signedIn",
      me: { user: { id: "me", handle: "me", displayName: "わたし" }, timeZone: "Asia/Tokyo" },
    },
  } as never);
});

// What was read here is held for a day.
afterEach(() => queryClient.clear());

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

/** The map of somebody who stands on the spot, and shares that (or does not). */
async function standingThere(choice: "on" | "off") {
  await render(<Screen />);
  await fireEvent(screen.getByTestId("map-screen"), "layout", {
    nativeEvent: { layout: { width: 390, height: 844 } },
  });
  await act(async () => {
    useLocations.setState({ own: { ...HERE, recordedAt: Date.now() } as never });
    useSharing.setState({
      userId: "me",
      loaded: true,
      choice,
      access: { servicesEnabled: true, foreground: "granted", background: "denied" } as never,
      delivery: { acceptedAt: Date.now(), at: HERE, missed: 0 },
    });
  });
}

const card = () => screen.findByTestId("happening-echo", {}, { timeout: 5_000 });

describe("an echo on the map", () => {
  it("shows what was posted here, with whose it is and how long ago, and opens its card", async () => {
    await standingThere("on");
    expect(await card()).toHaveAccessibleName("あおい 5日前 ここのラーメン");
    expect(useHappenings.getState().echoDrawn).toContain("n1");
    // The last look before it shows is at the one thing.
    expect(mockList).toHaveBeenLastCalledWith({ whereId: "w1" });
    await fireEvent.press(screen.getByTestId("happening-echo"));
    expect(screen.getByTestId("map-sheet")).toBeOnTheScreen();
    await waitFor(() => expect(screen.queryByTestId("happening-echo")).toBeNull());
  });

  it("goes when its author takes the post back", async () => {
    await standingThere("on");
    await card();
    await act(() =>
      applyFeedEvent(queryClient, "ja", {
        event: { case: "goneWhereId", value: "w1" },
        goneReadNumber: 0n,
      } as never),
    );
    await waitFor(() => expect(screen.queryByTestId("happening-echo")).toBeNull());
  });

  it("asks nothing while this phone does not share its position", async () => {
    await standingThere("off");
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(mockList).not.toHaveBeenCalled();
    expect(screen.queryByTestId("happening-echo")).toBeNull();
  });

  it("stays away while somebody needs help, and from a calm map", async () => {
    jest
      .mocked(useActiveSos)
      .mockReturnValue({ data: { friends: [{ id: "s1", user: aoi }] } } as never);
    await standingThere("on");
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(mockList).not.toHaveBeenCalled();
    jest.mocked(useActiveSos).mockReturnValue({ data: undefined } as never);
    await act(() => useHappenings.getState().setCalm(true));
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(mockList).not.toHaveBeenCalled();
    await act(() => useHappenings.getState().setCalm(false));
    expect(await card()).toBeOnTheScreen();
  });
});
