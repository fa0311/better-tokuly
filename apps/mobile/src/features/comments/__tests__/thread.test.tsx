import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { common, create, engagement } from "@tokuly/api";
import { attentionHeld } from "@tokuly/core/attention";
import { router, useLocalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Reveal } from "#/components/reveal";
import { toast } from "#/components/toast";
import { clearDrafts, useDrafts } from "#/features/session/drafts";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { cardTopics } from "#/lib/card-topic";
import { asksToLeave } from "#/testing/leaving";
import { answerNextConfirm, pendingConfirms } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { CommentThread } from "../comment-thread";
import { CommentsSheet } from "../sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
const mockFollowed = new Map<string, { onSubscribed?(): void }>();
const mockListeners = new Set<(frame: unknown) => void>();
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: (listener: (frame: unknown) => void) => {
      mockListeners.add(listener);
      return () => mockListeners.delete(listener);
    },
    subscribe: (topic: string, options: object) => {
      mockFollowed.set(topic, options);
      return { release: () => mockFollowed.delete(topic) };
    },
    start: () => {},
  }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useLocalSearchParams: jest.fn(() => ({})),
  router: { push: jest.fn(), setParams: jest.fn() },
}));

const ME = { id: "me", handle: "me", displayName: "わたし" };
const YUI = { id: "yui", handle: "yui", displayName: "ゆい" };
const SUBJECT = { type: common.SubjectType.SHORT, id: "5f0c1a52-6a0e-4d8e-9f57-0d9b8a4f1c11" };

/**
 * What the subject's topic says while the thread is open. The screen follows in its own time (the
 * query cache tells it later): each test waits for what is seen of it.
 */
const push = (event: engagement.EngagementEvent["event"], subject = SUBJECT) =>
  act(async () => {
    for (const listener of mockListeners)
      listener({ body: { case: "engagement", value: { subject, event } } });
  });
const arrives = (added: engagement.Comment) =>
  push({
    case: "commentAdded",
    value: create(engagement.CommentAddedSchema, {
      commentId: added.id,
      parentId: added.parentId,
      comment: { ...added, viewer: undefined },
    }),
  });
const goes = (commentId: string, parentId = "") =>
  push({
    case: "commentRemoved",
    value: create(engagement.CommentRemovedSchema, { commentId, parentId }),
  });
/** The comments and replies on screen, from the top. */
const rows = () =>
  screen
    .queryAllByTestId(/^comment-[a-z]\d+$/)
    .map(({ props }) => String(props.testID).replace("comment-", ""));

const comment = (id: string, user: typeof ME, text: string, extra: object = {}) =>
  create(engagement.CommentSchema, {
    id,
    subject: SUBJECT,
    author: { user },
    text,
    viewer: { isAuthor: user === ME, canDelete: user === ME },
    ...extra,
  });

const PICTURE = { assetId: "a1", url: "/media/a1.webp", width: 1200, height: 900 };

function server({
  enabled = true,
  failing = false,
  listed: comments = [comment("c1", YUI, "かわいい！", { replyCount: 1, likeCount: 2n })],
  replies = [comment("r1", ME, "ありがとう", { parentId: "c1" })],
} = {}) {
  const state = { failing };
  const sent: { method: string; request: unknown }[] = [];
  const service: Record<string, unknown> = {
    listComments: async () => {
      if (state.failing) throw new Error("away");
      return listed();
    },
    listReplies: async ({ page }: { page?: { cursor?: string } }) =>
      page?.cursor
        ? { replies: [comment("r2", YUI, "またね", { parentId: "c1" })], page: { nextCursor: "" } }
        : {
            replies,
            page: { nextCursor: "next" },
          },
  };
  const listed = () => ({
    comments,
    page: { nextCursor: "" },
    totalCount: BigInt(comments.length),
    commentsEnabled: enabled,
  });
  Object.assign(service, {
    createComment: async (request: unknown) => {
      sent.push({ method: "createComment", request });
      return { comment: comment("c9", ME, "x", { status: engagement.CommentStatus.PUBLISHED }) };
    },
    deleteComment: async (request: unknown) => {
      sent.push({ method: "deleteComment", request });
      return { removedCount: 1 };
    },
    ...Object.fromEntries(
      ["pinComment", "unpinComment", "setCommentHeart", "hideComment", "blockCommenter"].map(
        (method) => [
          method,
          async (request: unknown) => {
            sent.push({ method, request });
            return {};
          },
        ],
      ),
    ),
    updateComment: async (request: { commentId: string; text: string }) => {
      sent.push({ method: "updateComment", request });
      const viewer = { isAuthor: true, canEdit: true };
      return { comment: comment(request.commentId, ME, request.text, { viewer }) };
    },
    setReaction: async (request: unknown) => {
      sent.push({ method: "setReaction", request });
      return {};
    },
  });
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: ME, timeZone: "Asia/Tokyo" } },
  } as never);
  return { sent, state };
}

