import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, engagement } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Share } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { copyAndSay } from "#/lib/clipboard";
import { webLink } from "#/lib/config";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import {
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "../content-actions";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyAndSay: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const SUBJECT = { type: common.SubjectType.NEWS_ARTICLE, id: "n1" };

function server({ bookmarked = false } = {}) {
  const sent: { method: string; request: unknown }[] = [];
  const record =
    (method: string, answer: object = {}) =>
    async (request: unknown) => {
      sent.push({ method, request });
      return answer;
    };
  const service = {
    batchGetEngagement: async () => ({
      engagements: [
        {
          subject: SUBJECT,
          reactions: { likeCount: 2n, viewerReactions: [], emojiCounts: [] },
          commentCount: 0n,
          shareCount: 0n,
          bookmarkCount: bookmarked ? 1n : 0n,
          bookmarked,
          interactionsEnabled: true,
        },
      ],
    }),
    setReaction: record("setReaction", {
      reactions: {
        likeCount: 3n,
        viewerReactions: [{ kind: engagement.ReactionKind.LIKE, emoji: "" }],
        emojiCounts: [],
      },
    }),
    removeReaction: record("removeReaction", {
      reactions: { likeCount: 2n, viewerReactions: [], emojiCounts: [] },
    }),
    listCollections: async () => ({
      collections: [{ id: "c1", name: "あとで", itemCount: 1, containsSubject: true }],
    }),
    addBookmark: record("addBookmark", { bookmarkCount: 1n }),
    removeBookmark: record("removeBookmark", { bookmarkCount: 0n }),
    recordShare: record("recordShare", { url: "https://tokuly.test/news/n1", shareCount: 1n }),
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "me" }, timeZone: "UTC" } },
  } as never);
  return { sent };
}

async function show(children: ReactNode) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <ContentActions>{children}</ContentActions>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

