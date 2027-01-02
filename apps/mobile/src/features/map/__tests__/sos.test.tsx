import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { create, geo, social } from "@tokuly/api";
import { mapKeys, sosTold } from "@tokuly/core/map";
import { useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { AppState } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import { fireGestureHandler, getByGestureTestId } from "react-native-gesture-handler/jest-utils";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import lifecycle from "../lifecycle";
import { useLocations } from "../locations-store";
import { MapScreen } from "../map-screen";
import { SosCountdown } from "../sos";

jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
const mockMove = jest.fn();
jest.mock("@maplibre/maplibre-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  const Stub = ({ children }: { children?: ReactNode }) =>
    require("react").createElement(View, null, children);
  return {
    Map: Stub,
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
// Nobody posted today, and that is known: what is under the row of stories is not held for it.
jest.mock("#/features/stories/day", () => ({
  useDayRow: () => ({ reels: [], isPending: false, unread: [] }),
}));
jest.mock("#/lib/map-style", () => ({ useMapStyle: () => ({}) }));
jest.mock("../happenings/sources", () => ({
  useHappeningSources: () => ({ happenings: [], withdrawn: new Set(), rooms: new Set() }),
}));

const mockGetActiveSos = jest.fn();
const mockTriggerSos = jest.fn();
const mockResolveSos = jest.fn(async (_request: unknown) => ({}));
const mockListFriends = jest.fn();
jest.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      getActiveSos: () => mockGetActiveSos(),
      triggerSos: (request: unknown) => mockTriggerSos(request),
      resolveSos: (request: unknown) => mockResolveSos(request),
      recordMapView: async () => ({}),
      listFriends: () => mockListFriends(),
      getGhostSettings: async () => ({ overrides: {} }),
      listActiveTrips: async () => ({ trips: [] }),
    }),
  }),
}));

const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };
const theirs = create(geo.SosSchema, {
  id: "s1",
  user: aoi,
  message: "道にまよった",
  startedAt: timestampFromMs(Date.now()),
});
const WHY_NOT = "おたがいの正確な位置が見えているときだけ、距離・ルート・「向かう」が使えるよ";
const mine = create(geo.SosSchema, {
  id: "s2",
  user: { id: "me" },
  startedAt: timestampFromMs(Date.now()),
  notifiedUserIds: ["aoi", "mio"],
});
const running = (friends: geo.Sos[] = [], own?: geo.Sos) =>
  create(geo.GetActiveSosResponseSchema, { friends, mine: own });

let queryClient = testQueryClient();
beforeEach(() => {
  jest.clearAllMocks();
  queryClient = testQueryClient();
  lifecycle.forget?.();
  useLocations.getState().clear();
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  mockGetActiveSos.mockResolvedValue(running());
  mockListFriends.mockResolvedValue({
    friends: [create(social.FriendSchema, { user: aoi, reach: { messages: true, calls: true } })],
  });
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
          <SosCountdown />
        </QueryClientProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>,
  );
const push = (sos: geo.Sos) => act(async () => sosTold(queryClient, sos, "me"));

describe("a friend's SOS", () => {
  it("takes the line kept for it, leads to them, and says in their card when it is over", async () => {
    await show();
    const room = screen.getByTestId("map-status").props.style;
    mockGetActiveSos.mockResolvedValue(running([theirs]));
    await push(theirs);
    await waitFor(() => expect(screen.getByTestId("sos-friend")).toBeOnTheScreen());
    expect(screen.getByTestId("sos-friend")).toHaveTextContent(
      /あおいさんがSOSを出してる！.*道にまよった/,
    );
    expect(screen.getByTestId("map-status").props.style).toEqual(room);

    await fireEvent.press(screen.getByTestId("sos-friend"));
    expect(screen.getByTestId("sos-answer")).toHaveTextContent(/道にまよった/);
    expect(within(screen.getByTestId("sos-answer")).getByTestId("main-message")).toBeEnabled();
    // Heading there follows the card's own button: neither while they are not seen, and both say why.
    await fireEvent.press(screen.getByTestId("main-wayThere"));
    expect(said).toHaveBeenLastCalledWith(WHY_NOT);
    await fireEvent.press(screen.getByTestId("action-wayThere"));
    expect(jest.mocked(said).mock.calls.slice(-2)).toEqual([[WHY_NOT], [WHY_NOT]]);
    expect(screen.queryByTestId("trip-start")).toBeNull();
    mockGetActiveSos.mockResolvedValue(running());
    await push(create(geo.SosSchema, { ...theirs, resolvedAt: timestampFromMs(Date.now()) }));
    await waitFor(() => expect(screen.queryByTestId("sos-friend")).toBeNull());
    expect(screen.getByTestId("sos-answer")).toHaveTextContent(/あおいさんのSOSは解除されたよ/);

    // They need help again while the card is open: it does not go on saying that all is well.
    const again = create(geo.SosSchema, { ...theirs, id: "s3", message: "まだこわい" });
    mockGetActiveSos.mockResolvedValue(running([again]));
    await push(again);
    await waitFor(() =>
      expect(screen.getByTestId("sos-answer")).toHaveTextContent(
        /あおいさんがSOSを出してる！.*まだこわい/,
      ),
    );
  });

  it("opened from its push names the person before the friends are read, and goes to them once their pin is there", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ sos: "s1" });
    mockListFriends.mockReturnValue(new Promise(() => {}));
    mockGetActiveSos.mockResolvedValue(running([theirs]));
    await show();
    await waitFor(() => expect(screen.getByTestId("sos-answer")).toBeOnTheScreen());
    expect(screen.getByTestId("map-sheet")).toHaveTextContent(/あおい/);
    // The address is the plain map again: the same push can be tapped twice.
    expect(mockSetParams).toHaveBeenCalledWith(expect.objectContaining({ sos: undefined }));
    expect(mockMove).not.toHaveBeenCalled();
    await act(async () =>
      useLocations.getState().upsert(
        create(geo.FriendLocationSchema, {
          userId: "aoi",
          position: { lng: 139, lat: 35 },
          recordedAt: timestampFromMs(Date.now()),
        }),
      ),
    );
    await waitFor(() =>
      expect(mockMove).toHaveBeenCalledWith(expect.objectContaining({ center: [139, 35] })),
    );
    expect(screen.getByTestId("friend-pin-aoi")).toHaveTextContent(/SOS/);
    // Seen, but this device shares no position: refused as on the card.
    await fireEvent.press(screen.getByTestId("main-wayThere"));
    expect(said).toHaveBeenLastCalledWith("じぶんの位置情報をオンにしてね。");
    expect(screen.queryByTestId("trip-start")).toBeNull();
    // The way there is the trip of the card's own action: they are told that help is coming.
    await act(async () => useLocations.setState({ own: { lng: 139.1, lat: 35 } as never }));
    await fireEvent.press(screen.getByTestId("main-wayThere"));
    await waitFor(() => expect(screen.getByTestId("trip-start")).toBeOnTheScreen());
  });

  it("that is over, or was another account's, is one line and no card", async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ sos: "s1" });
    await show();
    await waitFor(() => expect(said).toHaveBeenCalledWith("いまはマップで見られないよ"));
    expect(screen.queryByTestId("map-sheet")).toBeNull();
  });
});

