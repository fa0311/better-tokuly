import { QueryClient } from "@tanstack/query-core";
import { common, create, engagement } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import type { ClientSource, TopicConnection, TopicFrame } from "../../query";
import type { ReplyPages, ThreadPages } from "./cache";
import { threadKeys } from "./keys";
import { heartComment, likeComment } from "./likes";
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
  const hearted = (id: string) => all().find((each) => each.id === id)?.hearted;
  return { queryClient, tell, likes, shown, own, hearted, listComments, getComment };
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

type Answer = { reactions?: engagement.ReactionSummary };

/** A request that is answered when the test says so. */
function request() {
  let answer: (value: Answer | undefined) => void = () => {};
  let refuse: (error: Error) => void = () => {};
  const sent = new Promise<Answer | undefined>((resolve, reject) => {
    answer = resolve;
    refuse = reject;
  });
  return { send: () => sent, answer, refuse };
}
const total = (likeCount: bigint) => ({
  reactions: create(engagement.ReactionSummarySchema, { likeCount }),
});

it("shows one's own like at the tap, and keeps somebody's that is told before the answer", async () => {
  const { queryClient, likes, shown, own } = thread();
  const { send, answer } = request();
  const answered = likeComment(queryClient, subject, comment("a", 5n), LIKE, send);
  expect([shown()[0], own("a")]).toEqual(["a6", LIKE]);
  likes("a", 7n);
  answer(total(6n));
  await answered;
  expect([shown()[0], own("a")]).toEqual(["a7", LIKE]);
});

it("counts a second tap before the comment was drawn again once", async () => {
  const { queryClient, shown } = thread();
  const first = request();
  const taps = [1, 2].map(() =>
    likeComment(queryClient, subject, comment("a", 5n), LIKE, first.send),
  );
  expect(shown()[0]).toBe("a6");
  first.answer(total(6n));
  await Promise.all(taps);
  expect(shown()[0]).toBe("a6");
});

it("takes a refused like back, and not somebody's that came meanwhile", async () => {
  const { queryClient, likes, shown, own } = thread();
  const { send, refuse } = request();
  const answered = likeComment(queryClient, subject, comment("a", 5n), LIKE, send);
  likes("a", 6n);
  refuse(new Error("no"));
  await expect(answered).rejects.toThrow("no");
  expect([shown()[0], own("a")]).toEqual(["a6", undefined]);
});

it("takes a like back that nobody was there to send for", async () => {
  const { queryClient, shown, own } = thread();
  const { send, answer } = request();
  const answered = likeComment(queryClient, subject, comment("r", 0n, "a"), LIKE, send);
  expect([shown()[2], own("r")]).toEqual(["r1", LIKE]);
  answer(undefined);
  await answered;
  expect([shown()[2], own("r")]).toEqual(["r0", undefined]);
});

it("gives the creator's heart at the tap, and takes a refused one back", async () => {
  const { queryClient, hearted } = thread();
  const given = request();
  const first = heartComment(queryClient, subject, comment("a", 5n), true, given.send);
  expect(hearted("a")).toBe(true);
  given.answer({});
  await first;
  expect(hearted("a")).toBe(true);
  const taken = request();
  const before = { ...comment("a", 5n), hearted: true };
  const second = heartComment(queryClient, subject, before, false, taken.send);
  expect(hearted("a")).toBe(false);
  taken.refuse(new Error("no"));
  await expect(second).rejects.toThrow("no");
  expect(hearted("a")).toBe(true);
});
