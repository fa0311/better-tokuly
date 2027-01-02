import { Code, ConnectError } from "@connectrpc/connect";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, live } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ClipScreen } from "../clip-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useLocalSearchParams: () => ({}),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View),
    useVideoPlayer: () => ({
      play: jest.fn(),
      pause: jest.fn(),
      addListener: () => ({ remove: () => {} }),
    }),
  };
});

const CLIP = create(live.ClipSchema, {
  id: "c1",
  shortId: "abc",
  title: "神プレイ",
  status: live.ClipStatus.READY,
  playback: { hlsUrl: "https://media.example/clip/abc.m3u8" },
  videoId: "v1",
  startSeconds: 95,
  durationSeconds: 12,
  canDelete: true,
  creator: { id: "u2", handle: "hana", displayName: "はな" },
});

/** The clip (or none); what was sent. `switchFirst` answers a write only after the account switched. */
function serve({
  clip = CLIP as live.Clip | null,
  switchFirst = false,
  listClips = async () => ({ clips: [] as live.Clip[], page: {} }),
  listComments = async () => ({ comments: [], commentsEnabled: true, page: {} }),
} = {}) {
  let switched = false;
  const sent: string[] = [];
  const client = {
    service: () => ({
      getClip: async () => {
        if (!clip)
          throw new ConnectError("", Code.NotFound, { "x-tokuly-error": "CLIP_NOT_FOUND" });
        return { clip };
      },
      listClips,
      batchGetEngagement: async () => ({ engagements: [] }),
      listComments,
      listMyChannels: async () => ({ channels: [] }),
      updateClip: async ({ title }: { title: string }) => {
        sent.push(`rename ${title}`);
        if (title === "だめ")
          throw new ConnectError("", Code.InvalidArgument, {
            "x-tokuly-error": "CLIP_TITLE_INVALID",
          });
        return { clip: create(live.ClipSchema, { ...CLIP, title }) };
      },
      deleteClip: async (request: { clipId: string }) => {
        sent.push(`delete ${request.clipId}`);
        if (switchFirst) switched = true;
        return {};
      },
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ClipScreen clipId="abc" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("a clip", () => {
  afterEach(() => jest.clearAllMocks());

  it("plays, and leads to the moment of the video it was cut from", async () => {
    serve();
    await show();
    expect(await screen.findByTestId("clip-player")).toBeOnTheScreen();
    expect(screen.getByTestId("clip-title")).toHaveTextContent("神プレイ");
    expect(await screen.findByTestId("comment-thread")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("clip-source"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/watch/[videoId]",
      params: { videoId: "v1", t: "95" },
    });
  });

  it("shows the channel's other clips once its comments stand over them", async () => {
    let read = () => {};
    const comments = new Promise<void>((resolve) => {
      read = resolve;
    });
    const channel = create(common.ChannelSummarySchema, { id: "ch1", handle: "hana" });
    const clip = create(live.ClipSchema, { ...CLIP, channel });
    serve({
      clip,
      listClips: async () => ({ clips: [clip], page: {} }),
      listComments: async () => {
        await comments;
        return { comments: [], commentsEnabled: true, page: {} };
      },
    });
    await show();
    const strip = await screen.findByTestId("clip-strip", { includeHiddenElements: true });
    expect(strip).not.toBeVisible();
    await act(async () => read());
    await waitFor(() => expect(strip).toBeVisible());
  });

  it("has its actions in their places while it is cut, and asks for nothing about it yet", async () => {
    serve({ clip: create(live.ClipSchema, { ...CLIP, status: live.ClipStatus.PROCESSING }) });
    await show();
    expect(await screen.findByTestId("clip-processing")).toBeOnTheScreen();
    for (const id of ["clip-like", "clip-comments", "clip-share", "clip-save"])
      expect(screen.getByTestId(id)).toBeDisabled();
    expect(screen.queryByTestId("comment-thread")).toBeNull();
  });

  it("says so when the clip is gone, and leads to live", async () => {
    serve({ clip: null });
    await show();
    expect(await screen.findByTestId("gone")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("ライブ一覧へ"));
    expect(router.replace).toHaveBeenCalledWith("/live");
  });

  it("is renamed; a title that is refused stays to be mended", async () => {
    const sent = serve();
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "s1", me: { user: { id: "u2" } } },
    } as never);
    await show();
    await fireEvent.press(await screen.findByTestId("clip-more"));
    await fireEvent.press(await screen.findByTestId("sheet-rename"));
    const typed = await screen.findByTestId("clip-rename-input");
    await fireEvent.changeText(typed, " ");
    await fireEvent.press(screen.getByTestId("clip-rename-ok"));
    expect(await screen.findByText("タイトルは1〜64文字で入力してね")).toBeOnTheScreen();
    expect(sent).toEqual([]);
    await fireEvent.changeText(typed, "だめ");
    await fireEvent.press(screen.getByTestId("clip-rename-ok"));
    expect(await screen.findByText("タイトルは1〜64文字で入力してね")).toBeOnTheScreen();
    expect(typed.props.value).toBe("だめ");
    await fireEvent.changeText(typed, "すごい ");
    await fireEvent.press(screen.getByTestId("clip-rename-ok"));
    await waitFor(() => expect(screen.queryByTestId("clip-rename-input")).toBeNull());
    expect(sent).toEqual(["rename だめ", "rename すごい"]);
  });

  it("is deleted as the account that asked, and not left for another", async () => {
    const sent = serve({ switchFirst: true });
    await show();
    await fireEvent.press(await screen.findByTestId("clip-more"));
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    await waitFor(() => expect(pendingConfirms()[0]?.send).toBeDefined());
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual(["delete c1"]));
    expect(router.back).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });
});
