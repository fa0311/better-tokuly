import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, geo, social } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { AccessibilityInfo } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { testQueryClient } from "#/testing/query";
import { useFriendsById } from "../data";
import { clearHappenings, useHappenings } from "../happenings";
import { useSprites } from "../happenings/sprites";
import lifecycle from "../lifecycle";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { useSharing } from "../sharing";

// The map is the device's.
const mockFitBounds = jest.fn();
const mockEaseTo = jest.fn();
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: Stub,
    Camera: React.forwardRef((_props: unknown, ref: unknown) => {
      React.useImperativeHandle(ref, () => ({ fitBounds: mockFitBounds, easeTo: mockEaseTo }));
      return null;
    }),
    GeoJSONSource: ({ id, children, ...props }: { id: string; children?: ReactNode }) =>
      require("react").createElement(View, { testID: id, ...props }, children),
    Images: () => null,
    Layer: ({ id }: { id: string }) => require("react").createElement(View, { testID: id }),
    Marker: Stub,
  };
});
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn() },
  useFocusEffect: () => undefined,
  useLocalSearchParams: jest.fn(() => ({})),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../data", () => ({
  ...jest.requireActual("../data"),
  useFriendsById: jest.fn(),
  useGhostSettings: () => ({ data: undefined }),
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
                  location: { lat: 35.66, lng: 139.7 },
                },
              },
            ],
          },
        ],
      }),
      markMapStorySeen: (request: unknown) => mockSeen(request),
    }),
  }),
}));
const NOTHING = { happenings: [], withdrawn: new Set(), viewerRooms: new Set() };

beforeEach(() => {
  jest.clearAllMocks();
  mockSources.mockReturnValue(NOTHING);
  clearHappenings();
  useSprites.setState({}, true);
  useLocations.getState().clear();
  jest.mocked(useFriendsById).mockReturnValue({});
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
    delivery: { acceptedAt: null, missed: 0 },
  });
});

const renderMap = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MapScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

