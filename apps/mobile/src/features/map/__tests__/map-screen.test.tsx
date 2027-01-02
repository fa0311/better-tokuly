import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { common, create, geo, social } from "@tokuly/api";
import { applyFeedEvent } from "@tokuly/core/happenings";
import { ME_PARTS, STREETS_ZOOM } from "@tokuly/core/map";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { AccessibilityInfo, Linking, StyleSheet } from "react-native";
import * as Reanimated from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { testQueryClient } from "#/testing/query";
import { useFriendsById } from "../data";
import { clearHappenings, useHappenings } from "../happenings";
import lifecycle from "../lifecycle";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { useSharing } from "../sharing";

// The system says yes to "while using the app"; whether to "always" is the test's.
const mockAlways = jest.fn(() => false);
jest.mock("expo-location", () => {
  const granted = async () => ({ granted: true, status: "granted", android: { accuracy: "fine" } });
  return {
    ...jest.requireActual("expo-location"),
    hasServicesEnabledAsync: async () => true,
    getForegroundPermissionsAsync: granted,
    requestForegroundPermissionsAsync: granted,
    getBackgroundPermissionsAsync: async () => ({ granted: mockAlways(), canAskAgain: true }),
  };
});

// The map is the device's.
const mockFitBounds = jest.fn();
const mockMove = jest.fn();
const mockJump = jest.fn();
interface MockMap {
  onPress?(event: unknown): void;
  onRegionDidChange?(event: unknown): void;
  onDidFinishLoadingMap?(): void;
}
const mockMap: MockMap & { opensAt?: unknown } = {};
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: (props: MockMap & { children?: ReactNode }) => {
      mockMap.onPress = props.onPress;
      mockMap.onRegionDidChange = props.onRegionDidChange;
      mockMap.onDidFinishLoadingMap = props.onDidFinishLoadingMap;
      return Stub(props);
    },
    Camera: React.forwardRef((props: { initialViewState: unknown }, ref: unknown) => {
      mockMap.opensAt = props.initialViewState;
      React.useImperativeHandle(ref, () => ({
        fitBounds: mockFitBounds,
        easeTo: mockMove,
        flyTo: mockMove,
        jumpTo: mockJump,
      }));
      return null;
    }),
    GeoJSONSource: ({ id, children, ...props }: { id: string; children?: ReactNode }) =>
      require("react").createElement(View, { testID: id, ...props }, children),
    Layer: ({ id }: { id: string }) => require("react").createElement(View, { testID: id }),
    Marker: ({ id, style, children }: { id: string; style?: object; children?: ReactNode }) =>
      require("react").createElement(View, { testID: id, style }, children),
  };
});
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  useFocusEffect: () => undefined,
  useIsFocused: () => true,
  useLocalSearchParams: jest.fn(() => ({})),
  useNavigation: () => ({ setParams: jest.fn() }),
}));
// Nobody posted today, and that is known: what is under the row of stories is not held for it.
jest.mock("#/features/stories/day", () => ({
  useDayRow: () => ({ reels: [], isPending: false, unread: [] }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
const mockFriendsRead = jest.fn();
const mockGhost = jest.fn();
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useAllFriends: () => mockFriendsRead(),
  useMapReads: () => [mockFriendsRead()],
  useFriendsById: jest.fn(),
  useGhostSettings: () => ({ data: mockGhost() }),
  useActiveSos: () => ({ data: undefined }),
}));
const mockSources = jest.fn();
jest.mock("../happenings/sources", () => ({ useHappeningSources: () => mockSources() }));
const mockSeen = jest.fn(async (_request: unknown) => ({}));
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listMapStories: async () => ({
        reels: [
          {
            user: { id: "aoi", handle: "aoi", displayName: "あおい" },
            items: [
              {
                seen: false,
                activity: {
                  id: "v1",
                  kindLabel: "チェックイン",
                  summary: "渋谷カフェにいた",
                  path: "/map",
                  imageUrl: "",
                  withUsers: [],
                  where: { id: "where-v1", point: { lat: 35.66, lng: 139.7 } },
                },
              },
            ],
          },
        ],
      }),
      recordMapView: async () => ({}),
      getPlan: async () => ({
        plan: {
          id: "1",
          title: "花火",
          time: { start: { case: "startDate", value: "2027-01-24" }, end: { case: undefined } },
          participants: [],
          place: { name: "河川敷", location: { lat: 35.6595, lng: 139.7006 } },
        },
      }),
      listGatherings: async () => ({ gatherings: [] }),
      markMapStorySeen: (request: unknown) => mockSeen(request),
    }),
  }),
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
    onForeground: () => () => undefined,
    onWelcome: () => () => undefined,
    start: () => undefined,
  }),
}));
const NOTHING = { happenings: [], rooms: new Set() };

