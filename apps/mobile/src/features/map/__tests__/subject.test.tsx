import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, feed, geo, plans, social } from "@tokuly/api";
import { gatheringEnded } from "@tokuly/core/map";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";

jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
const mockMove = jest.fn();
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
      React.useImperativeHandle(ref, () => ({
        fitBounds: jest.fn(),
        easeTo: mockMove,
        flyTo: mockMove,
      }));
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
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: mockSetParams }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), rooms: new Set() }),
}));

const mockListFriends = jest.fn();
const mockListGatherings = jest.fn();
const mockGetPlace = jest.fn();
const mockListMembers = jest.fn();
const mockGetPlan = jest.fn();
const mockListHappenings = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      recordMapView: async () => ({}),
      getActiveSos: async () => ({ friends: [] }),
      listFriends: () => mockListFriends(),
      listGatherings: () => mockListGatherings(),
      listMembers: () => mockListMembers(),
      getPlace: (request: unknown) => mockGetPlace(request),
      getPlan: () => mockGetPlan(),
      batchGetEngagement: async () => ({ engagements: [{ whereId: "w1" }] }),
      listHappenings: () => mockListHappenings(),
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
  mockGetPlan.mockRejectedValue(new ConnectError("no", Code.NotFound));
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
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] }));
    // They stand together on the map too, and a plan starts with them, there.
    expect(screen.getByTestId("gathering-pin")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("action-plan"));
    expect(router.push).toHaveBeenLastCalledWith(
      "/plans/new?invite=aoi&at=35%2C139&name=%E3%82%AB%E3%83%95%E3%82%A7",
    );
    await act(async () => gatheringEnded(queryClient, "g1"));
    await waitFor(() => expect(screen.queryByTestId("gathering-panel")).toBeNull());
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/解散/);
  });

  it("opens the friends in a group, and goes to the ones who have a pin once they are there", async () => {
    const ren = { id: "ren", handle: "ren", displayName: "れん" };
    const mio = { id: "mio", handle: "mio", displayName: "みお" };
    mockListFriends.mockResolvedValue({
      friends: [aoi, ren, mio].map((user) => create(social.FriendSchema, { user })),
    });
    mockListMembers.mockResolvedValue({
      members: ["me", "aoi", "ren", "stranger"].map((id) => ({ user: person({ id }) })),
    });
    await openWith({ group: "c1" });
    await waitFor(() => expect(screen.getByTestId("map-friend-aoi")).toBeOnTheScreen());
    expect(screen.getByTestId("map-friend-ren")).toBeOnTheScreen();
    expect(screen.queryByTestId("map-friend-mio")).toBeNull();
    expect(mockMove).not.toHaveBeenCalled();
    await act(async () => {
      useLocations.getState().setSnapshot(
        create(geo.ListFriendLocationsResponseSchema, {
          locations: [{ userId: "aoi", position: { lat: 35, lng: 139 } }],
        }),
        useLocations.getState().askSnapshot(),
      );
    });
    await waitFor(() =>
      expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] })),
    );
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

  it("opens a plan at its place, with a mark there though the layer draws no flag for it", async () => {
    mockGetPlan.mockResolvedValue({
      plan: create(plans.PlanSchema, {
        id: "pl1",
        title: "お花見",
        emoji: "🌸",
        status: plans.PlanStatus.CANCELLED,
        place: { name: "公園", location: { lat: 35, lng: 139 } },
      }),
    });
    await openWith({ plan: "pl1" });
    await waitFor(() => expect(screen.getByTestId("flag-card")).toBeOnTheScreen());
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/お花見/);
    expect(screen.getByTestId("linked-point")).toHaveTextContent("🌸");
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] }));
    await fireEvent.press(screen.getByTestId("flag-page"));
    expect(router.push).toHaveBeenCalledWith("/plans/pl1");
  });

  it("opens a post where it happened, with a mark there though the layer does not draw it", async () => {
    mockListHappenings.mockResolvedValue({
      happenings: [
        create(feed.HappeningSchema, {
          activity: {
            id: "a1",
            kind: "note.posted",
            actor: aoi,
            subject: { type: common.SubjectType.NOTE, id: "n1" },
            path: "/notes/n1",
            where: { id: "w1", point: { lat: 35, lng: 139 } },
          },
        }),
      ],
    });
    await openWith({ post: "note:n1" });
    await waitFor(() => expect(screen.getByTestId("linked-point")).toHaveTextContent("📝"));
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] }));
  });

  it("opens a point's sheet where it is", async () => {
    await openWith({ at: "35.5,139.5" });
    await waitFor(() => expect(screen.getByTestId("point-spot")).toBeOnTheScreen());
    expect(screen.getByTestId("linked-point")).toBeOnTheScreen();
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139.5, 35.5] }));
    // The map may not have heard before it had loaded, and is told again then, once.
    mockMove.mockClear();
    await act(async () => mockMap.onDidFinishLoadingMap?.());
    await act(async () => mockMap.onDidFinishLoadingMap?.());
    expect(mockMove).toHaveBeenCalledTimes(1);
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139.5, 35.5] }));
  });

  it.each([
    { friend: "blocked" },
    { gathering: "g1" },
    { place: "p1" },
    { plan: "pl1" },
    { sos: "s1" },
  ])("says the same line for %o, whatever the reason it cannot be seen", async (params) => {
    await openWith(params as never);
    await waitFor(() => expect(said).toHaveBeenCalledWith(GONE));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
  });
});
