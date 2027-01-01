import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, video } from "@tokuly/api";
import { isSaidHere } from "@tokuly/core/notifications/said-here";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pickFromLibrary } from "#/features/media/pick";
import {
  dismissPost,
  editVideoPost,
  keepVideoPost,
  type Post,
  publishVideoPost,
  submitPost,
  usePosts,
} from "#/features/media/posts";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import links from "../../links";
import { StudioScreen } from "../studio-screen";
import { UploadScreen } from "../upload-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(() => ({})),
}));
// The posts on their way and the device's picker are the edges.
jest.mock("#/features/media/posts", () => ({
  ...jest.requireActual("#/features/media/posts"),
  submitPost: jest.fn(),
  publishVideoPost: jest.fn(),
  keepVideoPost: jest.fn(),
}));
jest.mock("#/features/settings/data", () => ({
  ...jest.requireActual("#/features/settings/data"),
  useSettings: () => ({ isPending: false, data: { privacy: { sharePostsOnMap: true } } }),
}));
jest.mock("#/features/media/posts-pill", () => ({ PostsPill: () => null }));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn(), fromPicker: jest.fn() }));
jest.mock("#/features/media/camera-screen", () => ({ CameraScreen: () => null }));

const { VideoStatus, ProcessingState } = video;

const channel = (id: string, name: string, isDefault: boolean) =>
  create(video.ChannelSchema, {
    summary: { id, name, handle: id, subscriberCount: 12n },
    viewCount: 340n,
    viewer: { isDefault },
  });
const main = channel("mio", "みおのチャンネル", true);
const second = channel("sub", "サブ", false);

const draft = create(video.VideoSummarySchema, {
  id: "v1",
  shortId: "s1",
  title: "文化祭の準備",
  status: VideoStatus.DRAFT,
  processing: ProcessingState.PROCESSING,
  visibility: common.Visibility.PRIVATE,
});
const published = create(video.VideoSummarySchema, {
  id: "v2",
  shortId: "s2",
  title: "体育祭ダイジェスト",
  status: VideoStatus.PUBLISHED,
  processing: ProcessingState.READY,
  visibility: common.Visibility.PUBLIC,
  viewCount: 1500n,
});

/**
 * The account's channels and videos. `switchOnWrite` answers every write
 * only after the person switched to another account; what was written is listed.
 */
