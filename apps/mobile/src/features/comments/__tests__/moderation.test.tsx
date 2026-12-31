import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, engagement } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ownerOf } from "#/features/session/as-account";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { applyReviewQueue } from "../moderation";
import { BlockedCommenters, Rules } from "../moderation-rules";
import { CommentsScreen } from "../moderation-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const { CommentStatus, HoldReason } = engagement;

/** A server with one held comment by Aoi, and rules. */
function server() {
  const state = {
    refuse: false,
    /** An answer that takes its time. */
    wait: undefined as Promise<void> | undefined,
    blocked: false,
    comments: [
      create(engagement.CommentSchema, {
        id: "c1",
        text: "見て https://example.com",
        status: CommentStatus.HELD,
        holdReason: HoldReason.LINK,
        author: { user: { id: "u2", handle: "aoi", displayName: "あおい" } },
      }),
    ],
    rules: create(engagement.ModerationSettingsSchema, { blockedWords: ["ばか"] }),
    saves: [] as engagement.ModerationSettings[],
  };
  const guard = () => {
    if (state.refuse) throw new Error("no");
  };
  const held = () => state.comments.filter((each) => each.status === CommentStatus.HELD);
  const service = {
    listReceivedComments: async (request: { status: engagement.CommentStatus }) => ({
      heldCount: held().length,
      comments: (request.status
        ? state.comments.filter((c) => c.status === request.status)
        : state.comments
      ).map((comment) => create(engagement.CommentInContextSchema, { comment })),
    }),
    listMyComments: async () => ({ comments: [] }),
    approveComment: async () => {
      guard();
      state.comments = state.comments.map((c) => ({ ...c, status: CommentStatus.PUBLISHED }));
      return {};
    },
    blockCommenter: async () => {
      guard();
      state.blocked = true;
      state.comments = [];
      return {};
    },
    listBlockedCommenters: async () => ({
      commenters: [
        create(engagement.BlockedCommenterSchema, {
          id: "b1",
          commenter: { user: { id: "u2", handle: "aoi", displayName: "あおい" } },
        }),
      ],
    }),
    unblockCommenter: async () => {
      guard();
      return {};
    },
    getModerationSettings: async () => ({ settings: state.rules }),
    updateModerationSettings: async ({ settings }: { settings: engagement.ModerationSettings }) => {
      guard();
      state.rules = create(engagement.ModerationSettingsSchema, settings);
      state.saves.push(state.rules);
      await state.wait;
      return { settings: state.rules };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return state;
}

async function open(page: React.ReactElement): Promise<QueryClient> {
  // The real session store: a switch in it is one for the app's writes too.
  const client = testQueryClient({}, () => ownerOf(useSessionStore.getState().generation));
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{page}</QueryClientProvider>
    </SafeAreaProvider>,
  );
  return client;
}

beforeEach(() => {
  said.mockClear();
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "u1" } } } as never,
  });
});
afterEach(() => useSessionStore.setState({ state: { status: "unknown" } }));

