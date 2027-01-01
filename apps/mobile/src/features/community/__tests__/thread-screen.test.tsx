import { Code, ConnectError } from "@connectrpc/connect";
import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, community, create } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import { coverScreen } from "@tokuly/core/attention";
import { applyCommunityEvent } from "@tokuly/core/community";
import { router } from "expo-router";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { testQueryClient } from "#/testing/query";
import { ThreadScreen } from "../thread-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
const mockClient: { service: () => object } = { service: () => ({}) };
// The real one dials the server again and again, which keeps jest from exiting.
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
// The one account signed in all along.
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: mockClient }),
  isActive: () => true,
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useFocusEffect: () => undefined,
  router: { push: jest.fn() },
  Stack: { Screen: () => null },
}));

/** The boards as the server answers them, with the replies written. */
function server(member: boolean, pages = 1, locked = false) {
  const orders: boolean[] = [];
  const reacted: unknown[] = [];
  const read: unknown[] = [];
  const written: { threadId: string; body: string; replyToId: string }[] = [];
  const replies = [
    create(community.ReplySchema, { id: "r1", threadId: "t1", number: 1, body: "よろしく！" }),
  ];
  mockClient.service = () => ({
    getCommunity: async () => ({
      community: create(community.CommunitySchema, {
        id: "c1",
        handle: "neko",
        name: "ねこ部",
        viewer: {
          status: member ? community.MembershipStatus.MEMBER : community.MembershipStatus.NONE,
        },
      }),
    }),
    getThread: async () => ({
      thread: create(community.ThreadSchema, {
        id: "t1",
        shortId: "abc",
        communityId: "c1",
        channelId: "ch1",
        title: "はじめまして！",
        body: "ねこ好き集まれ",
        replyCount: replies.length,
        locked,
        viewer: { canReply: member && !locked, unread: member },
      }),
    }),
    listChannels: async () => ({
      channels: [create(community.ChannelSchema, { id: "ch1", name: "雑談", emoji: "💬" })],
    }),
    listReplies: async ({
      newestFirst,
      page,
    }: {
      newestFirst: boolean;
      page?: { cursor?: string };
    }) => {
      orders.push(newestFirst);
      const at = Number(page?.cursor || 1);
      if (pages > 1)
        return {
          replies: [
            create(community.ReplySchema, { id: `p${at}`, number: at, body: `${at}ページめ` }),
          ],
          page: { nextCursor: at < pages ? String(at + 1) : "" },
        };
      return {
        replies: newestFirst ? [...replies].reverse() : [...replies],
        page: { nextCursor: "" },
      };
    },
    createReply: async (request: { threadId: string; body: string; replyToId: string }) => {
      written.push(request);
      const reply = create(community.ReplySchema, {
        id: "r2",
        threadId: "t1",
        number: 2,
        body: request.body,
      });
      replies.push(reply);
      return { reply };
    },
    getReply: async ({ replyId }: { replyId: string }) => ({
      reply: create(community.ReplySchema, {
        id: replyId,
        threadId: "t1",
        body: `${replyId} です`,
      }),
    }),
    markRead: async ({ target }: { target: unknown }) => {
      read.push(target);
      return {};
    },
    setReaction: async (request: unknown) => {
      reacted.push(request);
      return {};
    },
    batchGetEngagement: async ({ subjects }: { subjects: common.SubjectRef[] }) => ({
      engagements: subjects.map((subject) => ({
        subject,
        interactionsEnabled: true,
        reactions: { likeCount: 1n, emojiCounts: [], viewerReactions: [], rules: { emoji: true } },
      })),
    }),
  });
  jest.mocked(api).mockReturnValue(mockClient as never);
  const replyComes = (queryClient: QueryClient, replyId: string) => {
    const value = { communityId: "c1", threadId: "t1", replyId, replyCount: 2, unread: true };
    const event = {
      case: "replyCreated",
      value: create(community.ReplyCreatedSchema, value),
    } as const;
    applyCommunityEvent(queryClient, event, () => mockClient.service() as never);
  };
  return { written, orders, reacted, read, replyComes };
}

async function show(linkedReplyId?: string) {
  const queryClient = testQueryClient();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <ThreadScreen handle="neko" threadId="abc" linkedReplyId={linkedReplyId} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return queryClient;
}

