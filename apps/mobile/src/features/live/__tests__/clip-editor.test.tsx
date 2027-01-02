import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live, video } from "@tokuly/api";
import { CLIP_WINDOW_SECONDS as WINDOW_SECONDS } from "@tokuly/core/live";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ClipEditorScreen } from "../clip-editor";
import { windowAround } from "../clip-range";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
}));
const mockPlayer = {
  currentTime: 0,
  play: jest.fn(),
  pause: jest.fn(),
  addListener: () => ({ remove: () => {} }),
};
const mockSources: unknown[] = [];
jest.mock("expo-video", () => ({
  VideoView: () => null,
  useVideoPlayer: (source: unknown) => {
    mockSources.push(source);
    return mockPlayer;
  },
}));

const VIDEO = create(video.VideoSchema, {
  summary: { id: "v1", title: "昨日の配信" },
  playback: { hlsUrl: "/media/v1.m3u8", durationSeconds: 3600 },
});

function serve({ dvr = true, refuse = false } = {}) {
  const sent: unknown[] = [];
  const client = {
    service: () => ({
      getVideo: async ({ videoId }: { videoId: string }) => ({
        video: videoId === "v1" ? VIDEO : undefined,
      }),
      getStream: async () => ({
        stream: create(live.StreamSchema, {
          summary: {
            id: "s1",
            title: "歌枠",
            status: live.StreamStatus.LIVE,
            startedAt: { seconds: BigInt(Math.floor(Date.now() / 1000) - 600) },
          },
          playback: { dvrUrl: dvr ? "/live/dvr/s1/index.m3u8" : "" },
        }),
      }),
      createClip: async (request: unknown) => {
        if (refuse) throw new Error("no");
        sent.push(request);
        return { clip: create(live.ClipSchema, { id: "c1", shortId: "abc" }) };
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return sent;
}

const show = (props: Partial<Parameters<typeof ClipEditorScreen>[0]>) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ClipEditorScreen streamId="" videoId="" at={0} {...props} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockSources.length = 0;
  mockPlayer.currentTime = 0;
});

describe("the part of the source the bar shows", () => {
  it("stays while the range is in it, and follows the range out of it", () => {
    expect(windowAround({ start: 0, end: 30 }, 0, 3600)).toBe(0);
    expect(windowAround({ start: 100, end: 160 }, 0, 3600, 0)).toBe(0);
    expect(windowAround({ start: 1000, end: 1060 }, 0, 3600, 0)).toBe(1030 - WINDOW_SECONDS / 2);
    expect(windowAround({ start: 3570, end: 3600 }, 0, 3600)).toBe(3600 - WINDOW_SECONDS);
    expect(windowAround({ start: 0, end: 20 }, 0, 20)).toBe(0);
  });
});

describe("making a clip", () => {
  it("out of a video: the moment on screen becomes an end, a press moves it by half a second", async () => {
    const sent = serve();
    await show({ videoId: "v1" });
    await screen.findByTestId("clip-editor");
    mockPlayer.currentTime = 1200;
    await fireEvent.press(screen.getByTestId("clip-mark-start"));
    mockPlayer.currentTime = 1212.3;
    await fireEvent.press(screen.getByTestId("clip-mark-end"));
    await fireEvent.press(screen.getByTestId("clip-start-later"));
    expect(screen.getByTestId("clip-start")).toHaveTextContent("20:00.5");
    // Letting go of an end shows its moment.
    expect(mockPlayer.currentTime).toBe(1200.5);
    await fireEvent.changeText(screen.getByTestId("clip-title"), " サビ ");
    await fireEvent.press(screen.getByTestId("clip-publish"));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/clip/abc"));
    expect(sent).toEqual([
      {
        videoId: "v1",
        title: "サビ",
        adultsOnly: false,
        startSeconds: 1200.5,
        durationSeconds: 11.8,
      },
    ]);
  });

  it("out of a stream on air: its last half minute, played again only when asked", async () => {
    const sent = serve();
    await show({ streamId: "s1", at: 500 });
    await screen.findByTestId("clip-editor");
    expect(screen.getByTestId("clip-preview-range")).toBeDisabled();
    await firstChange(() => fireEvent.press(screen.getByTestId("clip-start-earlier")));
    expect(screen.getByTestId("clip-preview-range")).toBeEnabled();
    expect(mockSources.at(-1)).toEqual({
      uri: expect.stringMatching(/\/live\/dvr\/s1\/index\.m3u8\?start=.+&duration=30$/),
      contentType: "hls",
    });
    await fireEvent.press(screen.getByTestId("clip-preview-range"));
    expect(JSON.stringify(mockSources.at(-1))).toContain("duration=30.5");
    await fireEvent.press(screen.getByTestId("clip-publish"));
    await waitFor(() =>
      expect(sent).toEqual([
        {
          streamId: "s1",
          title: "歌枠",
          adultsOnly: false,
          startSeconds: 469.5,
          durationSeconds: 30.5,
        },
      ]),
    );
  });

  it("says why there is nothing to cut", async () => {
    serve({ dvr: false });
    await show({ streamId: "s1" });
    expect(await screen.findByTestId("clip-no-dvr")).toBeOnTheScreen();
    await screen.unmount();
    await show({ videoId: "gone" });
    expect(await screen.findByTestId("clip-source-gone")).toBeOnTheScreen();
    await screen.unmount();
    await show({});
    expect(await screen.findByTestId("clip-editor-empty")).toBeOnTheScreen();
  });

  it("keeps the form when the server refuses", async () => {
    serve({ refuse: true });
    await show({ videoId: "v1" });
    await fireEvent.press(await screen.findByTestId("clip-publish"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(router.replace).not.toHaveBeenCalled();
    expect(screen.getByTestId("clip-title")).toHaveProp("value", "昨日の配信");
  });
});
