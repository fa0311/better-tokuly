import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, geo, social } from "@tokuly/api";
import { router } from "expo-router";
import { latLngToCell } from "h3-js";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { testQueryClient } from "#/testing/query";
import { useFriendsById } from "../data";
import { clearHappenings, useHappenings } from "../happenings";
import { MapScreen } from "../map-screen";
import { setTurf } from "../turf/store";

let mockMap: Record<string, (event: unknown) => void> = {};
jest.mock("@maplibre/maplibre-react-native", () => {
  const { View } = require("react-native");
  const Stub = ({ id, children }: { id?: string; children?: ReactNode }) =>
    require("react").createElement(View, { testID: id }, children);
  return {
    Map: (props: { children?: ReactNode }) => {
      mockMap = props as never;
      return require("react").createElement(View, null, props.children);
    },
    Camera: () => null,
    GeoJSONSource: ({ id, children, ...props }: { id: string; children?: ReactNode }) =>
      require("react").createElement(View, { testID: id, ...props }, children),
    Layer: Stub,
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
  useFriendsKnown: () => true,
  useGhostSettings: () => ({ data: undefined }),
  useActiveSos: () => ({ data: undefined }),
}));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], rooms: new Set() }),
}));
const mockTurf = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      getTurf: (request: unknown) => mockTurf(request),
      listMapStories: async () => ({ reels: [] }),
      reverseGeocode: async () => ({}),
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

const HERE = { lat: 35.6595, lng: 139.7006 };
const ren = { id: "ren", handle: "ren", displayName: "れん" };
const answer = (more = 0) =>
  create(geo.GetTurfResponseSchema, {
    resolution: 9,
    friends: [ren],
    cells: [{ cell: latLngToCell(HERE.lat, HERE.lng, 9), best: [0], more }],
  });

const queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  clearHappenings();
  setTurf(false);
  jest.mocked(useFriendsById).mockReturnValue({ ren: create(social.FriendSchema, { user: ren }) });
});
afterEach(() => queryClient.clear());

async function openMap() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <MapScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await act(() =>
    mockMap.onRegionDidChange?.({
      nativeEvent: {
        center: [HERE.lng, HERE.lat],
        zoom: 15,
        bearing: 0,
        pitch: 0,
        bounds: [139.69, 35.65, 139.71, 35.67],
      },
    }),
  );
}
const switchTurf = async () => {
  await fireEvent.press(screen.getByTestId("map-more"));
  await fireEvent.press(screen.getByTestId("map-turf"));
};
const tapMap = (lng: number, lat: number) =>
  act(() => mockMap.onPress?.({ nativeEvent: { lngLat: [lng, lat] } }));

describe("turf on the map", () => {
  it("is read once it is switched on, and a tap on a cell names who knows it", async () => {
    mockTurf.mockResolvedValue(answer(2));
    await openMap();
    expect(mockTurf).not.toHaveBeenCalled();
    expect(screen.queryByTestId("turf-line")).toBeNull();

    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("turf-shown")).toBeOnTheScreen());
    expect(screen.getByTestId("turf").props.data.features).toHaveLength(1);

    await tapMap(HERE.lng, HERE.lat);
    expect(screen.getByTestId("turf-panel")).toHaveTextContent(/れん.*ほか2人/);
    await fireEvent.press(screen.getByTestId("turf-person-ren"));
    expect(router.push).toHaveBeenCalled();

    // Untouched ground opens nothing, and puts the sheet away.
    await tapMap(139.69, 35.65);
    expect(screen.queryByTestId("turf-panel")).toBeNull();
    await fireEvent.press(screen.getByTestId("turf-close"));
    expect(screen.queryByTestId("turf")).toBeNull();
  });

  it("is off on a calm map, which says why", async () => {
    mockTurf.mockResolvedValue(answer());
    await openMap();
    await act(() => useHappenings.getState().setCalm(true));
    await switchTurf();
    expect(screen.queryByTestId("turf-line")).toBeNull();
    expect(mockTurf).not.toHaveBeenCalled();
  });

  it("says that it could not be read, and reads again when asked", async () => {
    mockTurf.mockRejectedValue(new Error("no"));
    await openMap();
    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("turf-failed")).toBeOnTheScreen(), {
      timeout: 4000,
    });
    mockTurf.mockResolvedValue(answer());
    await fireEvent.press(screen.getByTestId("turf-retry"));
    await waitFor(() => expect(screen.getByTestId("turf-shown")).toBeOnTheScreen());
  });
});
