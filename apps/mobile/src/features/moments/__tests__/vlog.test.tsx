import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, fromDate, moments } from "@tokuly/api";
import { zonedDate } from "@tokuly/core/format";
import { videoLook, vlogTime } from "@tokuly/core/moments";
import { router } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { GestureHandlerRootView, State } from "react-native-gesture-handler";
import {
  createGestureController,
  fireGestureHandler,
  getByGestureTestId,
} from "react-native-gesture-handler/jest-utils";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { keep, sendOut } from "#/features/media/keep";
import { useSessionStore } from "#/features/session/store";
import { VlogViewerScreen } from "#/features/stories/viewer-screen";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { DayVlogs } from "../day";
import { VlogCaptureScreen } from "../vlog/capture-screen";
import { useMyVlogs } from "../vlog/data";
import { VlogDetailScreen } from "../vlog/detail-screen";
import { VlogScreen } from "../vlog/vlog-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => mockParams,
  useNavigation: () => ({ setOptions: jest.fn() }),
  useIsFocused: () => true,
}));

const mockListeners = new Map<string, Set<(payload: unknown) => void>>();
const emit = (event: string, payload?: unknown) =>
  act(async () => {
    for (const listener of mockListeners.get(event) ?? []) listener(payload);
  });
const mockPlayer = {
  playing: false,
  loop: false,
  addListener: (event: string, listener: (payload: unknown) => void) => {
    const listeners = mockListeners.get(event) ?? new Set();
    listeners.add(listener);
    mockListeners.set(event, listeners);
    return { remove: () => listeners.delete(listener) };
  },
  play: jest.fn(),
  pause: jest.fn(),
  replaceAsync: jest.fn(async (_source: { uri: string }) => {}),
  generateThumbnailsAsync: jest.fn(async () => [{}]),
};
/** What a player was made with: a player made with nothing says at once that it has ended. */
const mockMadeWith = jest.fn();
jest.mock("expo-video", () => {
  const { createElement, useMemo } = jest.requireActual<typeof import("react")>("react");
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return {
    VideoView: () => createElement(View, { testID: "vlog-video" }),
    // As the real one: a player is made and set up once for each source, however often the screen is drawn.
    useVideoPlayer: (source: unknown, setup?: (player: typeof mockPlayer) => void) =>
      useMemo(() => {
        mockMadeWith(source);
        setup?.(mockPlayer);
        return mockPlayer;
      }, [source]),
  };
});
// The camera, the device's files and the upload are the edges of the capture screen.
jest.mock("#/features/media/camera-screen", () => {
  const { Pressable } = require("react-native");
  return {
    CameraScreen: ({ onCapture }: { onCapture(file: unknown): void }) =>
      require("react").createElement(Pressable, {
        testID: "camera-shutter",
        onPress: () =>
          onCapture({
            uri: "file:///clip.mp4",
            kind: "video",
            name: "clip.mp4",
            contentType: "video/mp4",
          }),
      }),
  };
});
// The device's photo library and its share sheet.
jest.mock("#/features/media/keep", () => ({
  keep: jest.fn(async () => {}),
  sendOut: jest.fn(async () => {}),
  keepFailure: () => "",
}));
jest.mock("#/platform/transfer", () => ({
  keepFile: jest.fn(async (_draft: string, uri: string) => ({ uri, size: 1200 })),
  forgetFiles: jest.fn(),
  deleteFile: jest.fn(),
}));
jest.mock("expo-image-manipulator", () => ({
  SaveFormat: { JPEG: "jpeg" },
  ImageManipulator: {
    manipulate: () => ({
      renderAsync: async () => ({
        saveAsync: async () => ({ uri: "file:///still.jpg", width: 1080, height: 1920 }),
      }),
    }),
  },
}));
// The pen is a real gesture, fired through Gesture Handler's test tools.
jest.mock("react-native-gesture-handler", () => jest.requireActual("react-native-gesture-handler"));
const mockUpload = jest.fn(async (..._args: unknown[]) => ({ id: "asset-1" }));
jest.mock("#/features/media/upload", () => ({
  uploadFile: (...args: unknown[]) => mockUpload(...args),
}));
jest.mock("#/features/comments/sheet", () => {
  const { View } = require("react-native");
  return {
    CommentsSheet: ({ visible }: { visible: boolean }) =>
      visible ? require("react").createElement(View, { testID: "vlog-comments-sheet" }) : null,
  };
});

