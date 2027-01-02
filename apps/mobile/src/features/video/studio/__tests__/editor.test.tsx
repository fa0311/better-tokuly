import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, geo, video } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { answerConfirm, pendingConfirms } from "#/components/confirm";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import type { LinkTarget } from "#/seams/links";
import { firstChange } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import links from "../../links";
import { VideoEditorScreen } from "../video-editor-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
let mockParams: Record<string, string> = { videoId: "s1" };
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => mockParams,
  useNavigation: () => ({ setOptions: jest.fn() }),
}));
const mockPlayer = {
  currentTime: 42,
  generateThumbnailsAsync: jest.fn(),
  addListener: () => ({ remove: () => {} }),
};
jest.mock("expo-video", () => {
  const { View } = require("react-native");
  return {
    VideoView: () => require("react").createElement(View, { testID: "editor-player" }),
    useVideoPlayer: () => mockPlayer,
  };
});
jest.mock("#/features/media/camera-screen", () => ({ CameraScreen: () => null }));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn(), fromPicker: jest.fn() }));

const { VideoStatus, ProcessingState } = video;

function aVideo(change: Partial<video.VideoSummary> = {}, more: Record<string, unknown> = {}) {
  return create(video.VideoSchema, {
    summary: {
      id: "v1",
      shortId: "s1",
      title: "文化祭の準備",
      status: VideoStatus.DRAFT,
      processing: ProcessingState.READY,
      visibility: common.Visibility.PRIVATE,
      durationSeconds: 120,
      ...change,
    },
    description: "準備のようす",
    tags: ["文化祭"],
    commentsEnabled: true,
    viewer: { isOwner: true },
    playback: { hlsUrl: "/media/v1/master.m3u8" },
    studio: { notifySubscribers: true, hasCustomThumbnail: true },
    ...more,
  } as never);
}

function serve(handlers: Record<string, (request: never) => unknown>) {
  const calls: [string, Record<string, unknown>][] = [];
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
  jest.mocked(api).mockReturnValue({ service: () => client } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "session-a", me: {} },
  } as never);
  return calls;
}

const show = () =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <VideoEditorScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = { videoId: "s1" };
});

