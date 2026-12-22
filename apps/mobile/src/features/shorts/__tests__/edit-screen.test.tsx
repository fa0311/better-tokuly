import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, shorts } from "@tokuly/api";
import { router, usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { answerNextConfirm } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { EditShortScreen } from "../edit-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({
    sessionId: "s1",
    userId: "u1",
    api: jest.requireMock("#/lib/api").api(),
  }),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  usePreventRemove: jest.fn(),
}));
jest.mock("react-native-vision-camera", () => ({}));
const mockPlayer = { currentTime: 0, muted: false, generateThumbnailsAsync: async () => [] };
jest.mock("expo-video", () => ({ useVideoPlayer: () => mockPlayer, VideoView: "VideoView" }));
jest.mock("expo", () => ({ ...jest.requireActual("expo"), useEventListener: jest.fn() }));

const { ShortStatus, CoverKind } = shorts;

function server({ own = true, refuses = false, coverKind = CoverKind.POSTER } = {}) {
  const updates: Record<string, unknown>[] = [];
  const deleted: string[] = [];
  let short = create(shorts.ShortSchema, {
    id: "s1",
    shortId: "abc",
    caption: "before",
    status: ShortStatus.PUBLISHED,
    visibility: common.Visibility.FRIENDS,
    commentsEnabled: true,
    allowRemix: true,
    allowDuet: true,
    durationSeconds: 12,
    coverKind,
    playback: { mp4Url: "https://media.test/s1.mp4" },
    studio: own ? {} : undefined,
  });
  const service = {
    getShort: async () => ({ short }),
    updateShort: async ({ shortId, ...changes }: { shortId: string; caption?: string }) => {
      if (refuses) throw new Error("the connection dropped");
      updates.push(JSON.parse(JSON.stringify(changes)));
      short = { ...short, caption: changes.caption ?? short.caption };
      return { short };
    },
    deleteShort: async ({ shortId }: { shortId: string }) => {
      deleted.push(shortId);
      return {};
    },
    getFollowSettings: async () => ({ settings: { locked: false } }),
    listCircles: async () => ({ circles: [] }),
    suggestHashtags: async () => ({ hashtags: [{ tag: "dance", shortCount: 3n }] }),
    searchUsers: async () => ({ results: [{ user: { id: "u2", handle: "aoi" } }] }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  /** Another device changes it. */
  const changeElsewhere = (changes: Partial<shorts.Short>) => {
    short = { ...short, ...changes };
  };
  return { updates, deleted, changeElsewhere };
}

let queryClient: QueryClient;
const open = () => {
  queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <EditShortScreen shortId="abc" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};
const press = async (id: string) => {
  const target = await screen.findByTestId(id);
  await act(() => fireEvent.press(target));
};
const type = async (text: string) => {
  const field = await screen.findByTestId("short-caption-input");
  await act(() => {
    fireEvent.changeText(field, text);
    fireEvent(field, "selectionChange", {
      nativeEvent: { selection: { start: text.length, end: text.length } },
    });
  });
};
const guarded = () => jest.mocked(usePreventRemove).mock.lastCall?.[0];

afterEach(() => jest.clearAllMocks());

it("sends only what was changed, and asks before leaving until it is saved", async () => {
  const { updates } = server();
  await open();
  await screen.findByTestId("edit-status");
  expect(guarded()).toBe(false);
  await type("hello #da");
  await press("caption-tag-dance");
  expect(guarded()).toBe(true);
  await press("edit-save");
  await waitFor(() => expect(updates).toEqual([{ caption: "hello #dance" }]));
  await waitFor(() => expect(guarded()).toBe(false));
});

it("follows an audience changed on another device, under what is being typed", async () => {
  const { updates, changeElsewhere } = server();
  await open();
  await type("after");
  changeElsewhere({ visibility: common.Visibility.PRIVATE });
  await act(() => queryClient.invalidateQueries());
  await waitFor(() =>
    expect(screen.getByTestId("short-visibility")).toHaveTextContent(
      new RegExp(i18n.t("shorts:visibility.private.label")),
    ),
  );
  await press("edit-save");
  await waitFor(() => expect(updates).toEqual([{ caption: "after" }]));
});

it("suggests the people an @ may mean", async () => {
  server();
  await open();
  await type("with @ao");
  await press("caption-mention-aoi");
  expect(screen.getByTestId("short-caption-input").props.value).toMatch(/^with @aoi/);
});

it("takes a moment of the video as the cover", async () => {
  const { updates } = server();
  await open();
  await press("cover-kind-frame");
  await press("edit-save");
  await waitFor(() =>
    expect(updates).toEqual([{ cover: { cover: { case: "offsetMs", value: 0 } } }]),
  );
});

it("shows one's own picture as chosen, so that the automatic cover can be asked for again", async () => {
  const { updates } = server({ coverKind: CoverKind.IMAGE });
  await open();
  expect(await screen.findByTestId("cover-image")).toBeTruthy();
  await press("cover-kind-poster");
  await press("edit-save");
  await waitFor(() =>
    expect(updates).toEqual([{ cover: { cover: { case: "poster", value: true } } }]),
  );
});

it("keeps what was typed when the save fails", async () => {
  server({ refuses: true });
  await open();
  await type("after");
  await press("edit-save");
  expect(screen.getByTestId("short-caption-input").props.value).toBe("after");
  expect(guarded()).toBe(true);
});

it("deletes after asking, and leaves", async () => {
  const { deleted } = server();
  await open();
  await press("edit-delete");
  expect(deleted).toEqual([]);
  await answerNextConfirm(true);
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(deleted).toEqual(["s1"]);
});

it("has nothing to edit in someone else's short", async () => {
  server({ own: false });
  await open();
  expect(await screen.findByTestId("short-editor-missing")).toBeTruthy();
});
