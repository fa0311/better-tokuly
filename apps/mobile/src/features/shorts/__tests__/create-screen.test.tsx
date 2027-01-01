import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, live, shorts, video } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pickFromLibrary } from "#/features/media/pick";
import { submitPost } from "#/features/media/posts";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CreateShortScreen } from "../create-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { replace: jest.fn(), push: jest.fn() },
  usePreventRemove: jest.fn(),
}));
// The camera and the library are the device's.
jest.mock("react-native-vision-camera", () => ({}));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));
jest.mock("#/features/media/pick", () => ({ pickFromLibrary: jest.fn(), trimVideo: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual<object>("#/features/session/store"),
  useMe: () => ({ user: { id: "u1" } }),
}));
jest.mock("#/features/media/posts", () => ({ submitPost: jest.fn() }));

const PUBLIC_HINT = "だれでも見られるよ";
const LOCKED_NOTE =
  "鍵アカだから、「みんな」や「リンク限定」でも、見られるのはフォロワーとともだちだけだよ";

function channel(id: string, name: string) {
  return create(video.ChannelSchema, {
    summary: { id, name, handle: id },
  });
}

/** The API of the account in use: its follow settings, channels and one remixable short. */
function account(
  options: { locked?: boolean; channels?: video.Channel[]; clips?: live.Clip[] } = {},
) {
  jest.mocked(api).mockReturnValue({
    service: () => ({
      getFollowSettings: async () => ({ settings: { locked: options.locked ?? false } }),
      listMyChannels: async () => ({ channels: options.channels ?? [channel("c1", "ダンス")] }),
      getShort: async () => ({
        short: create(shorts.ShortSchema, { id: "s-1", channel: { name: "みく" } }),
      }),
      getSound: async () => ({ sound: { id: "snd-1", title: "夏", reusable: true } }),
      suggestSounds: async () => ({ sounds: [] }),
      suggestHashtags: async () => ({ hashtags: [] }),
      getClip: async () => ({ clip: options.clips?.[0] }),
      listClips: async () => ({ clips: options.clips ?? [] }),
      listCircles: async () => ({ circles: [] }),
    }),
  } as never);
}

async function open(search = {}) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <CreateShortScreen search={search} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

/** The form comes once its video is chosen. */
async function choose() {
  jest.mocked(pickFromLibrary).mockResolvedValue({
    media: [{ uri: "file:///v.mp4", kind: "video", name: "v.mp4", contentType: "video/mp4" }],
  });
  await fireEvent.press(await screen.findByTestId("short-pick"));
  await screen.findByTestId("short-video");
}