describe("a link to a mini app in a post", () => {
  const APP_ID = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
  const LINK = `${WEB_URL}/miniapps/${APP_ID}`;

  /** The thread and its reply link to the mini app, which opens or does not. */
  function linking(openable: boolean) {
    server(true);
    const boards = mockClient.service() as Record<string, unknown>;
    mockClient.service = () => ({
      ...boards,
      getThread: async () => ({
        thread: create(community.ThreadSchema, {
          id: "t1",
          shortId: "abc",
          communityId: "c1",
          title: "旅行のお金",
          body: `これで割ろう ${LINK}?p=%2Ftrip`,
          viewer: { canReply: true },
        }),
      }),
      listReplies: async () => ({
        replies: [
          create(community.ReplySchema, { id: "r1", threadId: "t1", number: 1, body: LINK }),
        ],
        page: { nextCursor: "" },
      }),
      getMiniApp: async () => {
        if (!openable) throw new ConnectError("gone", Code.NotFound);
        const miniApp = { appId: APP_ID, name: "割り勘", origin: "https://apps.example" };
        return { miniApp: create(dev.MiniAppSchema, miniApp), grantedScopes: [] };
      },
    });
  }

  it("is the mini app's own card in the thread and in a reply, and opens it", async () => {
    linking(true);
    await show();
    await waitFor(() => expect(screen.getAllByTestId("mini-app-card")).toHaveLength(2));
    await fireEvent.press(screen.getAllByTestId("mini-app-card")[0]!);
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/miniapps/[id]",
      params: { id: APP_ID, p: "/trip", t: "t1" },
    });
  });

  it("is the card a mini app shared, with its buttons, in place of the words of a thread and of a reply", async () => {
    linking(true);
    const boards = mockClient.service() as Record<string, unknown>;
    const button = { label: "行ける", path: "/?a=1" };
    const miniAppCard = { appId: APP_ID, title: "カラオケ", buttons: [button] };
    mockClient.service = () => ({
      ...boards,
      getThread: async () => ({
        thread: create(community.ThreadSchema, {
          id: "t1",
          shortId: "abc",
          communityId: "c1",
          title: "あそぼう",
          body: `カラオケ\n${LINK}`,
          miniAppCard,
          viewer: { canReply: true },
        }),
      }),
      listReplies: async () => ({
        replies: [
          create(community.ReplySchema, {
            id: "r1",
            threadId: "t1",
            number: 1,
            body: `カラオケ\n${LINK}`,
            miniAppCard,
          }),
        ],
        page: { nextCursor: "" },
      }),
    });
    await show();
    await waitFor(() => expect(screen.getAllByText("行ける")).toHaveLength(2));
    expect(screen.queryByText(new RegExp(APP_ID))).toBeNull();
    await fireEvent.press(screen.getAllByText("行ける")[1]!);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/miniapps/[id]",
      params: { id: APP_ID, p: "/?a=1", t: "t1" },
    });
  });

  it("is an address like any other when it cannot be opened", async () => {
    linking(false);
    await show();
    await waitFor(() => expect(screen.getAllByTestId("own-page-card")).toHaveLength(2));
    expect(screen.queryByTestId("mini-app-card")).toBeNull();
  });
});

