import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, geo, social } from "@tokuly/api";
import { gatheringEnded } from "@tokuly/core/map";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";

jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
const mockEaseTo = jest.fn();
let mockMap: { children?: ReactNode; onDidFinishLoadingMap?: () => void } = {};
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: (props: typeof mockMap) => {
      mockMap = props;
      return Stub(props);
    },
    Camera: React.forwardRef((_props: unknown, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({ fitBounds: jest.fn(), easeTo: mockEaseTo }));
      return null;
    }),
    GeoJSONSource: () => null,
    Images: () => null,
    Layer: () => null,
    Marker: Stub,
  };
});
const mockSetParams = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => undefined,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: mockSetParams }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), viewerRooms: new Set() }),
}));

const mockListFriends = jest.fn();
const mockListGatherings = jest.fn();
const mockGetPlace = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      getActiveSos: async () => ({ friends: [] }),
      listFriends: () => mockListFriends(),
      listGatherings: () => mockListGatherings(),
      getPlace: (request: unknown) => mockGetPlace(request),
      getGhostSettings: async () => ({ overrides: {} }),
    }),
  }),
}));

const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };
const GONE = "いまはマップで見られないよ";

let queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  queryClient = testQueryClient();
  useLocations.getState().clear();
  mockListFriends.mockResolvedValue({ friends: [create(social.FriendSchema, { user: aoi })] });
  mockListGatherings.mockResolvedValue({ gatherings: [] });
  mockGetPlace.mockRejectedValue(new ConnectError("no", Code.NotFound));
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s", me: { user: { id: "me" } } } as never,
  });
});

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <GestureHandlerRootView>
        <QueryClientProvider client={queryClient}>
          <MapScreen />
        </QueryClientProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>,
  );
const openWith = (params: Record<string, string>) => {
  jest.mocked(useLocalSearchParams).mockReturnValue(params);
  return show();
};

describe("a link to the map", () => {
  it("opens a friend's card", async () => {
    await openWith({ friend: "aoi" });
    await waitFor(() => expect(screen.getByTestId("map-sheet")).toHaveTextContent(/あおい/));
    expect(said).not.toHaveBeenCalled();
  });

  it("opens a gathering on its place, with a way to each of them, and says when it is over", async () => {
    mockListGatherings.mockResolvedValue({
      gatherings: [
        create(geo.GatheringSchema, {
          id: "g1",
          center: { lat: 35, lng: 139 },
          members: [{ user: aoi }, { user: { id: "me", displayName: "わたし" } }],
          placeName: "カフェ",
        }),
      ],
    });
    await openWith({ gathering: "g1" });
    await waitFor(() => expect(screen.getByTestId("gathering-panel")).toBeOnTheScreen());
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/カフェ/);
    expect(mockEaseTo).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] }));
    await act(async () => gatheringEnded(queryClient, "g1"));
    await waitFor(() => expect(screen.queryByTestId("gathering-panel")).toBeNull());
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/解散/);
  });

  it("opens a place where it is, with the way to its page", async () => {
    mockGetPlace.mockResolvedValue({
      place: create(geo.PlaceSchema, { id: "p1", name: "たまり場", center: { lat: 35, lng: 139 } }),
    });
    await openWith({ place: "p1" });
    await waitFor(() => expect(screen.getByTestId("place-p1")).toBeOnTheScreen());
    expect(mockGetPlace).toHaveBeenCalledWith({ placeId: "p1" });
    expect(screen.getByTestId("linked-point")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("place-p1"));
    expect(router.push).toHaveBeenCalledWith("/places/p1");
  });

  it("opens a point's sheet where it is", async () => {
    await openWith({ at: "35.5,139.5" });
    await waitFor(() => expect(screen.getByTestId("point-spot")).toBeOnTheScreen());
    expect(screen.getByTestId("linked-point")).toBeOnTheScreen();
    expect(mockEaseTo).toHaveBeenCalledWith(expect.objectContaining({ center: [139.5, 35.5] }));
    // The map may not have heard before it had loaded, and is told again then, once.
    mockEaseTo.mockClear();
    await act(async () => mockMap.onDidFinishLoadingMap?.());
    await act(async () => mockMap.onDidFinishLoadingMap?.());
    expect(mockEaseTo).toHaveBeenCalledTimes(1);
    expect(mockEaseTo).toHaveBeenCalledWith(expect.objectContaining({ center: [139.5, 35.5] }));
  });

  it.each([{ friend: "blocked" }, { gathering: "g1" }, { place: "p1" }, { sos: "s1" }])(
    "says the same line for %o, whatever the reason it cannot be seen",
    async (params) => {
      await openWith(params as never);
      await waitFor(() => expect(said).toHaveBeenCalledWith(GONE));
      expect(screen.queryByTestId("map-sheet")).toBeNull();
    },
  );
});