describe("CreateShortScreen", () => {
  beforeEach(() => jest.clearAllMocks());

  it("tells a locked account that public reaches only its followers and friends", async () => {
    account({ locked: true });
    await open();
    await choose();
    expect(await screen.findByTestId("locked-note")).toBeOnTheScreen();
    expect(screen.getAllByText(LOCKED_NOTE).length).toBeGreaterThan(0);
  });

  it("says public reaches everyone for an account that is not locked", async () => {
    account({ locked: false });
    await open();
    await choose();
    fireEvent.press(await screen.findByTestId("short-visibility"));
    expect(await screen.findByText(PUBLIC_HINT)).toBeOnTheScreen();
    expect(screen.queryByTestId("locked-note")).not.toBeOnTheScreen();
  });

  it("begins with the video: what goes with it is asked once it is chosen, and kept when it is changed", async () => {
    account();
    await open();
    expect(await screen.findByTestId("short-from-clip")).toBeOnTheScreen();
    expect(screen.queryByTestId("short-caption-input")).toBeNull();
    expect(screen.queryByTestId("short-post")).toBeNull();
    await choose();
    await fireEvent.changeText(screen.getByTestId("short-caption-input"), "文化祭");
    await fireEvent.press(screen.getByText("動画をえらびなおす"));
    expect(screen.queryByTestId("short-post")).toBeNull();
    await choose();
    expect(screen.getByTestId("short-caption-input").props.value).toBe("文化祭");
  });

  it("asks for a channel first when the account has none", async () => {
    account({ channels: [] });
    await open();
    expect(await screen.findByTestId("no-channel-create")).toBeOnTheScreen();
    expect(screen.queryByTestId("short-composer")).not.toBeOnTheScreen();
  });

  it("starts the caption with a tag from the link, and offers the channel only when there are several", async () => {
    account({ channels: [channel("c1", "A"), channel("c2", "B")] });
    await open({ tag: "ねこ" });
    await choose();
    expect(await screen.findByTestId("short-channel")).toBeOnTheScreen();
    expect(screen.getByTestId("short-caption-input").props.value).toBe("#ねこ ");
  });

  it("posts to the chosen channel with the settings, the sound and the remix it was made from", async () => {
    account();
    await open({ remix: "s-1", kind: "duet", sound: "snd-1" });
    expect(await screen.findByTestId("short-remix-banner")).toBeOnTheScreen();
    await choose();
    expect(await screen.findByTestId("short-picked-sound")).toBeOnTheScreen();
    fireEvent.press(screen.getByTestId("short-duet-switch"));
    fireEvent.press(screen.getByTestId("short-post"));
    await screen.findByTestId("short-composer");
    // Posted: the form goes to "my shorts" (after the leave guard went off).
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/shorts/mine"));
    const [draft] = jest.mocked(submitPost).mock.calls[0]!;
    expect(draft).toMatchObject({
      kind: "short",
      short: {
        channelId: "c1",
        allowRemix: true,
        notifySubscribers: true,
        sound: { case: "soundId", value: "snd-1" },
        remix: { shortId: "s-1", kind: "duet" },
      },
    });
  });

  const clip = (id: string, title: string, status = live.ClipStatus.READY) =>
    create(live.ClipSchema, {
      id,
      shortId: id,
      title,
      status,
      durationSeconds: 30,
      assetId: status === live.ClipStatus.READY ? `asset-${id}` : "",
      playback: { mp4Url: `/media/${id}.mp4` },
    });

  it("posts one of the creator's clips, without a file", async () => {
    account({ clips: [clip("k0", "まだ", live.ClipStatus.PROCESSING), clip("k1", "神プレイ")] });
    await open();
    await fireEvent.press(await screen.findByTestId("short-from-clip"));
    await fireEvent.press(await screen.findByTestId("clip-choice-k1"));
    expect(screen.queryByTestId("clip-choice-k0")).not.toBeOnTheScreen();
    expect(await screen.findByTestId("short-video")).toHaveTextContent(/クリップ「神プレイ」/);
    await fireEvent.press(screen.getByTestId("short-post"));
    await waitFor(() => expect(submitPost).toHaveBeenCalled());
    const [draft, files] = jest.mocked(submitPost).mock.calls[0]!;
    expect(draft).toMatchObject({ short: { clip: { id: "k1", assetId: "asset-k1" } } });
    expect(files).toEqual([]);
  });

  it("starts from the clip of the link, and lets go of it", async () => {
    account({ clips: [clip("k1", "神プレイ")] });
    await open({ clip: "k1" });
    expect(await screen.findByTestId("short-video")).toHaveTextContent(/クリップ「神プレイ」/);
    await fireEvent.press(screen.getByText("動画をえらびなおす"));
    expect(await screen.findByTestId("short-from-clip")).toBeOnTheScreen();
  });

  it("does not take a video wider than a short may be, and says so", async () => {
    account();
    const wide = { kind: "video" as const, name: "v.mp4", contentType: "video/mp4", duration: 12 };
    jest.mocked(pickFromLibrary).mockResolvedValue({
      media: [{ uri: "file:///v.mp4", ...wide, width: 2560, height: 1080 }],
    });
    await open();
    await fireEvent.press(await screen.findByTestId("short-pick"));
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("横に長すぎるよ。たて動画 (16:9まで) をえらんでね"),
    );
    expect(screen.getByTestId("short-pick")).toBeOnTheScreen();
  });

  it("posts a moment of the video as the cover", async () => {
    account();
    const video = { kind: "video" as const, name: "v.mp4", contentType: "video/mp4", duration: 12 };
    jest.mocked(pickFromLibrary).mockResolvedValue({ media: [{ uri: "file:///v.mp4", ...video }] });
    await open();
    await fireEvent.press(await screen.findByTestId("short-pick"));
    await fireEvent.press(await screen.findByTestId("cover-kind-frame"));
    // No frame of the strip is read here: its room is there all the same, so the slider never moves.
    expect(screen.getByTestId("cover-filmstrip")).toBeOnTheScreen();
    await fireEvent(await screen.findByTestId("cover-position"), "valueChange", 35);
    await fireEvent.press(screen.getByTestId("short-post"));
    await waitFor(() => expect(submitPost).toHaveBeenCalled());
    const [draft, files] = jest.mocked(submitPost).mock.calls[0]!;
    expect(draft).toMatchObject({ short: { cover: { kind: "frame", offsetMs: 3500 } } });
    expect(files).toHaveLength(1);
  });
});