const today = zonedDate(Date.now(), "Asia/Tokyo");
const postedAt = fromDate(new Date());

function vlog(id: string, change: Partial<moments.Vlog> = {}) {
  return {
    id,
    author: { id: "u2", handle: "mio", displayName: "みお" },
    video: { mp4Url: `/media/${id}.mp4`, poster: { url: `/media/${id}.jpg`, variants: [] } },
    caption: "",
    postedAt: fromDate(new Date()),
    date: today,
    hour: 14,
    mine: false,
    audience: moments.VlogAudience.FRIENDS,
    circleId: "",
    ...change,
  } as unknown as moments.Vlog;
}

function serve(handlers: Record<string, (request: never) => unknown>) {
  const calls: [string, unknown][] = [];
  const client = new Proxy(
    {},
    {
      get: (_target, method: string) => async (request: never) => {
        calls.push([method, request]);
        const handler = handlers[method];
        if (!handler) throw new Error(`unexpected ${method}`);
        return handler(request);
      },
    },
  );
  const object = { service: () => client };
  jest.mocked(api).mockReturnValue(object as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "session-a", me: {} },
  } as never);
  return calls;
}

const show = (
  screenElement: React.ReactNode,
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } }),
) =>
  render(
    <GestureHandlerRootView>
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 800 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <QueryClientProvider client={client}>{screenElement}</QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>,
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockListeners.clear();
  mockParams = {};
});

/** The caller's own vlogs of today, as their day of ふりかえり has them. */
function OwnDay() {
  const day = useMyVlogs(today);
  return day.data ? <DayVlogs date={today} vlogs={day.data} /> : null;
}

/** What the player was last made with. */
const playing = () => String(mockMadeWith.mock.lastCall?.[0]);
/** The strip: on the piece `now` of `max`. */
const at = (now: number, max: number) => ({ min: 1, max, now });
/** A tap so far across the screen. */
const tap = (across: number) =>
  act(async () =>
    fireGestureHandler(
      getByGestureTestId("story-tap"),
      [State.BEGAN, State.ACTIVE, State.END].map((state) => ({
        state,
        x: across * Dimensions.get("window").width,
      })),
    ),
  );