describe("ContentActions", () => {
  it("likes with engagement and shows the count", async () => {
    const { sent } = server();
    await show(<LikeAction subject={SUBJECT} testID="like" />);
    await waitFor(() => expect(screen.getByTestId("like-count").props.children).toBe("2"));
    await act(() => fireEvent.press(screen.getByTestId("like")));
    expect(sent).toEqual([expect.objectContaining({ method: "setReaction" })]);
    await waitFor(() =>
      expect(screen.getByTestId("like").props.accessibilityState.selected).toBe(true),
    );
  });

  it("hands a like kept by another domain to it", async () => {
    const { sent } = server();
    const onChange = jest.fn();
    await show(
      <LikeAction subject={SUBJECT} own={{ liked: true, count: 5, onChange }} testID="like" />,
    );
    expect(screen.getByTestId("like-count").props.children).toBe("5");
    await act(() => fireEvent.press(screen.getByTestId("like")));
    expect(onChange).toHaveBeenCalledWith(false);
    expect(sent).toEqual([]);
  });

  it("saves with one tap and says so", async () => {
    const { sent } = server();
    await show(<SaveAction subject={SUBJECT} testID="save" />);
    await waitFor(() => expect(screen.getByTestId("save")).toBeEnabled());
    await act(() => fireEvent.press(screen.getByTestId("save")));
    expect(sent).toEqual([expect.objectContaining({ method: "addBookmark" })]);
    await waitFor(() =>
      expect(screen.getByTestId("save").props.accessibilityState.selected).toBe(true),
    );
    expect(said).toHaveBeenCalledWith("保存したよ！");
  });

  it("shows something saved at the tap, and takes it back when that is refused", async () => {
    server();
    let refuse: (error: Error) => void = () => {};
    const service = api().service({} as never) as unknown as Record<string, unknown>;
    service.addBookmark = () =>
      new Promise((_, reject) => {
        refuse = reject;
      });
    await show(<SaveAction subject={SUBJECT} testID="save" />);
    await waitFor(() => expect(screen.getByTestId("save")).toBeEnabled());
    await act(() => fireEvent.press(screen.getByTestId("save")));
    await waitFor(() => expect(screen.getByTestId("save")).toBeSelected());
    expect(said).not.toHaveBeenCalled();
    await act(async () => refuse(new Error("no")));
    await waitFor(() => expect(screen.getByTestId("save")).not.toBeSelected());
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("opens the collections of something saved instead of taking the save back", async () => {
    const { sent } = server({ bookmarked: true });
    await show(<SaveAction subject={SUBJECT} testID="save" />);
    await waitFor(() =>
      expect(screen.getByTestId("save").props.accessibilityState.selected).toBe(true),
    );
    await act(() => fireEvent.press(screen.getByTestId("save")));
    expect(await screen.findByTestId("collection-c1")).toBeOnTheScreen();
    expect(sent).toEqual([]);
  });

  it("offers the places a thing can go, and opens the system sheet with the recorded link", async () => {
    const { sent } = server();
    const share = jest
      .spyOn(Share, "share")
      .mockResolvedValue({ action: "sharedAction", activityType: undefined });
    await show(<ShareAction subject={SUBJECT} title="記事" testID="share" />);
    await act(() => fireEvent.press(screen.getByTestId("share")));
    expect(await screen.findByText("チャットで送る")).toBeOnTheScreen();
    expect(await screen.findByText("ノートに書く")).toBeOnTheScreen();
    expect(await screen.findByText("記憶にのせる")).toBeOnTheScreen();
    expect(await screen.findByText("コミュニティに投稿")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByText("ほかのアプリでシェア")));
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith(
        expect.objectContaining({ url: "https://tokuly.test/news/n1" }),
      ),
    );
    expect(sent).toEqual([
      expect.objectContaining({
        method: "recordShare",
        request: expect.objectContaining({ target: engagement.ShareTarget.EXTERNAL }),
      }),
    ]);
  });

  it("counts a share of what has a page of its own here, and sends that page", async () => {
    const { sent } = server();
    await show(<ShareAction subject={SUBJECT} title="記事" path="/news/n1-here" testID="share" />);
    await act(() => fireEvent.press(screen.getByTestId("share")));
    await act(async () => fireEvent.press(await screen.findByText("ノートに書く")));
    await waitFor(() =>
      expect(jest.mocked(router.push)).toHaveBeenCalledWith(
        `/notes/compose?text=${encodeURIComponent(webLink("/news/n1-here"))}`,
      ),
    );
    expect(sent).toEqual([expect.objectContaining({ method: "recordShare" })]);
  });

  it("copies the embed code the server gives, and counts nothing where there is none", async () => {
    const { sent } = server();
    const video = { type: common.SubjectType.VIDEO, id: "v1" };
    const oembed = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({ ok: false, status: 404 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ type: "video", html: "<iframe></iframe>" }),
      } as Response);
    await show(<ShareAction subject={video} title="動画" testID="share" />);
    const press = async () => {
      await act(() => fireEvent.press(screen.getByTestId("share")));
      await act(async () => fireEvent.press(await screen.findByText("埋め込みコードをコピー")));
    };
    await press();
    await waitFor(() =>
      expect(said).toHaveBeenCalledWith("埋め込めるのは、みんなに公開しているものだけだよ"),
    );
    expect(oembed).toHaveBeenCalledWith(expect.stringMatching(/\/oembed\?path=%2Fwatch%2Fv1$/));
    expect(sent).toEqual([]);
    expect(copyAndSay).not.toHaveBeenCalled();
    await press();
    await waitFor(() =>
      expect(copyAndSay).toHaveBeenCalledWith("<iframe></iframe>", "engagement:share.embedCopied"),
    );
    expect(sent).toEqual([
      expect.objectContaining({
        method: "recordShare",
        request: expect.objectContaining({ target: engagement.ShareTarget.LINK_COPY }),
      }),
    ]);
    oembed.mockRestore();
  });

  it("opens the note composer with the link", async () => {
    const { sent } = server();
    await show(<ShareAction subject={SUBJECT} title="記事" testID="share" />);
    await act(() => fireEvent.press(screen.getByTestId("share")));
    await act(async () => fireEvent.press(await screen.findByText("ノートに書く")));
    await waitFor(() =>
      expect(jest.mocked(router.push)).toHaveBeenCalledWith(
        `/notes/compose?text=${encodeURIComponent("https://tokuly.test/news/n1")}`,
      ),
    );
    expect(sent).toEqual([
      expect.objectContaining({
        method: "recordShare",
        request: expect.objectContaining({ target: engagement.ShareTarget.NOTE }),
      }),
    ]);
  });

  it("lists the content's own entries first, then report", async () => {
    server();
    const pin = jest.fn();
    await show(
      <MoreAction
        subject={SUBJECT}
        actions={[{ key: "pin", label: "ピン", onPress: pin }]}
        testID="more"
      />,
    );
    await act(() => fireEvent.press(screen.getByTestId("more")));
    expect(screen.getByTestId("sheet-pin")).toBeOnTheScreen();
    expect(screen.getByTestId("sheet-report")).toBeOnTheScreen();
  });
});