describe("ThreadScreen", () => {
  it("names the thread's channel, and opens its board there", async () => {
    server(true);
    await show();
    expect(await screen.findByTestId("thread-channel")).toHaveTextContent("💬 雑談");
    await fireEvent.press(screen.getByTestId("thread-channel-open"));
    expect(router.push).toHaveBeenCalledWith("/g/neko?channel=ch1");
  });

  it("shows the thread and its replies, and answers one of them", async () => {
    const { written } = server(true);
    await show();
    expect(await screen.findByText("ねこ好き集まれ")).toBeOnTheScreen();
    expect(await screen.findByText("よろしく！")).toBeOnTheScreen();
    await fireEvent.press(screen.getByLabelText("#1に返信する"));
    await fireEvent.changeText(screen.getByTestId("composer-input"), "こちらこそ！");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() =>
      expect(written).toEqual([
        { threadId: "t1", body: "こちらこそ！", assetIds: [], stampId: "", replyToId: "r1" },
      ]),
    );
    expect(await screen.findByText("こちらこそ！")).toBeOnTheScreen();
  });

  it("opens a mini app's command with the thread as its place and posts nothing; any other text is a reply", async () => {
    const { written } = server(true);
    const boards = mockClient.service();
    const miniApp = create(dev.MiniAppSchema, {
      appId: "0193b7a2-1c2d-7e3f-8a9b-000000000001",
      name: "割り勘",
      origin: "https://apps.example",
      commands: [{ name: "warikan", description: "みんなで割る", path: "/new" }],
    });
    mockClient.service = () => ({
      ...boards,
      listMyMiniApps: async () => ({ miniApps: [miniApp] }),
    });
    await show();
    await screen.findByText("ねこ好き集まれ");
    const write = async (text: string) => {
      await fireEvent.changeText(screen.getByTestId("composer-input"), text);
      await fireEvent(screen.getByTestId("composer-input"), "selectionChange", {
        nativeEvent: { selection: { start: text.length, end: text.length } },
      });
    };
    const opened = (p: string) => ({
      pathname: "/miniapps/[id]",
      params: { id: miniApp.appId, p, t: "t1" },
    });
    await write("/wari");
    await fireEvent.press(await screen.findByLabelText("/warikan 割り勘 · みんなで割る"));
    await waitFor(() => expect(router.push).toHaveBeenLastCalledWith(opened("/new")));
    await write("/warikan 3000");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(router.push).toHaveBeenLastCalledWith(opened("/new?text=3000")));
    expect(screen.getByTestId("composer-input").props.value).toBe("");
    expect(written).toEqual([]);
    await write("/shrug もう");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await waitFor(() => expect(written).toMatchObject([{ body: "/shrug もう" }]));
  });

  it("is read once the person looks at it", async () => {
    (AppState as { currentState: string }).currentState = "active";
    const { read } = server(true);
    const uncover = coverScreen();
    await show();
    await screen.findByText("よろしく！");
    expect(read).toEqual([]);
    await act(async () => uncover());
    await waitFor(() => expect(read).toEqual([{ case: "threadId", value: "t1" }]));
  });

  it("is read again as a reply comes, once it is looked at", async () => {
    (AppState as { currentState: string }).currentState = "active";
    const { read, replyComes } = server(true);
    const queryClient = await show();
    await waitFor(() => expect(read).toHaveLength(1));
    await act(async () => replyComes(queryClient, "r2"));
    expect(await screen.findByText("r2 です")).toBeOnTheScreen();
    await waitFor(() => expect(read).toHaveLength(2));
    const uncover = await act(async () => coverScreen());
    await act(async () => replyComes(queryClient, "r3"));
    expect(await screen.findByText("r3 です")).toBeOnTheScreen();
    expect(read).toHaveLength(2);
    await act(async () => uncover());
    await waitFor(() => expect(read).toHaveLength(3));
  });

  it("likes a reply, and turns the replies' order round", async () => {
    const { orders, reacted } = server(true);
    await show();
    await fireEvent.press(await screen.findByTestId("reply-1-like"));
    await waitFor(() =>
      expect(reacted).toEqual([
        expect.objectContaining({
          subject: { type: common.SubjectType.COMMUNITY_REPLY, id: "r1" },
        }),
      ]),
    );
    expect(screen.getByTestId("reply-1-react")).toBeOnTheScreen();
    expect(screen.getByTestId("thread-react")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("replies-order"));
    await waitFor(() => expect(orders).toEqual([false, true]));
    expect(await screen.findByText("新しい順")).toBeOnTheScreen();
  });

  it("keeps what arrives newest first behind a word until it is asked for, and one's own not", async () => {
    const { replyComes } = server(true);
    const queryClient = await show();
    await screen.findByText("よろしく！");
    await fireEvent.press(screen.getByTestId("replies-order"));
    await screen.findByText("新しい順");
    await screen.findByText("よろしく！");
    await act(async () => replyComes(queryClient, "r7"));
    const pill = await screen.findByTestId("replies-arrived");
    expect(pill).toHaveTextContent("新しい返信 1件");
    expect(screen.queryByText("r7 です")).not.toBeOnTheScreen();

    await fireEvent.changeText(screen.getByTestId("composer-input"), "わたしの");
    await fireEvent.press(screen.getByTestId("composer-send"));
    expect(await screen.findByText("わたしの")).toBeOnTheScreen();
    expect(screen.queryByText("r7 です")).not.toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("replies-arrived"));
    expect(await screen.findByText("r7 です")).toBeOnTheScreen();
    expect(screen.queryByTestId("replies-arrived")).not.toBeOnTheScreen();
  });

  it("asks someone outside to join before they reply", async () => {
    server(false);
    await show();
    expect(await screen.findByTestId("reply-blocked")).toHaveTextContent(
      "参加すると返信できるよ！",
    );
    expect(screen.queryByTestId("composer-input")).not.toBeOnTheScreen();
  });

  it("does not ask someone outside to join a thread nobody can reply to", async () => {
    server(false, 1, true);
    await show();
    expect(await screen.findByTestId("reply-blocked")).toHaveTextContent(
      "このスレッドはロック中。返信はできないよ。",
    );
  });

  it("reads on to the reply a link leads to, and shows the replies then, with it lit", async () => {
    const { orders } = server(true, 4);
    await show("p3");
    expect(await screen.findByTestId("reply-3")).toBeSelected();
    // Not the page after it: that one is read when it is scrolled to.
    expect(orders.length).toBeGreaterThanOrEqual(3);
    expect(screen.queryByTestId("reply-1")).not.toBeSelected();
  });

  it("shows the thread when the reply a link led to is gone", async () => {
    server(true, 2);
    await show("deleted");
    expect(await screen.findByTestId("reply-1")).not.toBeSelected();
  });
});
