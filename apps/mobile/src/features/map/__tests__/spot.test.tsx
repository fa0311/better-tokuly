import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement, feed, geo } from "@tokuly/api";
import { placeKeys } from "@tokuly/core/places";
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
const mockMove = jest.fn();
/** The map's own props, to press it. */
let mockMap: Record<string, (event: unknown) => void> = {};
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: (props: Record<string, never>) => {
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
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), rooms: new Set() }),
}));

jest.mock("#/features/session/as-account", () => ({
  asAccount: (run: (account: unknown) => unknown) =>
    run({ api: jest.requireMock<typeof import("#/lib/api")>("#/lib/api").api() }),
}));

const HERE = { lat: 35.1, lng: 139.2 };
const mockPlaces = jest.fn();
const mockHappenings = jest.fn();
const mockSave = jest.fn();
const mockTrip = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      getActiveSos: async () => ({ friends: [] }),
      listFriends: async () => ({ friends: [] }),
      getGhostSettings: async () => ({ overrides: {} }),
      listMyPlaces: async () => ({ places: mockPlaces() }),
      listFavoritePlaces: async () => ({ places: [] }),
      getPlace: async () => ({ place: mockPlaces()[0] }),
      addBookmark: (request: unknown) => mockSave(request),
      reverseGeocode: async () => ({ result: { name: "神南", region: "渋谷区" } }),
      listHappenings: (request: unknown) => mockHappenings(request),
      listActiveTrips: async () => ({ trips: [] }),
      startTrip: (request: unknown) => mockTrip(request),
      getDirections: async () => ({ durationSeconds: 480, distanceMeters: 600, provider: "osrm" }),
    }),
  }),
}));

const place = (more: object = {}) =>
  create(geo.PlaceSchema, {
    id: "p1",
    name: "たまり場",
    ownerId: "aoi",
    visibility: 1,
    center: HERE,
    ...more,
  });
const checkIn = (id: string, name: string) =>
  create(feed.HappeningSchema, {
    activity: {
      id,
      kind: "place.checked_in",
      actor: { id: name, handle: name, displayName: name },
      occurredAt: { seconds: BigInt(Math.floor(Date.now() / 1000) - 600), nanos: 0 },
      where: { id: `w-${id}`, point: HERE, placeId: "p1" },
    },
  });

let queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  queryClient = testQueryClient();
  useLocations.getState().clear();
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  mockPlaces.mockReturnValue([place()]);
  mockHappenings.mockResolvedValue({ happenings: [] });
  mockSave.mockResolvedValue({});
  mockTrip.mockResolvedValue({});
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
const zoomTo = (zoom: number) =>
  act(async () =>
    mockMap.onRegionIsChanging?.({ nativeEvent: { center: [HERE.lng, HERE.lat], zoom } }),
  );
const press = (lngLat: [number, number]) =>
  act(async () => mockMap.onLongPress?.({ nativeEvent: { lngLat } }));
const shareWhereIAm = () =>
  act(async () => useLocations.getState().setOwn({ ...HERE, accuracy: 5 } as never));
const actions = () =>
  screen.getAllByTestId(/^action-(?!tiles)/).map((tile) => tile.props.testID.slice(7));