describe("MapScreen", () => {
  it("shows the sharing state without opening anything, and opens its card on a tap", async () => {
    await renderMap();
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    await fireEvent.press(screen.getByTestId("sharing-status-needsConsent"));
    expect(screen.getByTestId("sharing-needsConsent")).toBeOnTheScreen();
  });

  it("says that positions do not get through below the other notices, so that none of them moves", async () => {
    const access = useSharing.getState().access;
    if (access) useSharing.setState({ access: { ...access, foreground: "granted" }, choice: "on" });
    jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
    await renderMap();
    await act(() => useSharing.setState({ delivery: { acceptedAt: null, missed: 2 } }));
    const shown = JSON.stringify(screen.toJSON());
    expect(screen.getAllByTestId("sharing-status-undelivered")).toHaveLength(1);
    expect(shown.indexOf('"happenings-list"')).toBeGreaterThan(-1);
    expect(shown.indexOf('"sharing-status-undelivered"')).toBeGreaterThan(
      shown.indexOf('"happenings-list"'),
    );
  });

  it("puts the card away with ×, leaving the map clear", async () => {
    await renderMap();
    await fireEvent.press(screen.getByTestId("map-ghost"));
    expect(screen.getByTestId("ghost-panel")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-sheet-close"));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(screen.queryByTestId("sharing-needsConsent")).toBeNull();
  });

  it("opens the panel its address names, once", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValueOnce({ panel: "ghost" });
    await renderMap();
    expect(screen.getByTestId("ghost-panel")).toBeOnTheScreen();
    expect(router.setParams).toHaveBeenCalledWith({ panel: undefined });
  });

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
    expect(screen.getByTestId("map-friend-list-empty")).toBeOnTheScreen();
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
    await fireEvent.press(screen.getByTestId("map-friend-alice"));
    await fireEvent.press(screen.getByTestId("map-sheet-back"));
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
    at: "pin",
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
  const layers = () =>
    screen.queryAllByTestId(/^happening (pin|place):/).map((layer) => layer.props.testID);
  const drawn = () =>
    screen.getByTestId("happenings").props.data.features.map((f: GeoJSON.Feature) => f.properties);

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
  /** The engine's pictures are the device's: every look has one here. */
  async function draw() {
    await act(() => {
      const state = useHappenings.getState().layer.shown;
      const all = new Proxy(
        {},
        {
          get: (_t, look) => ({ name: String(look), uri: "data:", scale: 1, done: true }),
          has: () => true,
        },
      );
      expect(state).toBeDefined();
      useSprites.setState(all, true);
    });
  }

  it("draws what a friend did at their pin, and opens it", async () => {
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    await draw();
    expect(drawn()).toEqual([expect.objectContaining({ key: "pin:aoi" })]);
    await fireEvent(screen.getByTestId("happenings"), "press", {
      stopPropagation() {},
      nativeEvent: { features: [{ properties: { key: "pin:aoi" } }] },
    });
    expect(router.push).toHaveBeenCalledWith("/notes/1");
  });

  it("draws nothing they did after they were last seen: a frozen pin tells nothing", async () => {
    const now = Date.now();
    arrives(pin(now - 60_000));
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 30_000)] });
    await map();
    await draw();
    expect(drawn()).toEqual([]);
  });

  it("takes everything of theirs away with the precise pin, in the middle of its burst too", async () => {
    const now = Date.now();
    arrives(pin(now - 60_000));
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 30_000)] });
    await map();
    await draw();
    await act(() => arrives(pin(now - 1_000)));
    await act(() => jest.advanceTimersByTime(10));
    expect(screen.getByTestId("happening-pop")).toBeOnTheScreen();
    expect(layers()).toHaveLength(1);
    await act(() => arrives(pin(now, geo.GhostMode.BLURRED)));
    expect(screen.queryByTestId("happening-pop")).toBeNull();
    expect(drawn()).toEqual([]);
    // The engine draws new data half a second later; a layer that is gone, not at all.
    expect(layers()).toEqual([]);
    expect(useHappenings.getState().layer.people).toEqual({});
  });

  it("takes the picture of what was taken back away at once, while the pin keeps its others", async () => {
    const now = Date.now();
    const story = { ...note(now - 50_000, "story:1"), kind: "story", emoji: "📸" };
    const happenings = [note(now - 60_000), story];
    mockSources.mockReturnValue({ ...NOTHING, happenings });
    arrives(pin(now - 30_000));
    await map();
    await draw();
    const [before] = layers();
    expect(before).toMatch(/^happening pin:aoi /);
    mockSources.mockReturnValue({ ...NOTHING, happenings, withdrawn: new Set(["story:1"]) });
    await act(() => arrives(pin(now - 20_000)));
    expect(layers()).toHaveLength(1);
    expect(layers()).not.toContain(before);
    // A new position changes nothing of what is drawn: the layer stays.
    const [after] = layers();
    await act(() => arrives(pin(now - 10_000)));
    expect(layers()).toEqual([after]);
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
    await draw();
    const posts = [
      { ...note(now - 30_000, "activity:1"), title: "いち" },
      { ...note(now - 20_000, "activity:2"), title: "に", path: "/notes/2" },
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
    await draw();
    await fireEvent(screen.getByTestId("happenings"), "press", {
      stopPropagation() {},
      nativeEvent: { features: [{ properties: { key: "pin:aoi" } }] },
    });
    expect(await screen.findByTestId("reel-item")).toBeOnTheScreen();
    expect(screen.getByText("渋谷カフェにいた")).toBeOnTheScreen();
    expect(mockEaseTo).toHaveBeenCalledWith(expect.objectContaining({ center: [139.7, 35.66] }));
    expect(mockSeen).toHaveBeenCalledWith({ activityIds: ["v1"] });
    // One item: after its time the reel is over, and the map is as before.
    await act(() => jest.advanceTimersByTime(6_100));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(useHappenings.getState().playing).toBeNull();
  });

  it("ends a friend's reel, and takes them off the place it stands them at, when they hide", async () => {
    const now = Date.now();
    const visit = { ...note(now - 60_000), kind: "other", path: "" };
    mockSources.mockReturnValue({ ...NOTHING, happenings: [visit] });
    arrives(pin(now - 30_000));
    await map();
    await draw();
    await fireEvent(screen.getByTestId("happenings"), "press", {
      stopPropagation() {},
      nativeEvent: { features: [{ properties: { key: "pin:aoi" } }] },
    });
    expect(await screen.findByTestId("reel-item")).toBeOnTheScreen();
    await act(() => arrives(pin(now, geo.GhostMode.BLURRED)));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
    expect(useHappenings.getState().playing).toBeNull();
  });

  it("is calm on request, and lists everything for a screen reader", async () => {
    jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    await draw();
    await fireEvent.press(screen.getByTestId("happenings-list"));
    expect(screen.getByTestId("happening-post")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("map-calm"));
    expect(drawn()).toEqual([]);
    expect(useHappenings.getState().calm).toBe(true);
  });

  it("leaves with the account", async () => {
    const now = Date.now();
    mockSources.mockReturnValue({ ...NOTHING, happenings: [note(now - 60_000)] });
    arrives(pin(now - 30_000));
    await map();
    expect(useHappenings.getState().layer.shown).toHaveLength(1);
    await act(() => lifecycle.forget());
    expect(useHappenings.getState().layer.shown).toEqual([]);
  });
});