async function show(children: ReactNode) {
  // Asked once: a refusal here is the answer, not something to wait out.
  const client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

let onTestEnd = () => {};
beforeEach(() => {
  jest.clearAllMocks();
  clearDrafts();
});
afterEach(() => {
  onTestEnd();
  onTestEnd = () => {};
});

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
    await act(() => fireEvent.changeText(screen.getByTestId("composer-input"), "どういたしまして"));
    // What is being written holds the next video back, until it is sent.
    expect(attentionHeld()).toBe(true);
    await act(() => fireEvent.press(screen.getByTestId("composer-send")));
    expect(attentionHeld()).toBe(false);
    expect(sent[1]).toEqual({
      method: "createComment",
      request: { subject: SUBJECT, text: "どういたしまして", parentId: "c1" },
    });
  });

  it("brings a reply just written into view where the replies are open", async () => {
    server();
    const revealed = jest.fn();
    await show(
      <Reveal value={revealed}>
        <CommentThread subject={SUBJECT} />
      </Reveal>,
    );
    await fireEvent.press(await screen.findByTestId("comment-replies-c1"));
    await screen.findByText("ありがとう");
    Object.assign(api().service({} as never), {
      createComment: async () => ({
        comment: comment("r9", ME, "どういたしまして", {
          parentId: "c1",
          status: engagement.CommentStatus.PUBLISHED,
        }),
      }),
    });
    expect(revealed).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("comment-reply-c1"));
    await fireEvent.changeText(screen.getByTestId("composer-input"), "どういたしまして");
    await fireEvent.press(screen.getByTestId("composer-send"));
    await screen.findByTestId("comment-r9");
    await waitFor(() => expect(revealed).toHaveBeenCalledTimes(1));
  });

  it.each([
    ["like", "comment-like-c1", "setReaction"],
    ["heart", "comment-heart-c1", "setCommentHeart"],
  ])(
    "shows one's own %s at the tap, and takes it back when it is refused",
    async (_, button, method) => {
      const viewer = { canModerate: true };
      server({ listed: [comment("c1", YUI, "かわいい！", { likeCount: 2n, viewer })] });
      let refuse: (error: Error) => void = () => {};
      const refused = new Promise((_resolve, reject) => {
        refuse = reject;
      });
      const service = api().service({} as never) as unknown as Record<string, unknown>;
      service[method] = () => refused;
      const said = jest.spyOn(toast, "error").mockReturnValue(0);
      await show(<CommentThread subject={SUBJECT} />);
      const tapped = () => screen.getByTestId(button);
      await screen.findByTestId(button);
      expect(tapped()).not.toBeSelected();
      await act(() => fireEvent.press(tapped()));
      await waitFor(() => expect(tapped()).toBeSelected());
      if (method === "setReaction") expect(tapped()).toHaveTextContent("3");
      expect(said).not.toHaveBeenCalled();

      await act(async () => refuse(new Error("no")));
      await waitFor(() => expect(tapped()).not.toBeSelected());
      if (method === "setReaction") expect(tapped()).toHaveTextContent("2");
      expect(said).toHaveBeenCalledTimes(1);
      said.mockRestore();
    },
  );

  it("shows a like given between the thread's read and the moment the comment is followed", async () => {
    const { PUBLISHED } = engagement.CommentStatus;
    server({ listed: [comment("c1", YUI, "かわいい！", { status: PUBLISHED, likeCount: 2n })] });
    const { COMMENT } = common.SubjectType;
    Object.assign(api().service({} as never), {
      batchGetEngagement: async ({ subjects }: { subjects: { id: string }[] }) => ({
        engagements: subjects.map(({ id }) =>
          create(engagement.SubjectEngagementSchema, {
            subject: { type: COMMENT, id },
            requestedId: id,
            reactions: { likeCount: 3n },
          }),
        ),
      }),
    });
    await show(<CommentThread subject={SUBJECT} />);
    const topic = `subject:${COMMENT}:c1`;
    await waitFor(() => expect(mockFollowed.has(topic)).toBe(true));
    const like = screen.getByTestId("comment-like-c1");
    expect(like).toHaveTextContent("2");
    await act(async () => mockFollowed.get(topic)?.onSubscribed?.());
    await waitFor(() => expect(like).toHaveTextContent("3"));
  });

  it("keeps the number a row was read with where a thread has more rows than are followed", async () => {
    // What else is on screen has all the room but that of two rows: a thread as long as the budget takes seconds to draw.
    const others = Array.from({ length: 42 }, (_, at) => `card:${at}`);
    const leave = others.map((topic) => cardTopics.follow(topic, () => {}));
    onTestEnd = () => {
      for (const left of leave) left();
    };
    await waitFor(() => expect(others.every((topic) => mockFollowed.has(topic))).toBe(true));
    const ids = ["c1", "c2", "c3"];
    const { PUBLISHED } = engagement.CommentStatus;
    server({ listed: ids.map((id) => comment(id, YUI, id, { status: PUBLISHED })) });
    const service = api().service({} as never) as unknown as Record<string, unknown>;
    service.setReaction = async () => ({
      reactions: create(engagement.ReactionSummarySchema, { likeCount: 2n }),
    });
    await show(<CommentThread subject={SUBJECT} />);
    const topicOf = (id: string) => `subject:${common.SubjectType.COMMENT}:${id}`;
    const followed = () => ids.filter((id) => mockFollowed.has(topicOf(id)));
    const [first, last] = ["c1", "c3"];
    await waitFor(() => expect(followed()).toEqual(["c2", "c3"]));
    const before = rows();
    /** Somebody's like reaches the rows that are followed. */
    for (const id of [first, last])
      if (mockFollowed.has(topicOf(id)))
        await push(
          {
            case: "countersChanged",
            value: create(engagement.CountersChangedSchema, { reactions: { likeCount: 1n } }),
          },
          { type: common.SubjectType.COMMENT, id },
        );
    const likeOf = (id: string) => screen.getByTestId(`comment-like-${id}`);
    await waitFor(() => expect(likeOf(last)).toHaveTextContent("1"));
    expect(likeOf(first)).not.toHaveTextContent(/\d/);
    await act(() => fireEvent.press(likeOf(first)));
    await waitFor(() => expect(likeOf(first)).toHaveTextContent("2"));
    expect(rows()).toEqual(before);
    expect(before).toEqual(ids);
  });

  it("answers a reply by its author's handle, and keeps what was being written", async () => {
    const { sent } = server({
      replies: [comment("r2", YUI, "またね", { parentId: "c1", timestampSeconds: 75 })],
    });
    const seekTo = jest.fn();
    await show(<CommentThread subject={SUBJECT} playing={{ currentTime: () => 12.6, seekTo }} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-replies-c1")));
    // The moment a comment points at is a button that takes the player there.
    await act(async () => fireEvent.press(await screen.findByLabelText("1:15 にジャンプ")));
    expect(seekTo).toHaveBeenCalledWith(75);
    await act(() => fireEvent.press(screen.getByTestId("comment-reply-r2")));
    expect(screen.getByTestId("composer-input")).toHaveDisplayValue("@yui ");
    // Not answered after all: the handle goes with the answer, words of one's own do not.
    await act(() => fireEvent.press(screen.getByTestId("composer-cancel")));
    expect(screen.getByTestId("composer-input")).toHaveDisplayValue("");
    await act(() => fireEvent.changeText(screen.getByTestId("composer-input"), "ここ好き"));
    await act(() => fireEvent.press(screen.getByTestId("comment-reply-r2")));
    expect(screen.getByTestId("composer-input")).toHaveDisplayValue("ここ好き");

    // A moment of the video goes with it.
    await act(() => fireEvent.press(screen.getByTestId("composer-add")));
    await act(() => fireEvent.press(screen.getByText("いまの再生位置をつける")));
    expect(await screen.findByTestId("comment-time")).toHaveTextContent("0:12");
    await act(() => fireEvent.press(screen.getByTestId("composer-send")));
    expect(sent).toEqual([
      {
        method: "createComment",
        request: { subject: SUBJECT, text: "ここ好き", parentId: "r2", timestampSeconds: 12 },
      },
    ]);
    expect(screen.queryByTestId("comment-time")).toBeNull();
  });

  it("keeps a comment and an answer apart until each is sent, also over a visit elsewhere", async () => {
    const { sent } = server();
    const input = () => screen.getByTestId("composer-input");
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-reply-c1")));
    await act(() => fireEvent.changeText(input(), "こたえ"));
    await screen.unmount();

    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByTestId("comment-reply-c1");
    expect(input()).toHaveDisplayValue("");
    await act(() => fireEvent.changeText(input(), "ひとこと"));
    // Its own words from before are there, and the others wait where they were.
    await act(() => fireEvent.press(screen.getByTestId("comment-reply-c1")));
    expect(input()).toHaveDisplayValue("こたえ");
    await act(() => fireEvent.press(screen.getByTestId("composer-send")));
    expect(sent[0]?.request).toMatchObject({ text: "こたえ", parentId: "c1" });
    expect(input()).toHaveDisplayValue("ひとこと");
    await act(() => fireEvent.press(screen.getByTestId("comment-reply-c1")));
    await act(() => fireEvent.press(screen.getByTestId("composer-send")));
    expect(sent[1]?.request).toMatchObject({ text: "ひとこと", parentId: "c1" });
    await screen.unmount();
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByTestId("comment-reply-c1");
    expect(input()).toHaveDisplayValue("");
  });

  it("shows the picture and the stamp of a comment and of a reply, without words too", async () => {
    server({
      listed: [
        comment("c1", YUI, "Love this", { replyCount: 1, image: PICTURE }),
        comment("c2", YUI, "", { stamp: { id: "st1", name: "やったー", imageUrl: "/s/1.webp" } }),
      ],
      replies: [comment("r1", ME, "", { parentId: "c1", image: PICTURE })],
    });
    await show(<CommentThread subject={SUBJECT} />);
    const row = within(await screen.findByTestId("comment-c1"));
    expect(row.getByText("Love this")).toBeOnTheScreen();
    // Its room is there before it has loaded: as high as on the web, in its own shape.
    expect(row.getByTestId("comment-picture")).toHaveStyle({ width: 320, aspectRatio: 4 / 3 });
    expect(within(screen.getByTestId("comment-c2")).getByLabelText("やったー")).toBeOnTheScreen();
    expect(within(screen.getByTestId("comment-c2")).queryByTestId("comment-picture")).toBeNull();

    expect(screen.queryByTestId("media-viewer")).toBeNull();
    await act(() => fireEvent.press(row.getByLabelText("画像を大きく見る")));
    expect(screen.getByTestId("media-viewer")).toBeOnTheScreen();

    await act(() => fireEvent.press(screen.getByTestId("comment-replies-c1")));
    const reply = within(await screen.findByTestId("comment-r1"));
    expect(reply.getByTestId("comment-picture")).toBeOnTheScreen();
  });

  it("lets whoever made the thing pin, heart, hide and block, and dislike like anyone", async () => {
    const moderated = comment("c1", YUI, "かわいい！", { viewer: { canModerate: true } });
    const { sent } = server({ listed: [moderated] });
    await show(<CommentThread subject={SUBJECT} subjectAuthor={{ user: YUI as never }} />);
    expect(await screen.findByText("投稿者")).toBeOnTheScreen();
    await act(() => fireEvent.press(screen.getByTestId("comment-dislike-c1")));
    await act(() => fireEvent.press(screen.getByTestId("comment-heart-c1")));
    const choose = async (entry: string) => {
      await act(() => fireEvent.press(screen.getByTestId("comment-more-c1")));
      await act(() => fireEvent.press(screen.getByTestId(`sheet-${entry}`)));
    };
    await choose("pin");
    await choose("hide");
    await choose("block");
    expect(sent.map(({ method }) => method)).not.toContain("blockCommenter");
    await answerNextConfirm(true);
    const commentId = "c1";
    expect(sent).toEqual([
      {
        method: "setReaction",
        request: {
          subject: { type: common.SubjectType.COMMENT, id: "c1" },
          reaction: { kind: engagement.ReactionKind.DISLIKE, emoji: "" },
        },
      },
      { method: "setCommentHeart", request: { commentId, hearted: true } },
      { method: "pinComment", request: { commentId } },
      { method: "hideComment", request: { commentId } },
      { method: "blockCommenter", request: { target: { case: "commentId", value: commentId } } },
    ]);
  });

  it("changes the words of one's own comment, in the same field as a new one", async () => {
    const mine = comment("c1", ME, "まちがい", { viewer: { isAuthor: true, canEdit: true } });
    const { sent } = server({ listed: [mine] });
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-c1")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-edit")));
    const sheet = within(screen.getByTestId("comment-edit"));
    expect(sheet.getByTestId("composer-input")).toHaveDisplayValue("まちがい");
    await act(() => fireEvent.press(sheet.getByTestId("composer-send")));
    expect(sent).toEqual([]);
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), " ただしい "));
    await act(() => fireEvent.press(sheet.getByTestId("composer-send")));
    expect(sent).toEqual([
      { method: "updateComment", request: { commentId: "c1", text: "ただしい" } },
    ]);
    expect(screen.queryByTestId("comment-edit")).toBeNull();
  });

  it("keeps a comment's change open with all its words when more was typed while it was being saved", async () => {
    const mine = comment("c1", ME, "まちがい", { viewer: { isAuthor: true, canEdit: true } });
    const { sent } = server({ listed: [mine] });
    const service = api().service({} as never) as unknown as {
      updateComment(request: { commentId: string; text: string }): Promise<unknown>;
    };
    const save = service.updateComment;
    const answer = Promise.withResolvers<void>();
    service.updateComment = async (request) => {
      const saved = await save(request);
      await answer.promise;
      return saved;
    };
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-c1")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-edit")));
    const sheet = within(screen.getByTestId("comment-edit"));
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), "ただしい"));
    await act(() => fireEvent.press(sheet.getByTestId("composer-send")));
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), "ただしい、うん"));
    await act(async () => answer.resolve());
    expect(sheet.getByTestId("composer-input")).toHaveDisplayValue("ただしい、うん");
    expect(Object.values(useDrafts.getState().texts)).toEqual(["ただしい、うん"]);
    await act(() => fireEvent.press(sheet.getByTestId("composer-send")));
    expect(sent.map(({ request }) => request)).toEqual([
      { commentId: "c1", text: "ただしい" },
      { commentId: "c1", text: "ただしい、うん" },
    ]);
    expect(screen.queryByTestId("comment-edit")).toBeNull();
    expect(useDrafts.getState().texts).toEqual({});
  });

  it("keeps new words for a comment until they are saved, and shows the comment's own without any", async () => {
    const mine = comment("c1", ME, "まちがい", { viewer: { isAuthor: true, canEdit: true } });
    const { sent } = server({ listed: [mine] });
    const edit = async () => {
      await act(async () => fireEvent.press(await screen.findByTestId("comment-more-c1")));
      await act(() => fireEvent.press(screen.getByTestId("sheet-edit")));
      return within(screen.getByTestId("comment-edit"));
    };
    await show(<CommentThread subject={SUBJECT} />);
    let sheet = await edit();
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), "ただし"));
    await screen.unmount();

    await show(<CommentThread subject={SUBJECT} />);
    sheet = await edit();
    expect(sheet.getByTestId("composer-input")).toHaveDisplayValue("ただし");
    await act(() => fireEvent.press(sheet.getByTestId("composer-send")));
    expect(sent[0]?.request).toEqual({ commentId: "c1", text: "ただし" });
    // The comment says them now, and nothing is kept.
    expect(useDrafts.getState().texts).toEqual({});
    sheet = await edit();
    expect(sheet.getByTestId("composer-input")).toHaveDisplayValue("ただし");
    // Typed back to what it says: nothing is kept.
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), "ただしい"));
    expect(useDrafts.getState().texts).not.toEqual({});
    await act(() => fireEvent.changeText(sheet.getByTestId("composer-input"), "ただし"));
    expect(useDrafts.getState().texts).toEqual({});
  });

  it("asks over what stands beside the words, and not over the words", async () => {
    server();
    await show(
      <CommentThread subject={SUBJECT} playing={{ currentTime: () => 12, seekTo: jest.fn() }} />,
    );
    await screen.findByTestId("comment-reply-c1");
    await act(() => fireEvent.changeText(screen.getByTestId("composer-input"), "ここ好き"));
    expect(asksToLeave()).toBe(false);
    await act(() => fireEvent.press(screen.getByTestId("composer-add")));
    await act(() => fireEvent.press(screen.getByText("いまの再生位置をつける")));
    expect(asksToLeave()).toBe(true);
    await act(() => fireEvent.press(screen.getByTestId("comment-time-remove")));
    expect(asksToLeave()).toBe(false);
  });

  it("offers report, not delete, on someone else's comment", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-c1")));
    expect(screen.getByTestId("sheet-report")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-delete")).toBeNull();
  });

  it("reads on through a comment's replies", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-replies-c1")));
    expect(await screen.findByText("ありがとう")).toBeOnTheScreen();
    expect(screen.queryByText("またね")).toBeNull();
    await act(() => fireEvent.press(screen.getByTestId("comment-replies-more-c1")));
    expect(await screen.findByText("またね")).toBeOnTheScreen();
    expect(screen.queryByTestId("comment-replies-more-c1")).toBeNull();
  });

  it("says its count beside the title, also when nobody wrote yet", async () => {
    server({ listed: [] });
    await show(<CommentThread subject={SUBJECT} />);
    expect(await screen.findByText(/0件/)).toBeOnTheScreen();
  });

  it("says a thread did not arrive and reads it again, instead of saying nobody wrote", async () => {
    const { state } = server({ failing: true });
    await show(<CommentThread subject={SUBJECT} />);
    expect(await screen.findByTestId("comments-failed")).toBeOnTheScreen();
    expect(screen.queryByText("まだコメントがないよ")).toBeNull();
    state.failing = false;
    await act(() => fireEvent.press(screen.getByTestId("comments-failed-retry")));
    expect(await screen.findByText("かわいい！")).toBeOnTheScreen();
  });

  it("keeps a comment over the server's length from being sent, counted as the server counts", async () => {
    const { sent } = server();
    await show(<CommentThread subject={SUBJECT} />);
    // 1000 emoji are 2000 UTF-16 units and still fit; one more does not.
    await act(async () =>
      fireEvent.changeText(await screen.findByTestId("composer-input"), "😀".repeat(1000)),
    );
    expect(screen.getByTestId("composer-send")).toBeEnabled();
    await act(() => fireEvent.changeText(screen.getByTestId("composer-input"), "😀".repeat(1001)));
    expect(screen.getByTestId("composer-send")).toBeDisabled();
    expect(screen.getByTestId("composer-left")).toHaveTextContent("-1");
    expect(sent).toEqual([]);
  });

  it("asks before deleting one's own reply, in the app's own question", async () => {
    const { sent } = server();
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-replies-c1")));
    await act(async () => fireEvent.press(await screen.findByTestId("comment-more-r1")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-delete")));
    expect(pendingConfirms().at(-1)).toMatchObject({
      title: "このコメントを削除する？",
      description: "削除すると元に戻せないよ。",
      danger: true,
    });
    await answerNextConfirm(true);
    expect(sent).toContainEqual({ method: "deleteComment", request: { commentId: "r1" } });
  });

  it("says comments are off and offers no field", async () => {
    server({ enabled: false });
    await show(<CommentThread subject={SUBJECT} />);
    expect(await screen.findByTestId("comments-off")).toBeOnTheScreen();
    expect(screen.queryByTestId("composer-input")).toBeNull();
  });

  it("keeps a note's earlier comments readable, with the page's word and no way to answer", async () => {
    server({ enabled: false });
    await show(<CommentThread subject={SUBJECT} closedNotice="前のコメントはここで読めるよ" />);
    expect(await screen.findByText("かわいい！")).toBeOnTheScreen();
    expect(screen.getByTestId("comments-off")).toHaveTextContent("前のコメントはここで読めるよ");
    expect(screen.queryByTestId("composer-input")).toBeNull();
    expect(screen.queryByTestId("comment-reply-c1")).toBeNull();
  });
});