describe("the 2-second vlog", () => {
  it("lists friends' vlogs by the hour, with their times, and plays from one", async () => {
    serve({
      listFriendVlogs: () => ({
        vlogs: [
          vlog("a", { caption: "ねむい", postedAt }),
          vlog("b", { mine: true }),
          vlog("c", { hour: 9, mine: true }),
        ],
        page: { nextCursor: "" },
      }),
    });
    await show(<VlogScreen />);

    expect(await screen.findByText("きょう 14時")).toBeOnTheScreen();
    expect(screen.getByText("きょう 9時")).toBeOnTheScreen();
    expect(screen.getByText("ねむい")).toBeOnTheScreen();
    const time = vlogTime({ postedAt }, "ja");
    expect(screen.getByTestId("vlog-a")).toHaveTextContent(new RegExp(time));
    await fireEvent.press(screen.getByRole("button", { name: `みおの${time}のVlogを見る` }));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/vlog/play", params: { vlog: "a" } });

    await fireEvent.press(screen.getByTestId("vlog-capture"));
    expect(router.push).toHaveBeenCalledWith("/vlog/new");
  });

  it("says so when no friend has filmed, and offers another try when the read fails", async () => {
    let fail = true;
    serve({
      listFriendVlogs: () => {
        if (fail) throw new ConnectError("down", Code.Unavailable);
        return { vlogs: [], page: { nextCursor: "" } };
      },
    });
    await show(<VlogScreen />);

    expect(await screen.findByTestId("vlog-friends-failed")).toBeOnTheScreen();
    fail = false;
    await fireEvent.press(screen.getByText("もう一度"));
    expect(await screen.findByText("ともだちのVlogはまだないよ")).toBeOnTheScreen();
  });

  it("leads to one's own, which are kept in ふりかえり", async () => {
    serve({ listFriendVlogs: () => ({ vlogs: [], page: { nextCursor: "" } }) });
    await show(<VlogScreen />);
    await fireEvent.press(await screen.findByTestId("vlog-own"));
    expect(router.push).toHaveBeenCalledWith("/lookback?kind=vlog");
  });

  it("plays a day as it was when it was started, whatever comes meanwhile", async () => {
    let day = [vlog("m1", { mine: true, hour: 8 }), vlog("m2", { mine: true, hour: 12 })];
    serve({ listMyVlogs: () => ({ vlogs: day }), getVlogDayVideo: () => ({}) });
    const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
    await show(<OwnDay />, queryClient);
    await fireEvent.press(await screen.findByTestId("vlog-play-day"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/vlog/play", params: { day: today } });

    await screen.unmount();
    await show(<VlogViewerScreen list={{ of: "day", date: today }} />, queryClient);
    expect(playing()).toContain("/media/m1.mp4");
    day = [vlog("m0", { mine: true, hour: 6 }), ...day];
    await act(() => queryClient.invalidateQueries());
    expect(playing()).toContain("/media/m1.mp4");
    expect(screen.getByRole("progressbar")).toHaveProp("accessibilityValue", at(1, 2));
  });

  it("plays person by person, each by the hour, with the time and the place of each clip on it", async () => {
    const mei = { id: "u3", handle: "mei", displayName: "めい" };
    const when = (hour: number, minute: number) => ({
      date: "2027-01-02",
      hour,
      postedAt: fromDate(new Date(2027, 0, 2, hour, minute)),
    });
    const calls = serve({
      listFriendVlogs: () => ({
        vlogs: [
          vlog("late", { ...when(18, 5), viewed: true }),
          vlog("hers", { ...when(15, 0), author: mei } as never),
          vlog("early", { ...when(9, 7), where: { placeName: "渋谷駅" } as never }),
        ],
        page: { nextCursor: "" },
      }),
      markVlogViewed: () => ({}),
    });
    await show(<VlogViewerScreen list={{ of: "friends" }} vlogId="early" />);
    const stamp = await screen.findByTestId("vlog-stamp");
    expect(stamp).toHaveTextContent(/1月2日\(土\).*9:07.*渋谷駅/);
    expect(screen.getByTestId("story-author")).toHaveTextContent(/みお/);
    expect(screen.getByRole("progressbar")).toHaveProp("accessibilityValue", at(1, 2));
    expect(calls.filter(([name]) => name === "markVlogViewed")).toEqual([]);
    await emit("statusChange", { status: "readyToPlay" });
    await waitFor(() => expect(calls).toContainEqual(["markVlogViewed", { vlogId: "early" }]));

    await emit("playToEnd");
    expect(playing()).toContain("/media/late.mp4");
    expect(screen.getByTestId("vlog-stamp")).toHaveTextContent(/18:05$/);
    // Back with the left of the screen, and on with the right.
    await tap(0.1);
    expect(playing()).toContain("/media/early.mp4");
    await tap(0.9);
    // The next friend's.
    await tap(0.9);
    expect(playing()).toContain("/media/hers.mp4");
    expect(screen.getByTestId("story-author")).toHaveTextContent(/めい/);
    expect(router.back).not.toHaveBeenCalled();
    await emit("playToEnd");
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it("has the stamp and the words in the same room, whatever a clip says", async () => {
    serve({
      listMyVlogs: () => ({
        vlogs: [
          vlog("m1", { mine: true, hour: 8 }),
          vlog("m2", {
            mine: true,
            hour: 12,
            caption: "とても長いひとこと".repeat(10),
            where: { placeName: "渋谷駅" } as never,
          }),
        ],
      }),
    });
    await show(<VlogViewerScreen list={{ of: "day", date: today }} />);
    const rooms = () => {
      const styles: unknown[] = [];
      const walk = (node: ReturnType<typeof screen.toJSON>) => {
        // The pin stands in the room of the place.
        if (!node || typeof node === "string" || Array.isArray(node) || /svg/i.test(node.type))
          return;
        const { height, minHeight } = StyleSheet.flatten(node.props.style) ?? {};
        if (height ?? minHeight) styles.push([height, minHeight]);
        for (const child of node.children ?? []) walk(child as never);
      };
      walk(screen.toJSON());
      return styles;
    };
    await screen.findByTestId("vlog-stamp");
    const before = rooms();
    await emit("playToEnd");
    expect(screen.getByText("渋谷駅")).toBeOnTheScreen();
    expect(rooms()).toEqual(before);
  });

  it("waits while it is held", async () => {
    serve({ listMyVlogs: () => ({ vlogs: [vlog("m1", { mine: true })] }) });
    await show(<VlogViewerScreen list={{ of: "day", date: today }} />);
    await screen.findByTestId("vlog-stamp");
    await emit("statusChange", { status: "readyToPlay" });
    mockPlayer.pause.mockClear();
    const hold = createGestureController("story-hold");
    await act(async () => {
      hold.begin();
      hold.activate();
    });
    expect(screen.getByTestId("story-held")).toBeOnTheScreen();
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    mockPlayer.play.mockClear();
    await act(async () => hold.end());
    expect(screen.queryByTestId("story-held")).toBeNull();
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
    expect(playing()).toContain("/media/m1.mp4");
  });

  it("says that one of the day did not come, and goes on by a tap", async () => {
    serve({
      listMyVlogs: () => ({
        vlogs: [vlog("m1", { mine: true, hour: 8 }), vlog("m2", { mine: true, hour: 12 })],
      }),
    });
    await show(<VlogViewerScreen list={{ of: "day", date: today }} />);
    await screen.findByTestId("vlog-stamp");
    await emit("statusChange", { status: "error" });
    expect(screen.getByText("動画を読み込めなかったよ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("viewer-retry"));
    expect(screen.getByTestId("viewer-retry")).toBeBusy();
    await emit("statusChange", { status: "error" });
    expect(screen.getByTestId("viewer-retry")).not.toBeBusy();

    // The next one is on its way anew.
    await tap(0.9);
    expect(playing()).toContain("/media/m2.mp4");
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
  });

  it("leaves a list that has nothing to play any more", async () => {
    serve({ listMyVlogs: () => ({ vlogs: [] }) });
    await show(<VlogViewerScreen list={{ of: "day", date: today }} />);
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  });

  it("has the day made into one video, then saves it or sends it on", async () => {
    const { MAKING, READY } = moments.VlogDayVideoStatus;
    const ready = { status: READY, url: "/files/day.mp4", sizeBytes: 5000n };
    let video: object | undefined;
    const calls = serve({
      listMyVlogs: () => ({ vlogs: [vlog("m1", { mine: true })] }),
      getVlogDayVideo: () => ({ video }),
      makeVlogDayVideo: () => {
        video = video ? ready : { status: MAKING, url: "", sizeBytes: 0n };
        return { video };
      },
    });
    await show(<OwnDay />);

    const button = await screen.findByTestId("vlog-day-video");
    await waitFor(() => expect(button).toBeEnabled());
    expect(button).toHaveTextContent("1日を1本の動画にする");
    await fireEvent.press(button);
    expect(await screen.findByText("動画をつくっているよ…")).toBeOnTheScreen();
    expect(calls).toContainEqual(["makeVlogDayVideo", { date: today }]);
    expect(screen.getByTestId("vlog-day-video-send")).toBeDisabled();
    expect(keep).not.toHaveBeenCalled();

    video = ready;
    const file = { url: "/files/day.mp4", video: true, extension: "mp4" };
    await fireEvent.press(await screen.findByText("1日の動画を保存", {}, { timeout: 4000 }));
    await waitFor(() => expect(keep).toHaveBeenCalledWith(file, 5000));
    await waitFor(() => expect(screen.getByTestId("vlog-day-video-send")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("vlog-day-video-send"));
    await waitFor(() => expect(sendOut).toHaveBeenCalledWith(file, 5000));
  });

  const noEngagement = { batchGetEngagement: () => ({ engagements: [] }) };

  it("shows a friend's vlog with its replies, its place on the map and the way to report it", async () => {
    mockParams = { id: "a" };
    const where = { id: "w1", point: { lat: 35.5, lng: 139.5 }, placeId: "" };
    serve({
      ...noEngagement,
      getVlog: () => ({ vlog: vlog("a", { caption: "おひるごはん", where } as never) }),
    });
    await show(<VlogDetailScreen />);

    expect(await screen.findByText("おひるごはん")).toBeOnTheScreen();
    expect(screen.queryByTestId("vlog-comments-sheet")).toBeNull();
    await fireEvent.press(screen.getByTestId("action-comments"));
    expect(screen.getByTestId("vlog-comments-sheet")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("vlog-detail-place"));
    expect(router.push).toHaveBeenCalledWith("/map?at=35.5%2C139.5");
    expect(screen.getByTestId("action-showOnMap")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("action-more"));
    expect(await screen.findByText("通報する")).toBeOnTheScreen();
    expect(screen.queryByText("削除する")).toBeNull();
    // A tap stops the loop.
    mockPlayer.playing = true;
    await fireEvent.press(screen.getByTestId("vlog-clip"));
    expect(mockPlayer.pause).toHaveBeenCalled();
    mockPlayer.playing = false;
  });

  it("says that the film did not come, in its place, and another try plays it", async () => {
    mockParams = { id: "a" };
    serve({ ...noEngagement, getVlog: () => ({ vlog: vlog("a") }) });
    await show(<VlogDetailScreen />);
    await screen.findByTestId("vlog-clip");
    expect(screen.queryByTestId("viewer-failed")).toBeNull();

    await emit("statusChange", { status: "error" });
    expect(screen.getByText("動画を読み込めなかったよ")).toBeOnTheScreen();
    mockPlayer.replaceAsync.mockClear();
    await fireEvent.press(screen.getByTestId("viewer-retry"));
    expect(screen.getByTestId("viewer-retry")).toBeBusy();
    expect(mockPlayer.replaceAsync).toHaveBeenCalledTimes(1);
    await emit("statusChange", { status: "readyToPlay" });
    expect(screen.queryByTestId("viewer-failed")).toBeNull();
    // A tap is the film's again.
    mockPlayer.play.mockClear();
    await fireEvent.press(screen.getByTestId("vlog-clip"));
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  });

  it("says a vlog that is gone can no longer be seen", async () => {
    mockParams = { id: "gone" };
    serve({
      getVlog: () => {
        throw new ConnectError(
          "gone",
          Code.NotFound,
          new Headers({ "x-tokuly-error": "VLOG_NOT_FOUND" }),
        );
      },
    });
    await show(<VlogDetailScreen />);

    expect(await screen.findByTestId("gone")).toBeOnTheScreen();
    expect(screen.getByText("もう見られないみたい")).toBeOnTheScreen();
  });

  it("deletes the caller's own vlog after asking", async () => {
    mockParams = { id: "m1" };
    let deleted = false;
    const calls = serve({
      ...noEngagement,
      getVlog: () => {
        if (deleted)
          throw new ConnectError(
            "gone",
            Code.NotFound,
            new Headers({ "x-tokuly-error": "VLOG_NOT_FOUND" }),
          );
        return { vlog: vlog("m1", { mine: true }) };
      },
      deleteVlog: () => {
        deleted = true;
        return {};
      },
    });
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "session-a", me: { user: { id: "u2" } } },
    } as never);
    await show(<VlogDetailScreen />);

    await fireEvent.press(await screen.findByTestId("action-delete"));
    expect(screen.queryByText("通報する")).toBeNull();
    expect(calls.some(([method]) => method === "deleteVlog")).toBe(false);
    await answerNextConfirm(true);
    await waitFor(() => expect(calls).toContainEqual(["deleteVlog", { vlogId: "m1" }]));
    // The page says what the server says of it now.
    expect(await screen.findByTestId("gone")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledWith("Vlogを削除したよ");
  });

  it("lists a group chat's vlogs by the hour and films for that group", async () => {
    const calls = serve({
      listFriendVlogs: () => ({ vlogs: [], page: { nextCursor: "" } }),
      listVlogGroups: () => ({
        groups: [
          { conversationId: "g1", name: "放課後", count: 2 },
          { conversationId: "g2", name: "部活", count: 0 },
        ],
      }),
      listGroupVlogs: ({ conversationId }: { conversationId: string }) => ({
        vlogs: conversationId === "g1" ? [vlog("b", { hour: 15 }), vlog("a")] : [],
        page: { nextCursor: "" },
      }),
      postVlog: () => ({ vlog: vlog("new", { mine: true }) }),
    });
    const view = await show(<VlogScreen />);
    await fireEvent.press(await screen.findByText("グループ"));
    expect(await screen.findByText("放課後（2本）")).toBeOnTheScreen();
    expect(await screen.findByText("きょう 15時")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("vlog-play-group"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/vlog/play", params: { group: "g1" } });
    await fireEvent.press(screen.getByTestId("vlog-b"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/vlog/play",
      params: { group: "g1", vlog: "b" },
    });

    await fireEvent.press(screen.getByTestId("vlog-group-choose"));
    await fireEvent.press(await screen.findByText("部活"));
    expect(await screen.findByText("ここにはまだ1本もないよ")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("vlog-capture"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/vlog/new", params: { group: "g2" } });
    await view.unmount();

    await show(<VlogCaptureScreen group="g2" />);
    await fireEvent.press(await screen.findByTestId("camera-shutter"));
    expect(await screen.findByText("部活")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("vlog-post"));
    await waitFor(() =>
      expect(calls).toContainEqual([
        "postVlog",
        expect.objectContaining({
          audience: moments.VlogAudience.GROUP,
          circleId: "",
          conversationId: "g2",
        }),
      ]),
    );
  });

  it("films two seconds and posts them with a word to close friends", async () => {
    const calls = serve({ postVlog: () => ({ vlog: vlog("new", { mine: true }) }) });
    await show(<VlogCaptureScreen />);

    const first = await screen.findByTestId("camera-shutter");
    await firstChange(() => fireEvent.press(first));
    await fireEvent.changeText(await screen.findByTestId("vlog-caption"), "  いま\n駅  ");
    await fireEvent.press(screen.getByTestId("vlog-audience"));
    await fireEvent.press(await screen.findByText("親しいともだち"));
    await fireEvent.press(screen.getByTestId("vlog-post"));

    await waitFor(() =>
      expect(calls).toContainEqual([
        "postVlog",
        {
          assetId: "asset-1",
          caption: "いま 駅",
          adultsOnly: false,
          onMap: false,
          audience: moments.VlogAudience.CLOSE_FRIENDS,
          circleId: "",
          conversationId: "",
        },
      ]),
    );
    expect(mockUpload.mock.calls[0]?.[1]).toBe(28);
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(said).toHaveBeenCalledWith("Vlogをのせたよ！");
  });

  it("goes to the first list until another is chosen", async () => {
    const calls = serve({
      listCircles: () => ({
        circles: [
          { id: "c0", name: "クラス", emoji: "🏫", kind: 2 },
          { id: "c1", name: "部活", emoji: "⚽", kind: 2 },
        ],
      }),
      postVlog: () => ({ vlog: vlog("new", { mine: true }) }),
    });
    await show(<VlogCaptureScreen />);
    await fireEvent.press(await screen.findByTestId("camera-shutter"));
    await fireEvent.press(await screen.findByTestId("vlog-audience"));
    await fireEvent.press(await screen.findByTestId("vlog-audience-circle"));
    expect(await screen.findByText("🏫 クラス")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("vlog-audience-list"));
    await fireEvent.press(await screen.findByTestId("vlog-audience-list-c1"));
    await fireEvent.press(screen.getByTestId("vlog-post"));
    await waitFor(() =>
      expect(calls).toContainEqual(["postVlog", expect.objectContaining({ circleId: "c1" })]),
    );
  });

  it("posts a clip with a filter and a drawing, and sends it again when they change", async () => {
    let refused = true;
    serve({
      postVlog: () => {
        if (refused) throw new ConnectError("no", Code.Unavailable);
        return { vlog: vlog("new", { mine: true }) };
      },
    });
    await show(<VlogCaptureScreen />);
    await fireEvent.press(await screen.findByTestId("camera-shutter"));
    await fireEvent(await screen.findByTestId("vlog-canvas"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 400 } },
    });
    expect(screen.queryByTestId("vlog-filtered")).toBeNull();
    await fireEvent.press(screen.getByTestId("vlog-filter-mono"));
    expect(await screen.findByTestId("vlog-filtered")).toBeOnTheScreen();

    const draw = () =>
      act(() =>
        fireGestureHandler(getByGestureTestId("vlog-pen"), [
          { state: State.BEGAN, x: 150, y: 200 },
          { state: State.ACTIVE, x: 150, y: 200 },
          { state: State.ACTIVE, x: 300, y: 200 },
          { state: State.END, x: 300, y: 200 },
        ]),
      );
    await fireEvent.press(screen.getByTestId("vlog-ink-ff4d8d"));
    await draw();
    await draw();
    expect(screen.getAllByTestId("vlog-stroke")).toHaveLength(2);
    await fireEvent.press(screen.getByTestId("vlog-undo"));

    const uploads = mockUpload.mock.calls.length;
    await fireEvent.press(screen.getByTestId("vlog-post"));
    await waitFor(() => expect(mockUpload).toHaveBeenCalledTimes(uploads + 1));
    expect(mockUpload.mock.lastCall?.[2]).toMatchObject({
      uri: "file:///clip.mp4",
      look: {
        colors: videoLook({ filter: "mono", strokes: [] })?.colors,
        strokes: [{ color: "#ff4d8d", points: [0.5, 0.5, 1, 0.5] }],
      },
    });

    // What is up was made with the look it had then.
    refused = false;
    await waitFor(() => expect(screen.getByTestId("vlog-undo")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("vlog-undo"));
    await fireEvent.press(screen.getByTestId("vlog-filter-none"));
    await fireEvent.press(screen.getByTestId("vlog-post"));
    await waitFor(() => expect(mockUpload).toHaveBeenCalledTimes(uploads + 2));
    expect(mockUpload.mock.lastCall?.[2]).toMatchObject({ look: undefined });
  });

  it("keeps the clip and says why when the server refuses it", async () => {
    serve({
      postVlog: () => {
        throw new ConnectError(
          "no",
          Code.ResourceExhausted,
          new Headers({ "x-tokuly-error": "RATE_LIMITED" }),
        );
      },
    });
    await show(<VlogCaptureScreen />);

    await fireEvent.press(await screen.findByTestId("camera-shutter"));
    await fireEvent.press(await screen.findByTestId("vlog-post"));

    await waitFor(() =>
      expect(said).toHaveBeenCalledWith(
        "Vlogをのせられなかったよ",
        "ちょっと待ってから、もう一度ためしてね",
      ),
    );
    expect(router.back).not.toHaveBeenCalled();
    expect(screen.getByTestId("vlog-post")).toBeOnTheScreen();
  });
});