function signIn({ channels = [main], drafts = [draft], switchOnWrite = false } = {}) {
  let switched = false;
  const written: { name: string; request: Record<string, unknown> }[] = [];
  const asked: Record<string, unknown>[] = [];
  const write = (name: string, answer: unknown) => async (request: Record<string, unknown>) => {
    written.push({ name, request });
    if (switchOnWrite) switched = true;
    return answer;
  };
  const service = {
    listMyChannels: async () => ({ channels, maxChannels: 5 }),
    listStudioVideos: async (request: Record<string, unknown>) => {
      asked.push(request);
      const status = request.status as video.VideoStatus;
      const all = [...drafts, published];
      return {
        videos: status === VideoStatus.UNSPECIFIED ? all : all.filter((v) => v.status === status),
        page: { nextCursor: "" },
      };
    },
    publishVideo: write("publish", { video: { summary: { ...published, id: "v1" } } }),
    unpublishVideo: write("unpublish", { video: { summary: draft } }),
    deleteVideo: write("delete", {}),
    listCircles: async () => ({ circles: [] }),
    listReceivedComments: async () => ({ heldCount: 3n }),
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s", userId: "me", api: client as never });
  jest.mocked(isActive).mockImplementation(() => !switched);
  return { written, asked };
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {children}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => {});
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

it("opens the studio's screens from the server's links", () => {
  const open = (link: string) => {
    const target = links.find((each) => each.path.test(link));
    const match = target && link.match(target.path);
    return match ? target.screen(match) : null;
  };
  expect(open("/studio")).toBe("/studio");
  expect(open("/studio/upload")).toBe("/studio/upload");
});

describe("the studio", () => {
  it("shows the channel and every video with where it stands", async () => {
    signIn();
    await show(<StudioScreen />);
    expect(await screen.findByText("みおのチャンネル")).toBeTruthy();
    expect(screen.getByText("@mio")).toBeTruthy();
    expect(await screen.findByText("文化祭の準備")).toBeTruthy();
    expect(screen.getByText("処理中")).toBeTruthy();
    // Each state is also a filter tab: the chip is the second of its text.
    expect(screen.getAllByText("下書き")).toHaveLength(2);
    expect(screen.getAllByText("公開中")).toHaveLength(2);
  });

  it("leads to the analytics, the comments held back and another channel, as the web's does", async () => {
    signIn();
    await show(<StudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-comments"));
    expect(router.push).toHaveBeenLastCalledWith("/settings/comments");
    await waitFor(() => expect(screen.getByTestId("studio-comments")).toHaveAccessibleName(/3$/));
    await fireEvent.press(screen.getByTestId("studio-analytics-link"));
    expect(router.push).toHaveBeenLastCalledWith("/studio/analytics");
    await fireEvent.press(screen.getByTestId("studio-add-channel"));
    expect(router.push).toHaveBeenLastCalledWith("/studio/channels/new");
  });

  it("welcomes someone without a channel", async () => {
    signIn({ channels: [] });
    await show(<StudioScreen />);
    expect(await screen.findByTestId("studio-welcome")).toBeTruthy();
  });

  it("filters by state", async () => {
    const { asked } = signIn();
    await show(<StudioScreen />);
    await screen.findByText("文化祭の準備");
    await fireEvent.press(screen.getByTestId("studio-filter-draft"));
    await waitFor(() =>
      expect(asked.at(-1)).toMatchObject({ channelId: "mio", status: VideoStatus.DRAFT }),
    );
    await waitFor(() => expect(screen.queryByText("体育祭ダイジェスト")).toBeNull());
  });

  it("switches between channels", async () => {
    const { asked } = signIn({ channels: [main, second] });
    await show(<StudioScreen />);
    await screen.findByText("文化祭の準備");
    await fireEvent.press(screen.getByTestId("studio-channel-sub"));
    await waitFor(() => expect(asked.at(-1)).toMatchObject({ channelId: "sub" }));
  });

  it("publishes a draft from its menu", async () => {
    const { written } = signIn();
    await show(<StudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-menu-s1-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-publish"));
    // For whom is asked: a draft is private until then.
    expect(written).toHaveLength(0);
    // The editor's own question: everyone, unless another audience is chosen.
    await fireEvent.press(await screen.findByTestId("publish-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]).toMatchObject({
      name: "publish",
      request: { videoId: "v1", visibility: common.Visibility.PUBLIC },
    });
  });

  it("asks for the title of a draft that has none, in the editor", async () => {
    signIn({ drafts: [create(video.VideoSummarySchema, { ...draft, title: "" })] });
    await show(<StudioScreen />);
    expect(await screen.findByText("タイトルなし")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("studio-menu-s1-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-publish"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/studio/videos/[videoId]",
      params: { videoId: "s1" },
    });
  });

  it("deletes a video after asking", async () => {
    const { written } = signIn();
    await show(<StudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-menu-s2-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    expect(written).toHaveLength(0);
    await answerNextConfirm(true);
    await waitFor(() => expect(written).toHaveLength(1));
    expect(written[0]).toMatchObject({ name: "delete", request: { videoId: "v2" } });
  });

  it("shows nothing of a publish answered after an account switch", async () => {
    const { written } = signIn({ switchOnWrite: true });
    await show(<StudioScreen />);
    await fireEvent.press(await screen.findByTestId("studio-menu-s1-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-publish"));
    await fireEvent.press(await screen.findByTestId("publish-confirm"));
    await waitFor(() => expect(written).toHaveLength(1));
    expect(said).not.toHaveBeenCalled();
  });
});

describe("the upload screen", () => {
  const picked = {
    uri: "file:///clip.mp4",
    kind: "video" as const,
    name: "bunkasai_day1.mp4",
    contentType: "video/mp4",
    duration: 95,
  };

  /** The queue takes what is picked, and it is on its way. */
  function takePosts(change: Partial<Post> = {}) {
    jest.mocked(submitPost).mockImplementation(async (post, files) => {
      const { name, contentType, uri } = files[0]!;
      usePosts.setState({
        posts: [
          {
            id: "post-1",
            sessionId: "s",
            ...post,
            media: [{ kind: "video", upload: { uri, name, contentType, size: 2_000_000 } }],
            status: "uploading",
            progress: 0.37,
            createdAt: 0,
            ...change,
          },
        ],
      });
      return "post-1";
    });
  }
  const pick = async (name = picked.name) => {
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [{ ...picked, name }] });
    await show(<UploadScreen />);
    await fireEvent.press(await screen.findByTestId("upload-pick"));
    await screen.findByTestId("upload-title");
  };
  beforeEach(() => usePosts.setState({ posts: [] }));

  it("sends what is picked at once, to the channel chosen, and asks its details meanwhile", async () => {
    signIn({ channels: [main, second] });
    takePosts();
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [picked] });
    await show(<UploadScreen />);
    await fireEvent.press(await screen.findByTestId("studio-channel-sub"));
    await screen.findByText("「サブ」にアップロードするよ");
    await fireEvent.press(screen.getByTestId("upload-pick"));
    expect(await screen.findByText("アップロード中… 37%（2 MB）")).toBeTruthy();
    expect(submitPost).toHaveBeenCalledWith(
      {
        kind: "video",
        videoDraft: expect.objectContaining({ channelId: "sub", title: "", publish: false }),
      },
      [picked],
    );
    // The file's name does not read like a title: it is neither taken nor offered.
    expect(screen.getByTestId("upload-title").props.value).toBe("");
    expect(screen.queryByTestId("title-suggestion")).toBeNull();
    await fireEvent.changeText(screen.getByTestId("upload-title"), "文化祭 1日目");
    await fireEvent.press(screen.getByTestId("upload-publish"));
    expect(usePosts.getState().posts[0]?.videoDraft?.title).toBe("文化祭 1日目");
    expect(publishVideoPost).toHaveBeenCalledWith("post-1", true);
    // Without the place, once that was chosen.
    await fireEvent(screen.getByTestId("on-the-map"), "valueChange", false);
    await fireEvent.press(screen.getByTestId("upload-publish"));
    expect(publishVideoPost).toHaveBeenLastCalledWith("post-1", false);
  });

  it("says what is missing where it keeps the room for it, and publishes nothing", async () => {
    signIn();
    takePosts();
    await pick();
    await fireEvent.press(screen.getByTestId("upload-publish"));
    expect(screen.getByTestId("upload-note")).toHaveTextContent("タイトルを入力してね");
    expect(publishVideoPost).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("upload-title"), "文化祭");
    expect(screen.getByTestId("upload-note")).toHaveTextContent(/準備ができしだい公開するよ/);
    await act(() => editVideoPost("post-1", { visibility: common.Visibility.CIRCLE }));
    await fireEvent.press(screen.getByTestId("upload-publish"));
    expect(screen.getByTestId("upload-note")).toHaveTextContent(
      "どのシェア先の人に見せるかえらんでね",
    );
    expect(publishVideoPost).not.toHaveBeenCalled();
  });

  it("offers a name a person wrote, for them to take", async () => {
    signIn();
    takePosts();
    await pick("文化祭のダンス.mp4");
    expect(screen.getByTestId("upload-title").props.value).toBe("");
    await fireEvent.press(screen.getByTestId("title-suggestion"));
    expect(screen.getByTestId("upload-title").props.value).toBe("文化祭のダンス");
  });

  it("says where the upload goes on once it is left", async () => {
    signIn();
    takePosts();
    await pick();
    await screen.unmount();
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith(expect.stringContaining("スタジオに下書きで入るよ")),
    );
  });

  it("stands as it was once the video is out, until the studio's page takes its place", async () => {
    signIn();
    takePosts();
    await pick();
    await fireEvent.changeText(screen.getByTestId("upload-title"), "文化祭");
    // Out, said and let go of at once: no drawing of the page is between them.
    await act(() => {
      usePosts.setState(({ posts }) => ({
        posts: posts.map((post) => ({
          ...post,
          status: "done" as const,
          published: "now" as const,
        })),
      }));
      dismissPost("post-1");
    });
    expect(usePosts.getState().posts).toEqual([]);
    expect(screen.getByTestId("upload-title").props.value).toBe("文化祭");
    expect(screen.queryByTestId("upload-pick")).toBeNull();
    expect(screen.getByTestId("upload-note")).toHaveTextContent(/^動画を公開したよ/);
    await screen.unmount();
    await waitFor(() => expect(usePosts.getState().finished).toBeUndefined());
  });

  it("starts anew once the upload was given up", async () => {
    signIn();
    takePosts();
    await pick();
    await act(() => usePosts.setState({ posts: [] }));
    expect(screen.getByTestId("upload-pick")).toBeOnTheScreen();
  });

  it("says itself that its video is ready, and no banner beside it", async () => {
    signIn();
    takePosts();
    await pick();
    expect(isSaidHere("video.processing_done")).toBe(true);
    await screen.unmount();
    expect(isSaidHere("video.processing_done")).toBe(false);
  });

  it("opens the page of one on its way", async () => {
    signIn();
    takePosts();
    await jest.mocked(submitPost)({ kind: "video", videoDraft: {} as never }, [picked]);
    await act(() => editVideoPost("post-1", { title: "文化祭", publish: true }));
    jest.mocked(useLocalSearchParams).mockReturnValue({ post: "post-1" });
    await show(<UploadScreen />);
    expect((await screen.findByTestId("upload-title")).props.value).toBe("文化祭");
    // Asked to be published already: that can be taken back.
    await fireEvent.press(screen.getByText("公開をやめる"));
    expect(keepVideoPost).toHaveBeenCalledWith("post-1");
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  it("refuses a video longer than the server takes", async () => {
    signIn();
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [{ ...picked, duration: 4 * 3600 }] });
    await show(<UploadScreen />);
    await fireEvent.press(await screen.findByTestId("upload-pick"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.queryByTestId("upload-file")).toBeNull();
  });
});