describe("while the thread is open", () => {
  it("keeps a comment that arrives behind a word, moving nothing, until it is asked for", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("かわいい！");
    await arrives(comment("c2", YUI, "あたらしい"));
    await arrives(comment("c3", YUI, "もっとあたらしい"));
    const pill = await screen.findByTestId("comments-arrived");
    await waitFor(() => expect(pill).toHaveTextContent("新しいコメント 2件"));
    expect(rows()).toEqual(["c1"]);
    // One of them went again before it was seen.
    await goes("c2");
    await waitFor(() => expect(pill).toHaveTextContent("新しいコメント 1件"));
    expect(rows()).toEqual(["c1"]);
    await act(() => fireEvent.press(pill));
    expect(rows()).toEqual(["c3", "c1"]);
    expect(screen.queryByTestId("comments-arrived")).toBeNull();
  });

  it("shows the first comment at once where nobody wrote yet", async () => {
    server({ listed: [] });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("まだコメントがないよ");
    await arrives(comment("c2", YUI, "いちばん"));
    await waitFor(() => expect(rows()).toEqual(["c2"]));
    expect(screen.queryByTestId("comments-arrived")).toBeNull();
  });

  it("shows one's own at once on top, also when its push comes before its answer", async () => {
    server();
    const service = (api() as unknown as { service(): Record<string, unknown> }).service();
    const mine = comment("c9", ME, "わたしの");
    let answer = () => {};
    service.createComment = () =>
      new Promise((resolve) => {
        answer = () => resolve({ comment: mine });
      });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("かわいい！");
    const field = screen.getByTestId("composer-input");
    await act(() => fireEvent.changeText(field, "わたしの"));
    await act(() => fireEvent.press(screen.getByTestId("composer-send")));
    await arrives(mine);
    await waitFor(() => expect(rows()).toEqual(["c9", "c1"]));
    expect(screen.queryByTestId("comments-arrived")).toBeNull();
    expect(field).toHaveDisplayValue("わたしの");
    await act(async () => answer());
    await waitFor(() => expect(field).toHaveDisplayValue(""));
    expect(rows()).toEqual(["c9", "c1"]);
    expect(screen.queryByTestId("comments-arrived")).toBeNull();
  });

  it("shows what waits once everything else is gone", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("かわいい！");
    await arrives(comment("c2", YUI, "あたらしい"));
    await screen.findByTestId("comments-arrived");
    await goes("c1");
    await waitFor(() => expect(rows()).toEqual(["c2"]));
    expect(screen.queryByTestId("comments-arrived")).toBeNull();
  });

  it("changes and takes away what is shown, in its place", async () => {
    server({ listed: [comment("c1", YUI, "まえ"), comment("c2", YUI, "べつの")] });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("まえ");
    await push({
      case: "commentUpdated",
      value: create(engagement.CommentUpdatedSchema, {
        commentId: "c1",
        comment: { id: "c1", text: "あと", likeCount: 3n },
      }),
    });
    expect(await screen.findByText("あと")).toBeOnTheScreen();
    expect(rows()).toEqual(["c1", "c2"]);
    await goes("c1");
    await waitFor(() => expect(rows()).toEqual(["c2"]));
  });

  it("changes the number of likes where the comment stands, as its own topic tells", async () => {
    const status = engagement.CommentStatus.PUBLISHED;
    const listed = ["c1", "c2"].map((id) => comment(id, YUI, `言葉 ${id}`, { status }));
    server({ listed });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("言葉 c2");
    const { COMMENT } = common.SubjectType;
    await waitFor(() => expect([...mockFollowed.keys()]).toContain(`subject:${COMMENT}:c2`));
    await push(
      {
        case: "countersChanged",
        value: create(engagement.CountersChangedSchema, { reactions: { likeCount: 7n } }),
      },
      { type: COMMENT, id: "c2" },
    );
    expect(await within(screen.getByTestId("comment-like-c2")).findByText("7")).toBeOnTheScreen();
    expect(rows()).toEqual(["c1", "c2"]);
  });

  it("marks a pin somebody else gives where the comment stands, and moves one's own on top", async () => {
    const viewer = { canModerate: true };
    const listed = ["c1", "c2", "c3"].map((id) => comment(id, YUI, `言葉 ${id}`, { viewer }));
    server({ listed });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("言葉 c3");
    const mark = "ピン留めされたコメント";
    const pins = (pinned: boolean) =>
      push({
        case: "commentPinned",
        value: create(engagement.CommentPinnedSchema, { commentId: "c2", pinned }),
      });
    await pins(true);
    expect(await within(screen.getByTestId("comment-c2")).findByText(mark)).toBeOnTheScreen();
    expect(rows()).toEqual(["c1", "c2", "c3"]);
    await pins(false);
    await waitFor(() => expect(screen.queryByText(mark)).toBeNull());
    expect(rows()).toEqual(["c1", "c2", "c3"]);

    // The next read has it on top, as the server lists it.
    listed.splice(
      0,
      3,
      { ...(listed[2] as (typeof listed)[0]), pinned: true },
      ...listed.slice(0, 2),
    );
    await act(() => fireEvent.press(screen.getByTestId("comment-more-c3")));
    await act(() => fireEvent.press(screen.getByTestId("sheet-pin")));
    await waitFor(() => expect(rows()).toEqual(["c3", "c1", "c2"]));
    expect(within(screen.getByTestId("comment-c3")).getByText(mark)).toBeOnTheScreen();
  });

  it("says beside an open comment's count that a reply arrived, and shows it when asked", async () => {
    server();
    const service = (api() as unknown as { service(): Record<string, unknown> }).service();
    // They are read again each time they are unfolded: the server has what it said arrived.
    const written = [comment("r1", ME, "ありがとう", { parentId: "c1" })];
    const listReplies = jest.fn(async () => ({ replies: [...written], page: { nextCursor: "" } }));
    service.listReplies = listReplies;
    const answers = (reply: engagement.Comment) => {
      written.push(reply);
      return arrives(reply);
    };
    await show(<CommentThread subject={SUBJECT} />);
    await act(async () => fireEvent.press(await screen.findByTestId("comment-replies-c1")));
    await screen.findByText("ありがとう");
    await answers(comment("r2", YUI, "またね", { parentId: "c1" }));
    const more = await screen.findByTestId("comment-replies-arrived-c1");
    expect(more).toHaveTextContent("+1");
    expect(more).toHaveAccessibleName("新しい返信 1件");
    expect(rows()).toEqual(["c1", "r1"]);
    await act(() => fireEvent.press(more));
    expect(rows()).toEqual(["c1", "r1", "r2"]);
    // Folded meanwhile, they are all there when it is opened again.
    await act(() => fireEvent.press(screen.getByTestId("comment-replies-c1")));
    await answers(comment("r3", YUI, "ばいばい", { parentId: "c1" }));
    // What says so while they are folded is their count, which the server sends after it.
    await push({
      case: "commentUpdated",
      value: create(engagement.CommentUpdatedSchema, {
        commentId: "c1",
        comment: { id: "c1", text: "かわいい！", replyCount: 3 },
      }),
    });
    await screen.findByText("返信 3件");
    await act(() => fireEvent.press(screen.getByTestId("comment-replies-c1")));
    expect(rows()).toEqual(["c1", "r1", "r2", "r3"]);
    // The same once that read has answered.
    await waitFor(() => expect(listReplies).toHaveBeenCalledTimes(2));
    await act(async () => void (await listReplies.mock.results[1]?.value));
    expect(rows()).toEqual(["c1", "r1", "r2", "r3"]);
    expect(screen.queryByTestId("comment-replies-arrived-c1")).toBeNull();
  });

  it("stops following when it closes", async () => {
    server();
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByText("かわいい！");
    expect([...mockFollowed.keys()]).toEqual([`subject:${SUBJECT.type}:${SUBJECT.id}`]);
    await screen.unmount();
    expect([mockFollowed.size, mockListeners.size]).toEqual([0, 0]);
  });
});