beforeEach(() => {
  jest.clearAllMocks();
  mockSources.mockReturnValue(NOTHING);
  mockGhost.mockReturnValue(undefined);
  clearHappenings();
  useLocations.getState().clear();
  jest.mocked(useFriendsById).mockReturnValue({});
  mockFriendsRead.mockReturnValue({
    data: [],
    isPending: false,
    isLoadingError: false,
    error: null,
  });
  useSharing.setState({
    userId: "me",
    loaded: true,
    choice: null,
    access: {
      servicesEnabled: true,
      foreground: "undetermined",
      background: false,
      approximate: false,
    },
    stopOwed: false,
    delivery: { acceptedAt: null, at: null, missed: 0 },
  });
});

let queryClient = testQueryClient();
beforeEach(() => {
  queryClient = testQueryClient();
});
const renderMap = () =>
  render(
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

describe("where the map opens", () => {
  const HOME = {
    lat: 34.7,
    lng: 135.5,
    accuracyMeters: 10,
    speedMps: null,
    headingDegrees: null,
    recordedAt: 1000,
  };
  const restsAt = (lng: number, lat: number, userInteraction: boolean) =>
    act(() =>
      mockMap.onRegionDidChange?.({
        nativeEvent: {
          center: [lng, lat],
          zoom: 14,
          bearing: 0,
          pitch: 0,
          bounds: [lng - 0.01, lat - 0.01, lng + 0.01, lat + 0.01],
          userInteraction,
        },
      }),
    );
  const load = () => act(() => mockMap.onDidFinishLoadingMap?.());
  const found = () => act(() => useLocations.getState().setOwn(HOME));
  beforeEach(() => lifecycle.forget());

  it("goes to the person once their first position is known, and not again with the next", async () => {
    await renderMap();
    await load();
    expect(mockMove).not.toHaveBeenCalled();
    await found();
    expect(mockMove).toHaveBeenCalledWith(
      expect.objectContaining({ center: [HOME.lng, HOME.lat], zoom: STREETS_ZOOM }),
    );
    await act(() => useLocations.getState().setOwn({ ...HOME, lat: 34.8 }));
    expect(mockMove).toHaveBeenCalledTimes(1);
  });

  it("stays where the person moved it before their position was known", async () => {
    await renderMap();
    await load();
    await restsAt(141.3, 43, true);
    await found();
    expect(mockMove).not.toHaveBeenCalled();
  });

  it("opens where it was left, and somewhere neutral for the next account", async () => {
    await renderMap();
    await load();
    const neutral = mockMap.opensAt;
    // It only stood there until the person was found: nobody left it there.
    await restsAt(139.7, 35.66, false);
    await screen.unmount();
    await renderMap();
    expect(mockMap.opensAt).toEqual(neutral);
    await load();
    await restsAt(141.3, 43, true);
    await screen.unmount();
    await renderMap();
    expect(mockMap.opensAt).toEqual({
      center: [expect.closeTo(141.3), expect.closeTo(43)],
      zoom: 14,
    });
    await load();
    await found();
    expect(mockMove).not.toHaveBeenCalled();
    await screen.unmount();
    lifecycle.forget();
    await renderMap();
    expect(mockMap.opensAt).toEqual(neutral);
  });
});

describe("MapScreen", () => {
  it("has a compass while the map is turned, which leads back to north", async () => {
    await renderMap();
    const turnTo = (bearing: number) =>
      act(() =>
        mockMap.onRegionDidChange?.({
          nativeEvent: {
            center: [139.7, 35.66],
            zoom: 15,
            bearing,
            pitch: 0,
            bounds: [139.69, 35.65, 139.71, 35.67],
          },
        }),
      );
    await turnTo(0);
    expect(screen.queryByTestId("map-north")).toBeNull();
    await turnTo(90);
    await fireEvent.press(screen.getByTestId("map-north"));
    expect(mockMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ center: [139.7, 35.66], bearing: 0, pitch: 0 }),
    );
  });

  it("shows the sharing state without opening anything, and opens its card on a tap on the words", async () => {
    await renderMap();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    await fireEvent.press(screen.getByTestId("sharing-status-needsConsent"));
    expect(screen.getByTestId("sharing-needsConsent")).toBeOnTheScreen();
    expect(useSharing.getState().choice).toBeNull();
  });

  it("shows the notice of sharing before anything is read, and what is read after it", async () => {
    mockFriendsRead.mockReturnValue({ data: undefined, isPending: true, isLoadingError: false });
    await renderMap();
    expect(screen.getByTestId("sharing-status-needsConsent")).toBeOnTheScreen();
    mockGhost.mockReturnValue(
      create(geo.GetGhostSettingsResponseSchema, { everyone: { mode: geo.GhostMode.BLURRED } }),
    );
    await screen.unmount();
    await renderMap();
    const inLine = within(screen.getByTestId("map-status"))
      .getAllByTestId(/^(sharing-status-needsConsent|ghost-status)$/)
      .map((each) => each.props.testID);
    expect(inLine).toEqual(["sharing-status-needsConsent", "ghost-status"]);
  });

  it("turns sharing on from its notice at once, then offers to go on with the app closed", async () => {
    await renderMap();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    await fireEvent.press(screen.getByTestId("sharing-status-act"));
    await waitFor(() => expect(useSharing.getState().choice).toBe("on"));
    expect(await screen.findByTestId("sharing-always")).toBeOnTheScreen();
    expect(screen.queryByTestId("sharing-status-needsConsent")).toBeNull();
  });

  it("opens nothing after sharing is turned on where it already goes on with the app closed", async () => {
    mockAlways.mockReturnValueOnce(true).mockReturnValueOnce(true);
    await renderMap();
    await fireEvent.press(screen.getByTestId("sharing-status-act"));
    await waitFor(() => expect(screen.queryByTestId("sharing-status-needsConsent")).toBeNull());
    expect(useSharing.getState().access?.background).toBe(true);
    await act(async () => undefined);
    expect(screen.queryByTestId("map-sheet")).toBeNull();
  });

  it("leads to the system's settings where the permission was refused", async () => {
    const settings = jest.spyOn(Linking, "openSettings").mockResolvedValue(undefined);
    const access = useSharing.getState().access;
    if (access) useSharing.setState({ access: { ...access, foreground: "denied" }, choice: "on" });
    await renderMap();
    expect(screen.getByTestId("sharing-status-blocked")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("sharing-status-act"));
    expect(settings).toHaveBeenCalledTimes(1);
  });

  it("says that positions do not get through within the room of the status line, so that nothing moves", async () => {
    const access = useSharing.getState().access;
    if (access) useSharing.setState({ access: { ...access, foreground: "granted" }, choice: "on" });
    jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
    await renderMap();
    await act(() => useSharing.setState({ delivery: { acceptedAt: null, at: null, missed: 2 } }));
    const { minHeight } = StyleSheet.flatten(screen.getByTestId("map-status").props.style);
    const { height } = StyleSheet.flatten(
      screen.getByTestId("sharing-status-undelivered").props.style,
    );
    expect(height).toBeLessThanOrEqual(minHeight as number);
    // The rest of its words is one tap away.
    await fireEvent.press(screen.getByTestId("sharing-status-undelivered"));
    expect(screen.getByTestId("sharing-panel")).toBeOnTheScreen();
  });

  it("puts the card away with ×, leaving the map clear", async () => {
    await renderMap();
    await fireEvent.press(screen.getByTestId("map-ghost"));
    expect(screen.getByTestId("ghost-panel")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-sheet-close"));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.queryByTestId("sharing-needsConsent")).toBeNull();
  });

  it("has my own pin, which opens my own sheet with everything about how I am seen", async () => {
    useSessionStore.setState({
      state: {
        status: "signedIn",
        me: { user: { id: "me", handle: "me", displayName: "わたし" } },
      },
    } as never);
    await renderMap();
    expect(screen.queryByTestId("own-pin")).toBeNull();
    await act(() =>
      useLocations.getState().setOwn({
        lng: 140,
        lat: 34,
        accuracyMeters: 10,
        speedMps: null,
        headingDegrees: null,
        recordedAt: Date.now(),
      } as never),
    );
    await fireEvent.press(screen.getByTestId("own-pin"));
    expect(screen.getByTestId("sharing-panel")).toBeOnTheScreen();
    // Its parts take each other's place: closing it from any of them leaves the map clear.
    for (const part of ME_PARTS) {
      await fireEvent.press(screen.getByTestId(`me-${part}`));
      expect(screen.getByTestId(`${part}-panel`)).toBeOnTheScreen();
    }
    expect(screen.queryByTestId("map-sheet-back")).toBeNull();
  });

  it.each(["ghost", "safety", "trips", "shares", "sos"])(
    "opens the panel its address names, once: %s",
    async (panel) => {
      jest.mocked(useLocalSearchParams).mockReturnValueOnce({ panel });
      await renderMap();
      expect(screen.getByTestId(`${panel}-panel`)).toBeOnTheScreen();
      expect(router.setParams).toHaveBeenCalledWith({ panel: undefined });
    },
  );

  it("has the search one tap away, which knows where the map looks", async () => {
    await renderMap();
    await fireEvent.press(screen.getByTestId("map-search"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/search",
      params: { near: "35.66,139.70" },
    });
  });

  it("invites to add friends when the list has nobody", async () => {
    await renderMap();
    await fireEvent.press(screen.getByTestId("map-friend-list"));
    expect(screen.getByTestId("nothing-mapFriends")).toBeOnTheScreen();
  });

  it("says that friends were not read instead of inviting to add some, and reads them again", async () => {
    const refetch = jest.fn();
    mockFriendsRead.mockReturnValue({
      data: undefined,
      isPending: false,
      isLoadingError: true,
      error: new Error("offline"),
      refetch,
    });
    await renderMap();
    expect(screen.queryByTestId("nothing-mapFriends")).toBeNull();
    await fireEvent.press(screen.getByTestId("map-unread"));
    expect(refetch).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("map-friend-list"));
    expect(screen.queryByTestId("nothing-mapFriends")).toBeNull();
    await fireEvent.press(screen.getByText("もう一度"));
    expect(refetch).toHaveBeenCalledTimes(2);
  });

  it("finds friends by handle and keeps the query on returning from their card", async () => {
    jest.mocked(useFriendsById).mockReturnValue({
      friend: create(social.FriendSchema, {
        user: { id: "friend", handle: "alice", displayName: "アリス" },
      }),
      another: create(social.FriendSchema, {
        user: { id: "another", handle: "bob", displayName: "ボブ" },
      }),
    });

    await renderMap();
    await fireEvent.press(screen.getByTestId("map-friend-list"));
    await fireEvent.changeText(screen.getByTestId("map-friend-search"), "＠ALICE");
    expect(screen.queryByTestId("map-friend-bob")).toBeNull();
    expect(screen.getByTestId("sharing-status-needsConsent")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-friend-alice"));
    // The offer stands where the friend's pin comes to be: it makes way while their card is open.
    expect(screen.queryByTestId("sharing-status-needsConsent")).toBeNull();
    await fireEvent.press(screen.getByTestId("map-sheet-back"));
    expect(screen.getByTestId("sharing-status-needsConsent")).toBeOnTheScreen();
    expect(screen.getByTestId("map-friend-search").props.value).toBe("＠ALICE");
    expect(screen.getByTestId("map-friend-alice")).toBeOnTheScreen();
    expect(screen.queryByTestId("map-friend-bob")).toBeNull();
  });

  it("fits all visible friend pins including this device once a location is available", async () => {
    await renderMap();
    expect(screen.getByTestId("map-show-everyone")).toBeDisabled();
    const { upsert, askSnapshot, setOwn } = useLocations.getState();
    await act(() => {
      upsert(
        create(geo.FriendLocationSchema, { userId: "friend", position: { lng: 139, lat: 35 } }),
      );
      // Pins arrive with the next frame, or with the next edit that does not wait.
      askSnapshot();
      setOwn({
        lng: 140,
        lat: 34,
        accuracyMeters: 10,
        speedMps: null,
        headingDegrees: null,
        recordedAt: 1000,
      });
    });
    await fireEvent.press(screen.getByTestId("map-show-everyone"));
    expect(mockFitBounds).toHaveBeenCalledWith([139, 34, 140, 35], expect.any(Object));
  });

  describe("on the way to a friend", () => {
    const stands = (lng: number, lat: number) =>
      act(() => {
        const { upsert, askSnapshot } = useLocations.getState();
        upsert(create(geo.FriendLocationSchema, { userId: "friend", position: { lng, lat } }));
        askSnapshot();
      });
    const press = () => fireEvent.press(screen.getByTestId("map-carousel-friend-alice"));
    /** The map is over Shibuya, close enough to see its streets. */
    const overShibuya = async () => {
      jest.mocked(useFriendsById).mockReturnValue({
        friend: create(social.FriendSchema, {
          user: { id: "friend", handle: "alice", displayName: "アリス" },
        }),
      });
      await renderMap();
      await act(() => mockMap.onDidFinishLoadingMap?.());
      await act(() =>
        mockMap.onRegionDidChange?.({
          nativeEvent: {
            center: [139.7, 35.66],
            zoom: STREETS_ZOOM,
            bearing: 0,
            pitch: 0,
            bounds: [139.69, 35.65, 139.71, 35.67],
          },
        }),
      );
    };

    it("is seen to travel: the farther the friend, the longer the flight", async () => {
      await overShibuya();
      await stands(139.701, 35.661);
      await press();
      expect(mockMove).toHaveBeenLastCalledWith(
        expect.objectContaining({ center: [139.701, 35.661], duration: 600 }),
      );
      await fireEvent.press(screen.getByTestId("map-sheet-close"));
      await stands(135.5, 34.7);
      await press();
      expect(mockMove).toHaveBeenLastCalledWith(
        expect.objectContaining({ center: [135.5, 34.7], duration: 2000 }),
      );
      expect(mockJump).not.toHaveBeenCalled();
    });

    it("is there at once for somebody who wants less motion", async () => {
      const asked = jest.spyOn(Reanimated, "useReducedMotion").mockReturnValue(true);
      await overShibuya();
      await stands(135.5, 34.7);
      await press();
      expect(mockJump).toHaveBeenCalledWith(expect.objectContaining({ center: [135.5, 34.7] }));
      expect(mockMove).not.toHaveBeenCalled();
      asked.mockRestore();
    });
  });

  it("opens a friend's profile from the map even without a location", async () => {
    jest.mocked(useFriendsById).mockReturnValue({
      friend: create(social.FriendSchema, {
        user: { id: "friend", handle: "alice", displayName: "アリス" },
      }),
    });

    await renderMap();
    await fireEvent.press(screen.getByTestId("map-friend-list"));
    await fireEvent.press(screen.getByTestId("map-friend-alice"));
    await fireEvent.press(screen.getByTestId("friend-card-profile"));

    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "alice" },
    });
  });
});

