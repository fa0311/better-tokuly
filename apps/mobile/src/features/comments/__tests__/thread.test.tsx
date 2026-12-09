import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, engagement } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CommentThread } from "../thread";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const SUBJECT = { type: common.SubjectType.SHORT, id: "s1" };

const comment = (id: string, user: typeof ME, text: string, extra: object = {}) =>
  create(engagement.CommentSchema, {
    id,
    subject: SUBJECT,
    author: { user },
    text,
    viewer: { isAuthor: user === ME, canDelete: user === ME },
    ...extra,
  });

function server({ enabled = true } = {}) {
  const sent: { method: string; request: unknown }[] = [];
  const service = {
    listComments: async () => ({
      comments: [comment("c1", YUI, "かわいい！", { replyCount: 1, likeCount: 2n })],
      page: { nextCursor: "" },
      totalCount: 1n,
      commentsEnabled: enabled,
    }),
    listReplies: async () => ({
      replies: [comment("r1", ME, "ありがとう", { parentId: "c1" })],
      page: { nextCursor: "" },
    }),
    createComment: async (request: unknown) => {
      sent.push({ method: "createComment", request });
      return { comment: comment("c9", ME, "x", { status: engagement.CommentStatus.PUBLISHED }) };
    },
    deleteComment: async (request: unknown) => {
      sent.push({ method: "deleteComment", request });
      return {};
    },
    setReaction: async (request: unknown) => {
      sent.push({ method: "setReaction", request });
      return {};
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: ME, timeZone: "Asia/Tokyo" } },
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
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

describe("CommentThread", () => {
  it("opens the replies, likes a comment and answers it as a reply", async () => {
    const { sent } = server();
    await show(<CommentThread subject={SUBJECT} />);
    expect(await screen.findByText("かわいい！")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("comment-replies-c1")));
    expect(await screen.findByText("ありがとう")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("comment-like-c1")));
    expect(sent[0]).toEqual({
      method: "setReaction",
      request: {
        subject: { type: common.SubjectType.COMMENT, id: "c1" },
        reaction: { kind: engagement.ReactionKind.LIKE, emoji: "" },
      },
    });

    await act(() => fireEvent.press(screen.getByTestId("comment-reply-c1")));
    expect(screen.getByText(/ゆいさんに返信/)).toBeOnTheScreen();
    await act(() => fireEvent.changeText(screen.getByTestId("comment-input"), "どういたしまして"));
    await act(() => fireEvent.press(screen.getByTestId("comment-send")));
    expect(sent[1]).toEqual({
      method: "createComment",
      request: { subject: SUBJECT, text: "どういたしまして", parentId: "c1" },
    });
  });

  it("offers report, not delete, on someone else's comment", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-c1")));
    expect(screen.getByTestId("sheet-report")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-delete")).toBeNull();
  });

  it("asks before deleting one's own reply, in the app's own question", async () => {
    const { sent } = server();
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-replies-c1")));
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-r1")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-delete")));
    expect(pendingConfirms().at(-1)).toMatchObject({ description: "ありがとう", danger: true });
    await answerNextConfirm(true);
    expect(sent).toContainEqual({ method: "deleteComment", request: { commentId: "r1" } });
  });

  it("says comments are off and offers no field", async () => {
    server({ enabled: false });
    await show(<CommentThread subject={SUBJECT} />);
    expect(await screen.findByTestId("comments-off")).toBeOnTheScreen();
    expect(screen.queryByTestId("comment-input")).toBeNull();
  });

  it("keeps a note's earlier comments readable, with the page's word and no way to answer", async () => {
    server({ enabled: false });
    await show(<CommentThread subject={SUBJECT} closedNotice="前のコメントはここで読めるよ" />);
    expect(await screen.findByText("かわいい！")).toBeOnTheScreen();
    expect(screen.getByTestId("comments-off")).toHaveTextContent("前のコメントはここで読めるよ");
    expect(screen.queryByTestId("comment-input")).toBeNull();
    expect(screen.queryByTestId("comment-reply-c1")).toBeNull();
  });
});
