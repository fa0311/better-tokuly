import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, geo, social } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { testQueryClient } from "#/testing/query";
import { useActiveSos, useFriendsById } from "../data";
import { clearHappenings } from "../happenings";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { useMeet } from "../meet-store";
import { useReplay } from "../replay-store";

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
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useFriendsById: jest.fn(),
  useFriendsKnown: () => true,
  useGhostSettings: () => ({ data: undefined }),
  useActiveSos: jest.fn(() => ({ data: undefined })),
}));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], rooms: new Set() }),
}));
const mockSearch = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      searchPlaces: (request: unknown) => mockSearch(request),
      listHappenings: async () => ({ happenings: [], nextPageToken: "" }),
      getRoute: async () => ({ points: [] }),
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

const aoi = create(common.UserSummarySchema, { id: "aoi", handle: "aoi", displayName: "あおい" });
const ren = create(common.UserSummarySchema, { id: "ren", handle: "ren", displayName: "れん" });
const cafe = create(geo.PlaceSchema, {
  id: "cafe",
  name: "まんなかカフェ",
  center: { lat: 35.661, lng: 139.72 },
  ownerId: "somebody",
  visibility: common.Visibility.PUBLIC,
});

let queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  clearHappenings();
  useLocations.getState().clear();
  jest.mocked(useFriendsById).mockReturnValue({
    aoi: create(social.FriendSchema, { user: aoi }),
    ren: create(social.FriendSchema, { user: ren }),
  });
  jest.mocked(useActiveSos).mockReturnValue({ data: undefined } as never);
  mockSearch.mockResolvedValue({ results: [{ place: cafe }] });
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

/** The map with both friends' pins far apart on it, and "meet halfway" chosen from the menu. */
async function picking() {
  const view = await render(<Screen />);
  await act(() => {
    const { upsert, askSnapshot } = useLocations.getState();
    for (const [userId, lng] of [
      ["aoi", 139.7],
      ["ren", 139.74],
    ] as const)
      upsert(
        create(geo.FriendLocationSchema, {
          userId,
          position: { lat: 35.66, lng },
          recordedAt: timestampFromMs(Date.now()),
        }),
      );
    // Pins arrive with the next frame, or with the next edit that does not wait.
    askSnapshot();
  });
  await fireEvent.press(screen.getByTestId("map-more"));
  await fireEvent.press(screen.getByTestId("map-meet"));
  return view;
}

/** The other friend, picked from everybody with a pin. */
async function pickRen() {
  await fireEvent.press(screen.getByTestId("meet-pick"));
  await fireEvent.press(await screen.findByTestId("meet-friend-ren"));
  await fireEvent.press(screen.getByTestId("meet-friend-confirm"));
}

/** Both picked, one by their pin and one by name, and the places asked for. */
async function found() {
  const view = await picking();
  await fireEvent.press(screen.getByTestId("friend-pin-aoi"));
  await pickRen();
  await fireEvent.press(screen.getByTestId("meet-find"));
  return view;
}

describe("meeting halfway", () => {
  it("picks by pin and by name, and starts a plan at a place in the middle", async () => {
    await picking();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.getByTestId("meet-find")).toBeDisabled();
    await fireEvent.press(screen.getByTestId("friend-pin-aoi"));
    // The pin picked, and opened nothing.
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.getByTestId("meet-one")).toBeOnTheScreen();
    await pickRen();
    expect(screen.getByTestId("meet-ready")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("meet-find"));
    await fireEvent.press(await screen.findByTestId("meet-place-0"));
    expect(router.push).toHaveBeenCalledWith("/plans/new?invite=aoi%2Cren&place=cafe");
    // The server is asked about a point, and hears of nobody.
    expect(mockSearch).toHaveBeenCalledTimes(1);
    expect(mockSearch).toHaveBeenCalledWith({
      query: "",
      near: { lat: 35.66, lng: 139.72 },
      limit: 50,
    });
  });

  it("offers the plan without a place when nothing is there, and another try when it failed", async () => {
    mockSearch.mockRejectedValueOnce(new Error("down"));
    await found();
    expect(await screen.findByTestId("meet-failed")).toBeOnTheScreen();
    mockSearch.mockResolvedValue({ results: [] });
    await fireEvent.press(screen.getByTestId("meet-failed-retry"));
    expect(await screen.findByTestId("meet-empty")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("meet-without-place"));
    expect(router.push).toHaveBeenCalledWith("/plans/new?invite=aoi%2Cren");
  });

  it("takes the places away with a friend whose pin goes", async () => {
    await found();
    expect(await screen.findByTestId("meet-panel")).toBeOnTheScreen();
    await act(() => useLocations.getState().remove("ren"));
    await waitFor(() => expect(screen.queryByTestId("map-sheet")).toBeNull());
    // One friend is left on the map: too few to pick from.
    expect(screen.getByTestId("meet-nobody")).toBeOnTheScreen();
  });

  it("ends for a friend's SOS, with what was open", async () => {
    const view = await found();
    jest
      .mocked(useActiveSos)
      .mockReturnValue({ data: { friends: [{ id: "s1", user: aoi }] } } as never);
    await view.rerender(<Screen />);
    await waitFor(() => expect(screen.queryByTestId("map-sheet")).toBeNull());
    expect(screen.queryByTestId("meet-bar")).toBeNull();
  });

  it("opens from its address, and gives way to a replay", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValueOnce({ panel: "meet" });
    await render(<Screen />);
    expect(screen.getByTestId("meet-bar")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-more"));
    await fireEvent.press(screen.getByTestId("map-replay"));
    expect(screen.queryByTestId("meet-bar")).toBeNull();
    expect(useMeet.getState().picked).toBeNull();
    expect(useReplay.getState().date).not.toBeNull();
  });
});