describe("the happenings layer", () => {
  const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };
  const pin = (recordedAt: number, precision = geo.GhostMode.PRECISE) =>
    create(geo.FriendLocationSchema, {
      userId: "aoi",
      precision,
      position: { lng: 139.7006, lat: 35.6595 },
      recordedAt: timestampFromMs(recordedAt),
    });
  const note = (startedAt: number, id = "activity:1") => ({
    id,
    kind: "post",
    user: create(common.UserSummarySchema, aoi),
    at: { lat: 35.6595, lng: 139.7006 },
    where: { id: `where-${id}`, is: "person" },
    startedAt,
    path: "/notes/1",
    emoji: "📝",
    title: "駅前のクレープ屋さん",
  });
  /** The server pushes a pin: it is on the map with the next frame. */
  const arrives = (location: geo.FriendLocation) => {
    useLocations.getState().upsert(location);
    jest.advanceTimersByTime(16);
  };
  /** The stickers on the map, by the pin or place they stand at. */
  const drawn = () =>
    screen.queryAllByTestId(/^happening-(pin|place):/).map(({ props }) => props.testID);

  beforeEach(() => {
    jest.useFakeTimers({ now: 1_800_000_000_000 });
    jest.mocked(useFriendsById).mockReturnValue({
      aoi: create(social.FriendSchema, { user: aoi }),
    });
  });
  afterEach(() => jest.useRealTimers());

  async function map() {
    await renderMap();
    await fireEvent(screen.getByTestId("map-screen"), "layout", {
      nativeEvent: { layout: { width: 390, height: 844 } },
    });
  }
  it("draws nothing under a card of the status line, and what was there again once it is gone", async () => {
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    await map();
    await act(async () => arrives(pin(now)));
    expect(drawn()).toEqual(["happening-pin:aoi"]);
    // The friend stands in the middle of the map, and so does the card now.
    await fireEvent(screen.getByTestId("map-status"), "layout", {
      nativeEvent: { layout: { x: 0, y: 300, width: 310, height: 200 } },
    });
    const holds = (width: number, height: number) =>
      fireEvent(screen.getByTestId("map-status-line"), "contentSizeChange", width, height);
    await holds(286, 200);
    expect(drawn()).toEqual([]);
    await holds(0, 0);
    expect(drawn()).toEqual(["happening-pin:aoi"]);
  });

  it("says whose a pin is once streets are told apart, and of the open one at any zoom", async () => {
    const restsAt = (zoom: number) =>
      act(async () =>
        mockMap.onRegionDidChange?.({
          nativeEvent: {
            center: [139.7, 35.66],
            zoom,
            bearing: 0,
            pitch: 0,
            bounds: [139.6, 35.6, 139.8, 35.7],
            userInteraction: true,
          },
        }),
      );
    await map();
    await act(async () => arrives(pin(Date.now() - 60_000)));
    await restsAt(12);
    expect(screen.queryByTestId("pin-name")).toBeNull();
    await restsAt(13);
    expect(screen.getByTestId("pin-name")).toHaveTextContent("あおい");
    await restsAt(12);
    await fireEvent.press(screen.getByTestId("friend-pin-aoi"));
    expect(screen.getByTestId("pin-name")).toHaveTextContent("あおい");
  });

  it("draws who is lower on the screen in front, whichever way the map is turned", async () => {
    const ren = { id: "ren", handle: "ren", displayName: "れん" };
    jest.mocked(useFriendsById).mockReturnValue({
      aoi: create(social.FriendSchema, { user: aoi }),
      ren: create(social.FriendSchema, { user: ren }),
    });
    const turnTo = (bearing: number) =>
      act(async () =>
        mockMap.onRegionDidChange?.({
          nativeEvent: {
            center: [139.7006, 35.66],
            zoom: 15,
            bearing,
            pitch: 0,
            bounds: [139.69, 35.65, 139.71, 35.67],
            userInteraction: true,
          },
        }),
      );
    const fromBehind = () =>
      screen
        .getAllByTestId(/^friend-(aoi|ren)$/)
        .map(({ props }) => ({ id: props.testID, z: StyleSheet.flatten(props.style).zIndex }))
        .sort((a, b) => a.z - b.z)
        .map(({ id }) => id);
    await map();
    await act(async () => {
      arrives(pin(Date.now() - 60_000));
      arrives({
        ...pin(Date.now() - 60_000),
        userId: "ren",
        position: create(geo.FriendLocationSchema, { position: { lng: 139.7006, lat: 35.6635 } })
          .position,
      });
    });
    await turnTo(0);
    expect(fromBehind()).toEqual(["friend-ren", "friend-aoi"]);
    await turnTo(180);
    expect(fromBehind()).toEqual(["friend-aoi", "friend-ren"]);
  });

  it("fans a stack out around it, each with their name, until the map is tapped", async () => {
    const ren = { id: "ren", handle: "ren", displayName: "れん" };
    jest.mocked(useFriendsById).mockReturnValue({
      aoi: create(social.FriendSchema, { user: aoi }),
      ren: create(social.FriendSchema, { user: ren }),
    });
    const pinned = () =>
      screen.queryAllByTestId(/^friend-pin-/).map(({ props }) => props.testID as string);
    await map();
    await act(async () => {
      arrives(pin(Date.now() - 60_000));
      arrives({ ...pin(Date.now() - 60_000), userId: "ren" });
    });
    const stack = () => screen.getByTestId("crowd-pin");
    expect(stack()).toBeCollapsed();
    expect(pinned()).toEqual([]);
    await fireEvent.press(stack());
    expect(stack()).toBeExpanded();
    expect(pinned()).toEqual(["friend-pin-aoi", "friend-pin-ren"]);
    expect(screen.getAllByTestId("pin-name").map(({ props }) => props.children)).toEqual([
      "あおい",
      "れん",
    ]);
    // Neither the camera nor a sheet: nothing else on the map moves.
    expect(mockMove).not.toHaveBeenCalled();
    expect(mockFitBounds).not.toHaveBeenCalled();
    expect(screen.queryByTestId("map-sheet-close")).toBeNull();

    await act(async () => mockMap.onPress?.({ nativeEvent: { lngLat: [139.6, 35.6] } }));
    expect(pinned()).toEqual([]);
    await fireEvent.press(stack());
    await fireEvent.press(stack());
    expect(pinned()).toEqual([]);

    await fireEvent.press(stack());
    await fireEvent.press(screen.getByTestId("friend-pin-ren"));
    expect(screen.getByTestId("friend-card")).toBeTruthy();

    // Whoever's card is open has a pin of their own; closed, the two are a stack again, as before the tap.
    expect(screen.queryByTestId("crowd-pin")).toBeNull();
    await fireEvent.press(screen.getByTestId("map-sheet-close"));
    expect(stack()).toBeCollapsed();
    expect(pinned()).toEqual([]);
  });

  it("draws what a friend did at their pin, and opens it", async () => {
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    expect(drawn()).toEqual(["happening-pin:aoi"]);
    await fireEvent.press(screen.getByTestId("happening"));
    expect(router.push).toHaveBeenCalledWith("/notes/1");
  });

  it("says nothing of a call they joined after they were last seen: a frozen pin tells nothing", async () => {
    const now = Date.now();
    arrives(pin(now - 60_000));
    const joined = {
      ...note(now - 30_000, "call:1:aoi"),
      kind: "together",
      at: "pin",
      where: undefined,
      room: "call:1",
    };
    const rooms = new Set(["call:1"]);
    mockSources.mockReturnValue({ happenings: [joined], rooms });
    await map();
    expect(drawn()).toEqual([]);
    await act(() => arrives(pin(now - 1_000)));
    expect(drawn()).toEqual(["happening-pin:aoi"]);
  });

  it("offers to take the viewer's own thing off the map, and nobody else's", async () => {
    const now = Date.now();
    useSessionStore.setState({
      state: { status: "signedIn", me: { user: { id: "me" } } } as never,
    });
    const mine = {
      ...note(now - 60_000),
      user: create(common.UserSummarySchema, { id: "me", handle: "me" }),
    };
    const theirs = { ...note(now - 60_000, "activity:2"), title: "あおいの" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [mine, theirs] });
    arrives(pin(now - 30_000));
    await map();
    await fireEvent.press(screen.getAllByTestId("happening")[0] as never);
    expect(screen.getAllByTestId(/^happening-.+-menu$/)).toHaveLength(1);
    await fireEvent.press(screen.getByTestId(/^happening-.+-menu$/));
    expect(screen.getByText("地図から外す")).toBeOnTheScreen();
  });

  it("takes away what the server took back, in the middle of its burst too", async () => {
    const now = Date.now();
    arrives(pin(now - 60_000));
    await map();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(Date.now())] });
    await act(() => arrives(pin(now - 1_000)));
    await act(() => jest.advanceTimersByTime(10));
    expect(screen.getByTestId("happening-pop")).toBeOnTheScreen();
    expect(drawn()).toHaveLength(1);
    // Only the server's word takes it away, in mid-animation too.
    mockSources.mockReturnValue({ ...NOTHING, happenings: [] });
    await act(() => arrives(pin(now, geo.GhostMode.BLURRED)));
    expect(screen.queryByTestId("happening-pop")).toBeNull();
    expect(drawn()).toEqual([]);
    expect(useHappenings.getState().layer.people).toEqual({});
  });

  it("puts a ring around who has a story, and takes it away with what was taken back", async () => {
    const now = Date.now();
    const story = { ...note(now - 50_000, "story:1"), kind: "story", emoji: "📸" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000), story] });
    arrives(pin(now - 30_000));
    await map();
    expect(screen.getByTestId("ring-story")).toBeOnTheScreen();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    await act(() => arrives(pin(now - 20_000)));
    expect(screen.queryByTestId("ring-story")).toBeNull();
    expect(drawn()).toEqual(["happening-pin:aoi"]);
  });

  it("plays nothing again that was there before every feature had answered", async () => {
    const now = Date.now();
    arrives(pin(now));
    mockSources.mockReturnValue({ ...NOTHING, happenings: undefined });
    await map();
    expect(useHappenings.getState().layer.shown).toEqual([]);
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    await act(() => arrives(pin(now)));
    await act(() => jest.advanceTimersByTime(1_000));
    expect(useHappenings.getState().layer.shown).toHaveLength(1);
    expect(screen.queryByTestId("happening-pop")).toBeNull();
  });

  it("lets two posts at one pin take turns, and opens the one whose card is tapped", async () => {
    const now = Date.now();
    arrives(pin(now - 60_000));
    await map();
    const posts = [
      { ...note(Date.now(), "activity:1"), title: "いち" },
      { ...note(Date.now() + 1, "activity:2"), title: "に", path: "/notes/2" },
    ];
    mockSources.mockReturnValue({ ...NOTHING, happenings: posts });
    await act(() => arrives(pin(now - 1_000)));
    await act(() => jest.advanceTimersByTime(1_000));
    expect(screen.getAllByTestId("happening-pop")).toHaveLength(1);
    expect(screen.getByText("に")).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(4_000));
    expect(screen.getByText("いち")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("happening-pop"));
    expect(router.push).toHaveBeenCalledWith("/notes/1");
    // It has its whole time, from when its turn came.
    await act(() => jest.advanceTimersByTime(3_000));
    expect(screen.getByText("いち")).toBeOnTheScreen();
    await act(() => jest.advanceTimersByTime(2_000));
    expect(screen.queryByTestId("happening-pop")).toBeNull();
  });

  it("plays a friend's reel for a check-in, which has no screen of its own", async () => {
    const now = Date.now();
    const visit = { ...note(now - 60_000), kind: "other", path: "" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [visit] });
    arrives(pin(now - 30_000));
    await map();
    await fireEvent.press(screen.getByTestId("happening"));
    expect(await screen.findByTestId("reel-item")).toBeOnTheScreen();
    expect(screen.getByText("渋谷カフェにいた")).toBeOnTheScreen();
    // Whose it is: their face (without a picture, the first letter) beside their name.
    const sheet = within(screen.getByTestId("map-sheet"));
    expect(sheet.getByText("あおい")).toBeOnTheScreen();
    expect(sheet.getByText("あ")).toBeOnTheScreen();
    expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139.7, 35.66] }));
    expect(mockSeen).toHaveBeenCalledWith({ activityIds: ["v1"] });
    // It has no page of its own: what opens is the spot.
    await fireEvent.press(screen.getByTestId("reel-open"));
    expect(router.push).toHaveBeenCalledWith("/map?at=35.66%2C139.7");
    // One item: after its time the reel is over, and the map is as before.
    await act(() => jest.advanceTimersByTime(6_100));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(useHappenings.getState().playing).toBeNull();
  });

  it("closes a friend's reel when what plays left the map", async () => {
    const visit = { ...note(Date.now() - 60_000), kind: "other", path: "" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [visit] });
    arrives(pin(Date.now() - 30_000));
    await map();
    await fireEvent.press(screen.getByTestId("happening"));
    expect(await screen.findByTestId("reel-item")).toBeOnTheScreen();
    await act(() => {
      applyFeedEvent(queryClient, "ja", {
        event: { case: "goneWhereId", value: "elsewhere" },
        goneReadNumber: 0n,
      });
      jest.advanceTimersByTime(10);
    });
    expect(screen.getByTestId("reel-item")).toBeOnTheScreen();
    await act(() => {
      applyFeedEvent(queryClient, "ja", {
        event: { case: "goneWhereId", value: "where-v1" },
        goneReadNumber: 0n,
      });
      jest.advanceTimersByTime(10);
    });
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(useHappenings.getState().playing).toBeNull();
  });

  it("ends a friend's reel, and takes them off the place it stands them at, when they hide", async () => {
    const now = Date.now();
    const visit = { ...note(now - 60_000), kind: "other", path: "" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [visit] });
    arrives(pin(now - 30_000));
    await map();
    await fireEvent.press(screen.getByTestId("happening"));
    expect(await screen.findByTestId("reel-item")).toBeOnTheScreen();
    await act(() => arrives(pin(now, geo.GhostMode.BLURRED)));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(useHappenings.getState().playing).toBeNull();
  });

  it("stands a plan at its place as a flag that is nobody's, and opens its card", async () => {
    const now = Date.now();
    const plan = {
      ...note(now + 7_200_000, "plan:1"),
      kind: "plan",
      user: undefined,
      at: { lat: 35.6595, lng: 139.7006 },
      path: "/plans/1",
      flag: { kind: "plan", id: "1" },
      title: "花火",
    };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [plan] });
    await map();
    expect(drawn()).toEqual(["happening-place:plan:1"]);
    // The flag tells how long is left.
    expect(JSON.stringify(screen.toJSON())).toContain("あと2時間");
    await fireEvent.press(screen.getByTestId("happening"));
    expect(await screen.findByTestId("flag-card")).toHaveTextContent(/河川敷/);
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/花火/);
    // Its head has the plan's own tile: the day, as it has no emoji of its own.
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/1月24/);
    // Answered there, or on its page.
    expect(screen.getByTestId("action-join")).toBeOnTheScreen();
    expect(screen.getByTestId("action-wayThere")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("flag-page"));
    expect(router.push).toHaveBeenCalledWith("/plans/1");
  });

  it("opens a trip from the list with its whole way in view, and leads back to the list", async () => {
    const now = Date.now();
    const trip = {
      ...note(now - 60_000, "trip:1"),
      kind: "trip",
      way: {
        points: [
          { lat: 35.6, lng: 139.6 },
          { lat: 35.7, lng: 139.7 },
        ],
        along: [],
      },
    };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [trip] });
    arrives(pin(now - 30_000));
    await map();
    await fireEvent.press(screen.getByTestId("happenings-list"));
    await fireEvent.press(screen.getByTestId("happening-trip"));
    const [bounds, { padding }] = mockFitBounds.mock.calls.at(-1);
    expect(bounds).toEqual([139.6, 35.6, 139.7, 35.7]);
    // Paddings as high as the map would show half the country instead.
    expect(padding.top + padding.bottom).toBeLessThanOrEqual(844 - 140);
    await fireEvent.press(screen.getByTestId("map-sheet-back"));
    expect(screen.getByTestId("happening-trip")).toBeOnTheScreen();
    expect(screen.queryByTestId("map-sheet-back")).toBeNull();
  });

  it("flies between two friends who bumped only while both are seen", async () => {
    const now = Date.now();
    const mei = { id: "mei", handle: "mei", displayName: "めい" };
    jest.mocked(useFriendsById).mockReturnValue({
      aoi: create(social.FriendSchema, { user: aoi }),
      mei: create(social.FriendSchema, { user: mei }),
    });
    const at = (userId: string, when: number, precision = geo.GhostMode.PRECISE) =>
      act(() => arrives({ ...pin(when, precision), userId }));
    const bump = (id: string) =>
      act(() =>
        mockFrame({
          topic: "",
          body: {
            case: "social",
            value: {
              event: {
                case: "friendsBumped",
                value: { id, participants: [aoi, mei], createdAt: timestampFromMs(now) },
              },
            },
          },
        }),
      );
    await at("aoi", now - 60_000);
    await at("mei", now - 60_000);
    await map();
    // Mei froze her pin: it is never renewed.
    await bump("1");
    await at("aoi", now + 1_000);
    await act(() => jest.advanceTimersByTime(7_000));
    expect(screen.queryAllByText("🤝", { includeHiddenElements: true })).toEqual([]);
    // Both confirmed: it flies, and is gone with the first who hides.
    await at("mei", now + 1_000);
    await bump("2");
    expect(screen.queryAllByText("🤝", { includeHiddenElements: true }).length).toBeGreaterThan(0);
    await at("mei", now + 2_000, geo.GhostMode.BLURRED);
    expect(screen.queryAllByText("🤝", { includeHiddenElements: true })).toEqual([]);
    await at("mei", now + 3_000);
    expect(screen.queryAllByText("🤝", { includeHiddenElements: true })).toEqual([]);
  });

  it("is calm on request, and lists everything for a screen reader", async () => {
    jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    await fireEvent.press(screen.getByTestId("happenings-list"));
    expect(screen.getByTestId("happening-post")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-more"));
    await fireEvent.press(screen.getByTestId("map-calm"));
    expect(drawn()).toEqual([]);
    expect(useHappenings.getState().calm).toBe(true);
    // Its bar says so, and leaves it.
    expect(screen.getByTestId("calm-bar")).toHaveTextContent(/しずかなマップ/);
    await fireEvent.press(screen.getByTestId("calm-close"));
    expect(screen.queryByTestId("calm-bar")).toBeNull();
    expect(useHappenings.getState().calm).toBe(false);
  });

  it("leaves with the account", async () => {
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    expect(useHappenings.getState().layer.shown).toHaveLength(1);
    // The map is off the screen by then, and nothing of it stays in memory.
    await screen.unmount();
    await act(() => lifecycle.forget());
    expect(useHappenings.getState().layer.shown).toEqual([]);
  });
});
