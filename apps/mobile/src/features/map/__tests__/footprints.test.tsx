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

/** The map tab's own address, as the router keeps it. */
let mockParams: Record<string, string | undefined> = {};
let mockSetParams: (next: object) => void = () => undefined;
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
  router: { push: jest.fn(), setParams: (next: object) => mockSetParams(next) },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: () => {
    const [, again] = require("react").useState();
    mockSetParams = (next) => {
      mockParams = { ...mockParams, ...next };
      again({});
    };
    return mockParams;
  },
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
  mockParams = {};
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
  await rest();
}
/** The map comes to rest, where it was. */
const rest = () =>
  act(() =>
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
const switchTurf = async () => {
  await fireEvent.press(screen.getByTestId("map-more"));
  await fireEvent.press(screen.getByTestId("map-turf"));
};
const tapMap = (lng: number, lat: number) =>
  act(() => mockMap.onPress?.({ nativeEvent: { lngLat: [lng, lat] } }));

describe("everyone's footprints on the map", () => {
  it("is read once it is switched on, and a tap on a cell names who knows it", async () => {
    mockTurf.mockResolvedValue(answer(2));
    await openMap();
    expect(mockTurf).not.toHaveBeenCalled();
    expect(screen.queryByTestId("footprints-bar")).toBeNull();

    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("footprints-shown")).toBeOnTheScreen());
    expect(screen.getByTestId("turf").props.data.features).toHaveLength(1);

    await tapMap(HERE.lng, HERE.lat);
    expect(screen.getByTestId("turf-panel")).toHaveTextContent(/れん.*ほか2人/);
    await fireEvent.press(screen.getByTestId("turf-person-ren"));
    expect(router.push).toHaveBeenCalled();

    // Untouched ground opens nothing, and puts the sheet away.
    await tapMap(139.69, 35.65);
    expect(screen.queryByTestId("turf-panel")).toBeNull();
    await fireEvent.press(screen.getByTestId("footprints-close"));
    expect(screen.queryByTestId("turf")).toBeNull();
  });

  it("lies over a calm map, and starting the calm map leaves it", async () => {
    mockTurf.mockResolvedValue(answer());
    await openMap();
    await act(() => useHappenings.getState().setCalm(true));
    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("footprints-shown")).toBeOnTheScreen());
    expect(screen.queryByTestId("calm-bar")).toBeNull();
    await fireEvent.press(screen.getByTestId("footprints-close"));
    expect(screen.getByTestId("calm-bar")).toBeOnTheScreen();
  });

  it("says that it could not be read, and reads again when asked", async () => {
    mockTurf.mockRejectedValue(new Error("no"));
    await openMap();
    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("footprints-failed")).toBeOnTheScreen(), {
      timeout: 4000,
    });
    mockTurf.mockResolvedValue(answer());
    await fireEvent.press(screen.getByTestId("footprints-retry"));
    await waitFor(() => expect(screen.getByTestId("footprints-shown")).toBeOnTheScreen());
  });

  it("keeps the button while the map reads again by itself, and a press then joins that read", async () => {
    mockTurf.mockRejectedValue(new Error("no"));
    await openMap();
    await switchTurf();
    await waitFor(() => expect(screen.getByTestId("footprints-failed")).toBeOnTheScreen(), {
      timeout: 4000,
    });
    let come: (turf: geo.GetTurfResponse) => void = () => undefined;
    mockTurf.mockClear();
    mockTurf.mockReturnValue(new Promise((resolve) => (come = resolve)));
    await rest();
    expect(mockTurf).toHaveBeenCalledTimes(1);
    // The bar hears of the read from the query client, which tells in a task of its own.
    await waitFor(() => expect(screen.getByTestId("footprints-retry")).toBeBusy());
    await fireEvent.press(screen.getByTestId("footprints-retry"));
    expect(mockTurf).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("footprints-failed")).toBeOnTheScreen();
    await act(async () => come(answer()));
    await waitFor(() => expect(screen.getByTestId("footprints-shown")).toBeOnTheScreen());
    expect(screen.queryByTestId("footprints-retry")).toBeNull();
  });
});