describe("an address that leads to a comment", () => {
  const answer = comment("r9", YUI, "ここだよ", { parentId: "c9" });
  const asked = comment("c9", ME, "どこ？", { replyCount: 1 });
  const lead = (found: object, on = SUBJECT) => {
    server({ replies: [comment("r1", ME, "さきの返信", { parentId: "c9" })] });
    const service = (api() as unknown as { service(): Record<string, unknown> }).service();
    service.getComment = async () => ({ ...found, subject: { subject: on } });
    jest.mocked(useLocalSearchParams).mockReturnValue({ comment: "x" });
    // Taken off the address, as the router does.
    jest.mocked(router.setParams).mockImplementation(() => {
      jest.mocked(useLocalSearchParams).mockReturnValue({});
    });
  };
  afterEach(() => jest.mocked(useLocalSearchParams).mockReturnValue({}));

  it("stays open under the profile of somebody in it: back leads to it", async () => {
    server({ listed: [comment("c1", YUI, "みて")] });
    const onClose = jest.fn();
    await show(<CommentsSheet subject={SUBJECT} visible onClose={onClose} />);
    await fireEvent.press(await screen.findByText("ゆい"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "yui" },
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens the sheet with it first and lit, from a page and from a sheet nobody opened", async () => {
    lead({ comment: asked });
    await show(<CommentsSheet subject={SUBJECT} visible={false} onClose={() => {}} />);
    const sheet = await screen.findByTestId("comments-sheet");
    expect(await within(sheet).findByTestId("comment-c9")).toBeSelected();
    const rows = within(sheet).getAllByTestId(/^comment-(c1|c9)$/);
    expect(rows.map((row) => row.props.testID)).toEqual(["comment-c9", "comment-c1"]);
    expect(router.setParams).toHaveBeenCalledWith({ comment: undefined });
  });

  it("shows a reply right under what it answers, before the replies written earlier", async () => {
    lead({ comment: answer, parent: asked });
    await show(<CommentThread subject={SUBJECT} />);
    const sheet = await screen.findByTestId("comments-sheet");
    expect(await within(sheet).findByTestId("comment-r9")).toBeSelected();
    await within(sheet).findByTestId("comment-r1");
    expect(within(sheet).getByTestId("comment-c9")).not.toBeSelected();
    const rows = within(sheet).getAllByTestId(/^comment-(r1|r9)$/);
    expect(rows.map((row) => row.props.testID)).toEqual(["comment-r9", "comment-r1"]);
  });

  it("opens one sheet where the same thing is there twice, as in a feed with few shorts", async () => {
    lead({ comment: asked });
    const sheet = <CommentsSheet subject={SUBJECT} visible={false} onClose={() => {}} />;
    await show(
      <>
        {sheet}
        {sheet}
      </>,
    );
    await screen.findByTestId("comment-c9");
    expect(screen.getAllByTestId("comments-sheet")).toHaveLength(1);
  });

  it("opens nothing where the comment is on something else", async () => {
    lead({ comment: asked }, { ...SUBJECT, id: "s2" });
    await show(<CommentThread subject={SUBJECT} />);
    await screen.findByTestId("comment-c1");
    expect(screen.queryByTestId("comments-sheet")).toBeNull();
    expect(router.setParams).not.toHaveBeenCalled();
  });
});
