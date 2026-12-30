import { QueryClient } from "@tanstack/query-core";
import { common, create, engagement } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import type { ClientSource, TopicConnection, TopicFrame } from "../../query";
import type { ReplyPages, ThreadPages } from "./cache";
import { threadKeys } from "./keys";
import { answerLike, guessLike } from "./likes";
import { followThread } from "./live";

const { LIKE } = engagement.ReactionKind;
const subject = { type: common.SubjectType.VIDEO, id: "v1" };
const UUID = "01a2c584-0000-7000-8000-000000000001";
const threadKey = threadKeys.thread(subject, engagement.CommentSort.TOP);

const comment = (id: string, likeCount: bigint, parentId = "") =>
  create(engagement.CommentSchema, { id, parentId, likeCount, viewer: {} });

/** A thread that is read, and what its connection brings. */
function thread() {
  const queryClient = new QueryClient();
  queryClient.setQueryData<ThreadPages>(threadKey, {
    pages: [
      create(engagement.ListCommentsResponseSchema, {
        comments: [comment("a", 5n), comment("b", 1n)],
      }),
    ],
    pageParams: [""],
  });
  queryClient.setQueryData<ReplyPages>(threadKeys.replies(subject, "a"), {
    pages: [create(engagement.ListRepliesResponseSchema, { replies: [comment("r", 0n, "a")] })],
    pageParams: [""],
  });
  const listComments = vi.fn();
  const getComment = vi.fn();
  let hear: (frame: TopicFrame) => void = () => {};
  const connection: TopicConnection = {
    onFrame: (listener) => {
      hear = listener;
      return () => {};
    },
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  };
  const comments = (() => ({ listComments, getComment })) as unknown as ClientSource<
    typeof engagement.CommentService
  >;
  followThread(queryClient, connection, comments, subject, UUID, false);
  const tell = (id: string, event: engagement.EngagementEvent["event"]) =>
    hear({
      topic: `subject:${common.SubjectType.COMMENT}:${id}`,
      body: {
        case: "engagement",
        value: create(engagement.EngagementEventSchema, {
          subject: { type: common.SubjectType.COMMENT, id },
          event,
        }),
      },
    });
  const likes = (id: string, likeCount: bigint) =>
    tell(id, {
      case: "countersChanged",
      value: create(engagement.CountersChangedSchema, { reactions: { likeCount } }),
    });
  const all = () => [
    ...(queryClient.getQueryData<ThreadPages>(threadKey)?.pages.flatMap((p) => p.comments) ?? []),
    ...(queryClient
      .getQueryData<ReplyPages>(threadKeys.replies(subject, "a"))
      ?.pages.flatMap((p) => p.replies) ?? []),
  ];
  const shown = () => all().map(({ id, likeCount }) => `${id}${likeCount}`);
  const own = (id: string) => all().find((each) => each.id === id)?.viewer?.reaction?.kind;
  return { queryClient, tell, likes, shown, own, listComments, getComment };
}

it("changes the number where the comment or reply stands, without a read", () => {
  const { likes, shown, listComments, getComment } = thread();
  likes("b", 9n);
  likes("r", 2n);
  likes("elsewhere", 4n);
  expect(shown()).toEqual(["a5", "b9", "r2"]);
  expect(listComments).not.toHaveBeenCalled();
  expect(getComment).not.toHaveBeenCalled();
});

it("reads the one comment whose number is said to be out of date", async () => {
  const { tell, shown, listComments, getComment } = thread();
  getComment.mockResolvedValue({ comment: comment("b", 3n) });
  tell("b", { case: "countersOutdated", value: create(engagement.CountersOutdatedSchema) });
  await vi.waitFor(() => expect(shown()).toEqual(["a5", "b3", "r0"]));
  expect(getComment).toHaveBeenCalledExactlyOnceWith({ commentId: "b" });
  expect(listComments).not.toHaveBeenCalled();
});

it("keeps somebody's like that is told while one's own is on its way", async () => {
  const { queryClient, likes, shown, own } = thread();
  let answer: (value: { reactions: engagement.ReactionSummary }) => void = () => {};
  const before = comment("a", 5n);
  guessLike(queryClient, subject, before, LIKE);
  expect([shown()[0], own("a")]).toEqual(["a6", LIKE]);
  const answered = answerLike(
    queryClient,
    subject,
    before.id,
    LIKE,
    new Promise<{ reactions: engagement.ReactionSummary }>((resolve) => {
      answer = resolve;
    }),
    before,
  );
  likes("a", 7n);
  answer({ reactions: create(engagement.ReactionSummarySchema, { likeCount: 6n }) });
  await answered;
  expect([shown()[0], own("a")]).toEqual(["a7", LIKE]);
});

it("takes a refused like back, and not somebody's that came meanwhile", async () => {
  const { queryClient, likes, shown, own } = thread();
  const before = comment("a", 5n);
  guessLike(queryClient, subject, before, LIKE);
  let refuse: (error: Error) => void = () => {};
  const answered = answerLike(
    queryClient,
    subject,
    before.id,
    LIKE,
    new Promise<{ reactions?: engagement.ReactionSummary }>((_, reject) => {
      refuse = reject;
    }),
    before,
  );
  likes("a", 6n);
  refuse(new Error("no"));
  await expect(answered).rejects.toThrow("no");
  expect([shown()[0], own("a")]).toEqual(["a6", undefined]);
});