describe("my own SOS", () => {
  const hold = async () => {
    await fireEvent.press(screen.getByTestId("map-more"));
    await fireEvent.press(screen.getByTestId("map-sos"));
    await act(() =>
      fireGestureHandler(getByGestureTestId("sos-hold"), [
        { state: State.BEGAN },
        { state: State.ACTIVE },
        { state: State.END },
      ]),
    );
  };

  it("is held, counts down, goes out with its words and is ended", async () => {
    await show();
    await hold();
    expect(screen.getByTestId("sos-countdown")).toHaveTextContent("5");
    expect(mockTriggerSos).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("sos-message"), " まいご ");
    mockTriggerSos.mockResolvedValue({ sos: mine });
    mockGetActiveSos.mockResolvedValue(running([], mine));
    await fireEvent.press(screen.getByTestId("sos-send"));
    await waitFor(() => expect(screen.getAllByTestId("sos-mine").length).toBeGreaterThan(0));
    expect(mockTriggerSos).toHaveBeenCalledTimes(1);
    expect(mockTriggerSos).toHaveBeenCalledWith({ message: "まいご" });
    expect(screen.queryByTestId("sos-hold")).toBeNull();

    mockGetActiveSos.mockResolvedValue(running());
    await fireEvent.press(screen.getAllByTestId("sos-resolve")[0] as never);
    await waitFor(() => expect(screen.queryByTestId("sos-mine")).toBeNull());
    expect(mockResolveSos).toHaveBeenCalledWith({ sosId: "s2" });
    expect(queryClient.getQueryData<geo.GetActiveSosResponse>(mapKeys.sos)?.mine).toBeUndefined();
  });

  it("taken back sends nothing", async () => {
    await show();
    await hold();
    await fireEvent.press(screen.getByTestId("sos-cancel"));
    await waitFor(() => expect(screen.queryByTestId("sos-countdown")).toBeNull());
    expect(mockTriggerSos).not.toHaveBeenCalled();
    // What the countdown still heard as it was taken back does not start it again.
    await act(async () => {
      for (const [, listener] of jest.mocked(AppState.addEventListener).mock.calls)
        listener("background");
    });
    expect(mockTriggerSos).not.toHaveBeenCalled();
    expect(screen.queryByTestId("sos-countdown")).toBeNull();
  });

  it("goes out at once when the app is left while it counts down", async () => {
    mockTriggerSos.mockResolvedValue({ sos: mine });
    await show();
    await hold();
    await act(async () => {
      for (const [, listener] of jest.mocked(AppState.addEventListener).mock.calls)
        listener("background");
    });
    await waitFor(() => expect(mockTriggerSos).toHaveBeenCalledTimes(1));
  });

  it("that did not go out says so and stays until it is sent again", async () => {
    await show();
    await hold();
    mockTriggerSos.mockRejectedValueOnce(new Error("no network"));
    await fireEvent.press(screen.getByTestId("sos-send"));
    await waitFor(() => expect(screen.getByTestId("sos-failed")).toBeOnTheScreen());
    expect(screen.queryByTestId("sos-mine")).toBeNull();
    mockTriggerSos.mockResolvedValue({ sos: mine });
    mockGetActiveSos.mockResolvedValue(running([], mine));
    await fireEvent.press(screen.getByTestId("sos-send"));
    await waitFor(() => expect(screen.getAllByTestId("sos-mine").length).toBeGreaterThan(0));
    expect(mockTriggerSos).toHaveBeenCalledTimes(2);
  });
});