describe("the comment manager", () => {
  it("shows why a comment waits, and keeps its place in the queue once approved", async () => {
    server();
    await open(<CommentsScreen tab="queue" />);
    await screen.findByText("リンクが入っているよ");
    await fireEvent.press(screen.getByTestId("comment-approve-c1"));
    expect(await screen.findByTestId("decided")).toHaveTextContent(/コメントを承認したよ！/);
    expect(screen.getByTestId("comment-row-c1")).toBeOnTheScreen();
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("keeps the comment when the server refuses, and says so", async () => {
    server().refuse = true;
    await open(<CommentsScreen tab="queue" />);
    await fireEvent.press(await screen.findByTestId("comment-approve-c1"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("comment-approve-c1")).toBeTruthy();
  });

  it("asks before it stops someone from commenting", async () => {
    const state = server();
    await open(<CommentsScreen tab="queue" />);
    await fireEvent.press(await screen.findByTestId("comment-more-c1"));
    await fireEvent.press(screen.getByText("コメントをブロック"));
    expect(state.blocked).toBe(false);
    await fireEvent.press(await screen.findByTestId("confirm-ok"));
    await waitFor(() => expect(state.blocked).toBe(true));
  });

  it("counts what waits as it is pushed", async () => {
    const state = server();
    const client = await open(<CommentsScreen tab="queue" />);
    await screen.findByTestId("comment-approve-c1");
    state.comments = [];
    await act(async () =>
      applyReviewQueue(
        client,
        create(engagement.EngagementEventSchema, {
          event: { case: "reviewQueueChanged", value: { heldCount: 0n } },
        }),
      ),
    );
    await screen.findByText("確認待ちのコメントはないよ");
  });
});

describe("the comment rules", () => {
  it("add several words at once, without the ones already there", async () => {
    const state = server();
    await open(<Rules />);
    await fireEvent.changeText(
      await screen.findByTestId("comment-rules-word"),
      "ばか、うざい, spam",
    );
    await fireEvent.press(screen.getByTestId("comment-rules-add"));
    await waitFor(() => expect(state.rules.blockedWords).toEqual(["ばか", "うざい", "spam"]));
    await waitFor(() => expect(screen.getByTestId("comment-rules-word")).toHaveProp("value", ""));
  });

  it("take no word that is too long, and say so under it", async () => {
    const state = server();
    await open(<Rules />);
    await fireEvent.changeText(await screen.findByTestId("comment-rules-word"), "あ".repeat(51));
    await fireEvent.press(screen.getByTestId("comment-rules-add"));
    expect(await screen.findByText(/言葉は1〜50文字/)).toBeOnTheScreen();
    expect(state.saves).toHaveLength(0);
    await fireEvent.changeText(screen.getByTestId("comment-rules-word"), "あ");
    expect(screen.queryByText(/言葉は1〜50文字/)).toBeNull();
  });

  it("save two switches moved one after the other, neither undoing the other", async () => {
    const state = server();
    await open(<Rules />);
    await fireEvent(await screen.findByTestId("comment-rules-hold-all"), "valueChange", true);
    await fireEvent(screen.getByTestId("comment-rules-hold-links"), "valueChange", true);
    await waitFor(() => expect(state.saves).toHaveLength(2));
    expect(state.rules).toMatchObject({ holdAll: true, holdLinks: true });
  });

  it("do not go to the account that took over while they waited their turn", async () => {
    const state = server();
    let answer = () => {};
    state.wait = new Promise((resolve) => {
      answer = () => resolve();
    });
    await open(<Rules />);
    await fireEvent(await screen.findByTestId("comment-rules-hold-all"), "valueChange", true);
    await fireEvent(screen.getByTestId("comment-rules-hold-links"), "valueChange", true);
    useSessionStore.setState({
      state: { status: "signedIn", sessionId: "s2", me: { user: { id: "u9" } } } as never,
    });
    await act(async () => answer());
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(state.saves).toHaveLength(1);
  });

  it("put a switch back when it could not be saved, and keep the words typed", async () => {
    server().refuse = true;
    await open(<Rules />);
    await fireEvent(await screen.findByTestId("comment-rules-hold-all"), "valueChange", true);
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("comment-rules-hold-all")).toHaveProp("value", false);
    await fireEvent.changeText(screen.getByTestId("comment-rules-word"), "spam");
    await fireEvent.press(screen.getByTestId("comment-rules-add"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(2));
    expect(screen.getByTestId("comment-rules-word")).toHaveProp("value", "spam");
  });
});

it("someone let back in leaves the list of blocked commenters", async () => {
  server();
  await open(<BlockedCommenters />);
  await fireEvent.press(await screen.findByTestId("comment-unblock-b1"));
  await screen.findByText("ブロックしている人はいないよ");
});