describe("the video editor", () => {
  it("opens natively from the video's studio link", () => {
    const open = (path: string) => {
      for (const target of links as LinkTarget[]) {
        const match = path.match(target.path);
        if (match) return target.screen(match, path);
      }
      return null;
    };
    expect(open("/studio/videos/s1")).toBe("/studio/videos/s1");
  });

  it("saves changed details and says while something is wrong", async () => {
    const calls = serve({
      getVideo: () => ({ video: aVideo() }),
      updateVideo: (request: { title: string }) => ({
        video: aVideo({ title: request.title }),
      }),
    });
    await show();

    const title = await screen.findByTestId("editor-title");
    expect(title.props.value).toBe("文化祭の準備");
    // Nothing changed yet: nothing to save.
    expect(screen.queryByTestId("editor-save-bar")).toBeNull();

    await fireEvent.changeText(title, "");
    await fireEvent.press(screen.getByTestId("editor-save"));
    // Under the field and beside the button; nothing is sent.
    await waitFor(() => expect(screen.getAllByText("タイトルを入力してね")).toHaveLength(2));
    expect(calls.some(([method]) => method === "updateVideo")).toBe(false);

    await fireEvent.changeText(screen.getByTestId("editor-title"), "文化祭の準備 その2");
    await fireEvent.changeText(screen.getByTestId("editor-tags"), "ダンス ");
    expect(screen.getAllByTestId("editor-tag")).toHaveLength(2);
    await fireEvent.press(screen.getByTestId("editor-save"));

    await waitFor(() => expect(calls.some(([method]) => method === "updateVideo")).toBe(true));
    const [, sent] = calls.find(([method]) => method === "updateVideo") ?? [];
    expect(sent).toMatchObject({
      videoId: "v1",
      title: "文化祭の準備 その2",
      tags: { tags: ["文化祭", "ダンス"] },
    });
    await waitFor(() => expect(screen.queryByTestId("editor-save-bar")).toBeNull());
    expect(said).toHaveBeenCalledWith("保存したよ！");
  });

  it("says a refusal under its field, and keeps what was typed", async () => {
    serve({
      getVideo: () => ({ video: aVideo() }),
      updateVideo: () => {
        throw new ConnectError("no", Code.InvalidArgument, {
          "x-tokuly-error": "DESCRIPTION_TOO_LONG",
        });
      },
    });
    await show();
    const first = await screen.findByTestId("editor-description");
    await firstChange(() => fireEvent.changeText(first, "ながい"));
    await fireEvent.press(screen.getByTestId("editor-save"));
    await waitFor(() =>
      expect(screen.getByTestId("editor-description").props.accessibilityHint).toBeTruthy(),
    );
    expect(screen.getByTestId("editor-description").props.value).toBe("ながい");
    expect(screen.getByTestId("editor-save-bar")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });

  it("adds chapters, the second at the player's position, and names what is wrong", async () => {
    serve({ getVideo: () => ({ video: aVideo() }) });
    await show();

    // The very first chapter starts at 0:00; it needs a name, which is said once it is left.
    await fireEvent.press(await screen.findByTestId("chapter-add"));
    expect(screen.getByTestId("chapter-time-0").props.value).toBe("0:00");
    const name = () => screen.getByTestId("chapter-name-0");
    expect(name().props.accessibilityHint).toBeUndefined();
    await fireEvent(name(), "blur");
    expect(name().props.accessibilityHint).toBeTruthy();
    await fireEvent.changeText(name(), "はじめに");
    expect(name().props.accessibilityHint).toBeUndefined();

    // The next one is put where the preview stands.
    await fireEvent.press(screen.getByTestId("chapter-add"));
    expect(screen.getByTestId("chapter-time-1").props.value).toBe("0:42");
    await fireEvent.press(screen.getByTestId("chapter-remove-1"));
    await fireEvent.press(screen.getByTestId("chapter-remove-0"));
    expect(screen.queryByTestId("chapter-row")).toBeNull();
  });

  it("publishes a draft for the audience chosen, saving what was typed first", async () => {
    const calls = serve({
      getVideo: () => ({ video: aVideo() }),
      updateVideo: () => ({ video: aVideo({ title: "あたらしい題" }) }),
      publishVideo: () => ({
        video: aVideo({ status: VideoStatus.PUBLISHED, visibility: common.Visibility.PUBLIC }),
      }),
    });
    await show();

    await fireEvent.changeText(await screen.findByTestId("editor-title"), "あたらしい題");
    await fireEvent.press(screen.getByTestId("editor-publish"));
    await fireEvent.press(await screen.findByTestId("publish-confirm"));

    await waitFor(() => expect(calls.some(([method]) => method === "publishVideo")).toBe(true));
    const order = calls.map(([method]) => method).filter((method) => !method.startsWith("get"));
    expect(order).toEqual(["updateVideo", "publishVideo"]);
    // A private draft is published for everyone unless another audience is chosen.
    expect(calls.find(([method]) => method === "publishVideo")?.[1]).toMatchObject({
      videoId: "v1",
      visibility: common.Visibility.PUBLIC,
      publishAt: undefined,
    });
    expect(said).toHaveBeenCalledWith("動画を公開したよ！🎉");
    // Published now: the card offers to take it back.
    expect(await screen.findByTestId("editor-unpublish")).toBeOnTheScreen();
  });

  it("schedules a draft for later", async () => {
    const calls = serve({
      getVideo: () => ({ video: aVideo() }),
      publishVideo: () => ({ video: aVideo({ status: VideoStatus.SCHEDULED }) }),
    });
    await show();

    await fireEvent.press(await screen.findByTestId("editor-publish"));
    await fireEvent.press(await screen.findByTestId("publish-when-later"));
    expect(screen.getByTestId("publish-date")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("publish-confirm"));

    await waitFor(() => expect(calls.some(([method]) => method === "publishVideo")).toBe(true));
    const sent = calls.find(([method]) => method === "publishVideo")?.[1] as {
      publishAt?: { seconds: bigint };
    };
    expect(Number(sent.publishAt?.seconds)).toBeGreaterThan(Date.now() / 1000);
  });

  it("puts the recording of a live where the live was, also when it goes out later", async () => {
    const recording = (status: video.VideoStatus) =>
      aVideo(
        { status, origin: video.VideoOrigin.LIVE_ARCHIVE },
        { studio: { originId: "live-1" } },
      );
    const calls = serve({
      getVideo: () => ({ video: recording(VideoStatus.DRAFT) }),
      publishVideo: () => ({ video: recording(VideoStatus.SCHEDULED) }),
      getSettings: () => ({ settings: { privacy: { sharePostsOnMap: true } } }),
      getMyLocation: () => ({ postedPlace: geo.PostedPlace.NO_POSITION }),
      batchGetEngagement: () => ({ engagements: [{ whereId: "w1" }] }),
    });
    await show();

    await fireEvent.press(await screen.findByTestId("editor-publish"));
    await fireEvent.press(await screen.findByTestId("publish-when-later"));
    expect(
      await screen.findByText("これが見えるともだちに、配信の場所も見えるよ"),
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("publish-confirm"));
    await waitFor(() => expect(calls.some(([method]) => method === "publishVideo")).toBe(true));
    expect(calls.find(([method]) => method === "publishVideo")?.[1]).toMatchObject({ onMap: true });
    expect(calls.find(([method]) => method === "batchGetEngagement")?.[1]).toMatchObject({
      subjects: [{ id: "live-1" }],
    });
  });

  it("takes a published video back and deletes it after asking", async () => {
    const calls = serve({
      getVideo: () => ({ video: aVideo({ status: VideoStatus.PUBLISHED }) }),
      unpublishVideo: () => ({ video: aVideo() }),
      deleteVideo: () => ({}),
    });
    await show();

    await fireEvent.press(await screen.findByTestId("editor-unpublish"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("下書きに戻したよ"));
    expect(await screen.findByTestId("editor-publish")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("editor-delete"));
    expect(calls.some(([method]) => method === "deleteVideo")).toBe(false);
    await answerNextConfirm(true);
    await waitFor(() => expect(calls).toContainEqual(["deleteVideo", { videoId: "v1" }]));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
  });

  it("shows the upload being processed, and why one failed", async () => {
    serve({
      getVideo: () => ({
        video: aVideo(
          { processing: ProcessingState.FAILED },
          { playback: undefined, studio: { processingError: "MEDIA_TOO_LONG" } },
        ),
      }),
    });
    await show();

    expect(await screen.findByTestId("processing-card")).toBeOnTheScreen();
    // A video that failed cannot be published.
    expect(screen.getByTestId("editor-publish")).toBeDisabled();
    expect(screen.getByTestId("thumbnail-pick")).toBeDisabled();
  });

  it("goes back to the automatic thumbnail", async () => {
    const calls = serve({
      getVideo: () => ({ video: aVideo() }),
      updateVideo: () => ({ video: aVideo({}, { studio: { hasCustomThumbnail: false } }) }),
    });
    await show();

    await fireEvent.press(await screen.findByTestId("thumbnail-auto"));
    await waitFor(() =>
      expect(calls).toContainEqual(["updateVideo", { videoId: "v1", thumbnailAssetId: "" }]),
    );
    await waitFor(() => expect(screen.getByTestId("thumbnail-auto")).toBeDisabled());
  });

  it("asks before a subtitle's choices are lost, and not over an untouched form", async () => {
    mockParams = { videoId: "s1", tab: "subtitles" };
    serve({ getVideo: () => ({ video: aVideo() }), listSubtitles: () => ({ subtitles: [] }) });
    await show();

    await fireEvent.press(await screen.findByTestId("subtitle-add"));
    await fireEvent.press(await screen.findByTestId("subtitle-form-close"));
    expect(screen.queryByTestId("subtitle-form")).toBeNull();
    expect(pendingConfirms()).toHaveLength(0);

    // Chosen, not typed: it is as much work.
    await fireEvent.press(screen.getByTestId("subtitle-add"));
    await fireEvent(await screen.findByTestId("subtitle-default"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("subtitle-form-close"));
    expect(pendingConfirms()).toHaveLength(1);
    await act(async () => answerConfirm(true));
    expect(screen.queryByTestId("subtitle-form")).toBeNull();
  });

  it("lists the subtitle tracks, adds one, makes it the default and deletes it", async () => {
    mockParams = { videoId: "s1", tab: "subtitles" };
    let tracks = [
      { id: "t1", language: "ja", label: "日本語", isDefault: true, cueCount: 12, url: "" },
    ];
    const calls = serve({
      getVideo: () => ({ video: aVideo() }),
      listSubtitles: () => ({ subtitles: tracks }),
      addSubtitle: (request: { language: string; label: string }) => {
        tracks = [
          ...tracks,
          {
            id: "t2",
            language: request.language,
            label: request.label,
            isDefault: false,
            cueCount: 1,
            url: "",
          },
        ];
        return {};
      },
      updateSubtitle: () => ({}),
      deleteSubtitle: () => {
        tracks = tracks.filter((track) => track.id !== "t2");
        return {};
      },
    });
    await show();

    expect(await screen.findByTestId("subtitle-track-ja")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("subtitle-add"));
    // Without text there is nothing to add.
    expect(await screen.findByTestId("subtitle-save")).toBeDisabled();
    await fireEvent.changeText(
      screen.getByTestId("subtitle-content"),
      "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nHello",
    );
    await fireEvent.press(screen.getByTestId("subtitle-save"));

    await waitFor(() => expect(calls.some(([method]) => method === "addSubtitle")).toBe(true));
    // Japanese is taken: the next free language is offered, named by itself.
    expect(calls.find(([method]) => method === "addSubtitle")?.[1]).toMatchObject({
      videoId: "v1",
      language: "en",
      label: "English",
      isDefault: false,
    });
    await waitFor(() => expect(screen.getAllByTestId(/^subtitle-track-[a-z]+$/)).toHaveLength(2));

    await fireEvent.press(screen.getByTestId("subtitle-track-en-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-default"));
    await waitFor(() =>
      expect(calls).toContainEqual(["updateSubtitle", { subtitleId: "t2", isDefault: true }]),
    );

    await fireEvent.press(screen.getByTestId("subtitle-track-en-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    await answerNextConfirm(true);
    await waitFor(() => expect(calls).toContainEqual(["deleteSubtitle", { subtitleId: "t2" }]));
    await waitFor(() => expect(screen.getAllByTestId(/^subtitle-track-[a-z]+$/)).toHaveLength(1));
  });

  it("says a video that is not the person's cannot be edited, and offers a retry when the read fails", async () => {
    serve({ getVideo: () => ({ video: aVideo({}, { viewer: { isOwner: false } }) }) });
    const first = await show();
    expect(await screen.findByTestId("gone")).toBeOnTheScreen();
    first.unmount();

    serve({
      getVideo: () => {
        throw new ConnectError("down", Code.Unavailable);
      },
    });
    await show();
    expect(await screen.findByTestId("video-editor-failed")).toBeOnTheScreen();
  });
});