describe("a place on the map", () => {
  const openPlace = async () => {
    await show();
    await zoomTo(14);
    await fireEvent.press(await screen.findByTestId("place-pin-p1"));
    await screen.findByTestId("place-spot");
  };

  it("shows once the map is near, and opens its sheet without moving the map", async () => {
    await show();
    await zoomTo(12);
    expect(screen.queryByTestId("place-pin-p1")).toBeNull();
    await openPlace();
    expect(screen.getByTestId("linked-point")).toBeOnTheScreen();
    expect(mockMove).not.toHaveBeenCalled();
    expect(actions()).toEqual([
      "checkIn",
      "drop",
      "note",
      "plan",
      "wayThere",
      "directions",
      "favorite",
      "share",
    ]);
    await fireEvent.press(screen.getByTestId("place-p1"));
    expect(router.push).toHaveBeenCalledWith("/places/p1");
  });

  it("closes when the place is gone", async () => {
    await openPlace();
    mockPlaces.mockImplementation(() => {
      throw new ConnectError("deleted", Code.NotFound);
    });
    await act(async () => queryClient.resetQueries({ queryKey: placeKeys.place("p1") }));
    await waitFor(() => expect(screen.queryByTestId("place-spot")).toBeNull());
  });

  it("hands each action the place", async () => {
    await openPlace();
    await shareWhereIAm();
    await fireEvent.press(screen.getByTestId("action-checkIn"));
    const at = `at=${encodeURIComponent("35.1,139.2")}&place=p1&name=${encodeURIComponent("たまり場")}`;
    expect(router.push).toHaveBeenLastCalledWith(`/here?kind=checkIn&${at}`);
    await fireEvent.press(screen.getByTestId("action-drop"));
    expect(router.push).toHaveBeenLastCalledWith(`/here?kind=drop&${at}`);
    await fireEvent.press(screen.getByTestId("action-plan"));
    expect(router.push).toHaveBeenLastCalledWith("/plans/new?place=p1");
    await fireEvent.press(screen.getByTestId("action-note"));
    expect(router.push).toHaveBeenLastCalledWith(`/here?kind=note&${at}`);
    await fireEvent.press(screen.getByTestId("action-favorite"));
    await waitFor(() =>
      expect(mockSave).toHaveBeenCalledWith({
        subject: { type: common.SubjectType.PLACE, id: "p1" },
        collectionKind: engagement.CollectionKind.FAVORITES,
      }),
    );
    await fireEvent.press(screen.getByTestId("action-wayThere"));
    await waitFor(() =>
      expect(screen.getByTestId("trip-start").props.accessibilityState.busy).toBeFalsy(),
    );
    await fireEvent.press(screen.getByTestId("trip-start"));
    await waitFor(() =>
      expect(mockTrip).toHaveBeenCalledWith(
        expect.objectContaining({
          destination: { target: { case: "placeId", value: "p1" }, name: "たまり場" },
        }),
      ),
    );
  });

  it("says why what needs my position waits for it", async () => {
    await openPlace();
    await fireEvent.press(screen.getByTestId("action-wayThere"));
    expect(screen.queryByTestId("trip-start")).toBeNull();
    expect(router.push).not.toHaveBeenCalled();
    expect(said).toHaveBeenCalledWith("じぶんの位置情報をオンにしてね。");
  });

  it("lists what the server says happened here, and nothing when it says nothing", async () => {
    mockHappenings.mockResolvedValue({ happenings: [checkIn("a", "あおい")] });
    await openPlace();
    await waitFor(() => expect(screen.getAllByTestId("happening-row")).toHaveLength(1));
    expect(screen.getByTestId("happened-here")).toHaveTextContent(/あおい/);
    const asked = mockHappenings.mock.calls.at(-1)?.[0];
    expect(asked.bounds.southWest.lat).toBeLessThan(HERE.lat);
    expect(asked.from).toBeDefined();
  });
});

describe("a press on the map", () => {
  it("opens the point there, named after its area, and leaves the map where it is", async () => {
    await show();
    await press([139.2000049, 35.1]);
    await waitFor(() =>
      expect(screen.getByTestId("point-area")).toHaveTextContent("神南 · 渋谷区"),
    );
    expect(mockMove).not.toHaveBeenCalled();
    expect(screen.getByTestId("happened-here")).toHaveTextContent(/まだ何も起きてないよ/);
    expect(actions()).toEqual([
      "checkIn",
      "drop",
      "note",
      "plan",
      "wayThere",
      "directions",
      "share",
      "addPlace",
    ]);
    await fireEvent.press(screen.getByTestId("action-note"));
    expect(router.push).toHaveBeenLastCalledWith(
      `/here?kind=note&at=${encodeURIComponent("35.1,139.2")}&name=${encodeURIComponent("神南")}`,
    );
    await fireEvent.press(screen.getByTestId("map-sheet-close"));
    expect(screen.queryByTestId("linked-point")).toBeNull();
  });
});
