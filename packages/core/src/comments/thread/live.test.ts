import { InfiniteQueryObserver, QueryClient } from "@tanstack/query-core";
import { common, create, engagement } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { type ClientSource, journal, reread } from "../../query";
import type { ReplyPages, ThreadPages } from "./cache";
import { addOwnComment, dropComment, movePin, replyCounts } from "./changes";
import { threadKeys } from "./keys";
import { applyThreadEvent } from "./live";

/** The comments server, answering when the test says so. */
const server = {
  lists: [] as ((comments: engagement.Comment[]) => void)[],
  replies: [] as ((replies: engagement.Comment[]) => void)[],
  single: [] as ((comment: engagement.Comment | undefined) => void)[],
  /** How the last list was asked for, and the numbers the next answers have. */
  asked: undefined as { page?: { limit?: number } } | undefined,
  total: { totalCount: 0n, totalCountApart: 0n },
};
const comments = (() => ({
  listComments: (request: typeof server.asked) =>
    new Promise((resolve) => {
      server.asked = request;
      server.lists.push((comments) =>
        resolve(create(engagement.ListCommentsResponseSchema, { comments, ...server.total })),
      );
    }),
  listReplies: () =>
    new Promise((resolve) =>
      server.replies.push((replies) =>
        resolve(create(engagement.ListRepliesResponseSchema, { replies })),
      ),
    ),
  getComment: () => new Promise((resolve) => server.single.push((comment) => resolve({ comment }))),
})) as unknown as ClientSource<typeof engagement.CommentService>;

const subject = { type: common.SubjectType.NOTE, id: "n1" };
const threadKey = threadKeys.thread(subject, engagement.CommentSort.TOP);
const comment = (id: string, parentId = "") =>
  create(engagement.CommentSchema, { id, parentId, text: id });

/** The thread as the screen reads it, on screen, with `listed` held from before. */
function threadOnScreen(queryClient: QueryClient, listed: engagement.Comment[]) {
  queryClient.setQueryData<ThreadPages>(threadKey, {
    pages: [create(engagement.ListCommentsResponseSchema, { comments: listed })],
    pageParams: [""],
  });
  const observer = new InfiniteQueryObserver(queryClient, {
    queryKey: threadKey,
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      comments().listComments({ subject, page: { limit: 20 } }, { signal }),
    persister: journal,
    initialPageParam: "",
    getNextPageParam: () => undefined,
    staleTime: 0,
  } as never);
  return observer.subscribe(() => {});
}
const listedIds = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<ThreadPages>(threadKey)
    ?.pages.flatMap((page) => page.comments.map((item) => item.id));
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("a comment removed while the thread is read again", () => {
  it("stays removed when the read answers with it", async () => {
    server.lists.length = 0;
    const queryClient = new QueryClient();
    const unwatch = threadOnScreen(queryClient, [comment("a"), comment("doomed")]);
    await vi.waitFor(() => expect(server.lists).toHaveLength(1));

    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentRemoved",
      value: create(engagement.CommentRemovedSchema, { commentId: "doomed", removedCount: 1 }),
    });
    expect(listedIds(queryClient)).toEqual(["a"]);
    // That read was answered before the comment was hidden.
    server.lists[0]?.([comment("a"), comment("doomed")]);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(listedIds(queryClient)).toEqual(["a"]);
    unwatch();
  });
});

describe("a comment fetched after commentAdded", () => {
  it("does not come back when it was removed while it was fetched", async () => {
    server.single.length = 0;
    const queryClient = new QueryClient();
    queryClient.setQueryData<ThreadPages>(threadKey, {
      pages: [create(engagement.ListCommentsResponseSchema, { comments: [comment("a")] })],
      pageParams: [""],
    });
    // Its author has blocks in place: the push carries no comment, the page fetches it.
    const adding = applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentAdded",
      value: create(engagement.CommentAddedSchema, { commentId: "late" }),
    });
    await vi.waitFor(() => expect(server.single).toHaveLength(1));
    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentRemoved",
      value: create(engagement.CommentRemovedSchema, { commentId: "late", removedCount: 1 }),
    });
    server.single[0]?.(comment("late"));
    await adding;
    expect(listedIds(queryClient)).toEqual(["a"]);
  });
});

describe("a pin given while the thread is open", () => {
  const pin = (id: string): engagement.EngagementEvent["event"] => ({
    case: "commentPinned",
    value: create(engagement.CommentPinnedSchema, { commentId: id, pinned: true }),
  });
  const pinned = (queryClient: QueryClient) =>
    queryClient
      .getQueryData<ThreadPages>(threadKey)
      ?.pages.flatMap((page) => page.comments.filter((item) => item.pinned).map((item) => item.id));

  it("moves nothing when somebody else gave it, and brings in nothing", async () => {
    server.lists.length = 0;
    server.single.length = 0;
    const queryClient = new QueryClient();
    const unwatch = threadOnScreen(queryClient, [comment("a"), comment("b"), comment("c")]);
    await vi.waitFor(() => expect(server.lists).toHaveLength(1));
    server.lists[0]?.([comment("a"), comment("b"), comment("c")]);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));

    await applyThreadEvent(queryClient, comments, subject, false, pin("c"));
    expect(listedIds(queryClient)).toEqual(["a", "b", "c"]);
    expect(pinned(queryClient)).toEqual(["c"]);
    await applyThreadEvent(queryClient, comments, subject, false, pin("on a page further down"));
    expect(listedIds(queryClient)).toEqual(["a", "b", "c"]);
    expect(pinned(queryClient)).toEqual([]);
    expect(server.single).toHaveLength(0);
    expect(server.lists).toHaveLength(1);
    unwatch();
  });

  it("moves one's own at once, and the one that lost it where the server has it", async () => {
    server.lists.length = 0;
    const queryClient = new QueryClient();
    const old = { ...comment("old"), pinned: true };
    const unwatch = threadOnScreen(queryClient, [old, comment("a"), comment("b")]);
    await vi.waitFor(() => expect(server.lists).toHaveLength(1));
    server.lists[0]?.([old, comment("a"), comment("b")]);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));

    // Its push may be there before its answer.
    await applyThreadEvent(queryClient, comments, subject, true, pin("b"));
    movePin(queryClient, subject, "b", true);
    expect(listedIds(queryClient)).toEqual(["b", "old", "a"]);
    await vi.waitFor(() => expect(server.lists).toHaveLength(2));
    server.lists[1]?.([{ ...comment("b"), pinned: true }, comment("a"), comment("old")]);
    await vi.waitFor(() => expect(listedIds(queryClient)).toEqual(["b", "a", "old"]));
    expect(pinned(queryClient)).toEqual(["b"]);
    unwatch();
  });
});

describe("the number of comments", () => {
  it("is read alone when it moved otherwise for the viewer", async () => {
    server.lists.length = 0;
    const queryClient = new QueryClient();
    queryClient.setQueryData<ThreadPages>(threadKey, {
      pages: [
        create(engagement.ListCommentsResponseSchema, {
          comments: [comment("a"), comment("b")],
          totalCount: 2n,
        }),
      ],
      pageParams: [""],
    });
    const total = () => queryClient.getQueryData<ThreadPages>(threadKey)?.pages[0]?.totalCount;
    const outdated = applyThreadEvent(queryClient, comments, subject, false, {
      case: "countersOutdated",
      value: create(engagement.CountersOutdatedSchema, {}),
    });
    await vi.waitFor(() => expect(server.lists).toHaveLength(1));
    expect(server.asked?.page?.limit).toBe(1);
    // Pushed meanwhile: not shown with a distance that is out of date, and read after this answer.
    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "countersChanged",
      value: create(engagement.CountersChangedSchema, { commentCount: 9n }),
    });
    expect(total()).toBe(2n);
    server.total = { totalCount: 1n, totalCountApart: -1n };
    server.lists[0]?.([comment("b")]);
    await vi.waitFor(() => expect(server.lists).toHaveLength(2));
    expect(total()).toBe(1n);
    server.total = { totalCount: 2n, totalCountApart: -1n };
    server.lists[1]?.([comment("b")]);
    await outdated;
    // The comments on screen stay as they are.
    expect([total(), listedIds(queryClient)]).toEqual([2n, ["a", "b"]]);
    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "countersChanged",
      value: create(engagement.CountersChangedSchema, { commentCount: 4n }),
    });
    expect(total()).toBe(3n);
  });
});

describe("replies", () => {
  const repliesKey = threadKeys.replies(subject, "a");

  it("are read again with the thread, and a reply removed meanwhile stays removed", async () => {
    server.replies.length = 0;
    const queryClient = new QueryClient();
    queryClient.setQueryData<ReplyPages>(repliesKey, {
      pages: [create(engagement.ListRepliesResponseSchema, { replies: [comment("r1", "a")] })],
      pageParams: [""],
    });
    const observer = new InfiniteQueryObserver(queryClient, {
      queryKey: repliesKey,
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        comments().listReplies({ commentId: "a", page: { limit: 20 } }, { signal }),
      persister: journal,
      initialPageParam: "",
      getNextPageParam: () => undefined,
      staleTime: Number.POSITIVE_INFINITY,
    } as never);
    const unwatch = observer.subscribe(() => {});
    await settled();
    expect(server.replies).toHaveLength(0);

    // The topic is back after a gap: everything under the subject is read again, replies too.
    void reread(queryClient, [threadKeys.subject(subject), threadKeys.repliesOf(subject)]);
    await vi.waitFor(() => expect(server.replies).toHaveLength(1));
    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentRemoved",
      value: create(engagement.CommentRemovedSchema, { commentId: "r1", parentId: "a" }),
    });
    server.replies[0]?.([comment("r1", "a"), comment("r2", "a")]);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(
      queryClient
        .getQueryData<ReplyPages>(repliesKey)
        ?.pages.flatMap((page) => page.replies.map((reply) => reply.id)),
    ).toEqual(["r2"]);
    unwatch();
  });
});

describe("the comment a link pointed at", () => {
  it("is forgotten when it is removed, also from a read of it on its way", async () => {
    server.single.length = 0;
    const queryClient = new QueryClient();
    const key = threadKeys.focused("doomed");
    const reading = queryClient.fetchQuery({
      queryKey: key,
      queryFn: ({ signal }) => comments().getComment({ commentId: "doomed" }, { signal }),
      persister: journal,
    });
    await vi.waitFor(() => expect(server.single).toHaveLength(1));
    await applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentRemoved",
      value: create(engagement.CommentRemovedSchema, { commentId: "doomed" }),
    });
    server.single[0]?.(comment("doomed"));
    await reading;
    expect(queryClient.getQueryData(key)).toBeNull();
  });
});

describe("whoever shows the thread", () => {
  it("hears of a comment before it is listed, and not of one it lists already", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData<ThreadPages>(threadKey, {
      pages: [create(engagement.ListCommentsResponseSchema, { comments: [comment("a")] })],
      pageParams: [""],
    });
    const heard: unknown[] = [];
    const arrive = (id: string) =>
      applyThreadEvent(
        queryClient,
        comments,
        subject,
        false,
        {
          case: "commentAdded",
          value: create(engagement.CommentAddedSchema, { commentId: id, comment: comment(id) }),
        },
        ({ id: arriving }) => heard.push([arriving, listedIds(queryClient)]),
      );
    await arrive("b");
    await arrive("a");
    expect(heard).toEqual([["b", ["a"]]]);
    expect(listedIds(queryClient)).toEqual(["b", "a"]);
  });
});

describe("one's own reply, whose push may come before its answer", () => {
  const countOf = (queryClient: QueryClient) =>
    queryClient.getQueryData<ThreadPages>(threadKey)?.pages[0]?.comments[0]?.replyCount;
  const pushed = (queryClient: QueryClient, replyCount: number) =>
    applyThreadEvent(queryClient, comments, subject, false, {
      case: "commentUpdated",
      value: create(engagement.CommentUpdatedSchema, {
        commentId: "root",
        comment: { ...comment("root"), replyCount },
      }),
    });

  it.each(["before", "after"] as const)(
    "is counted once, and leaves once: the push %s",
    async (push) => {
      const queryClient = new QueryClient();
      queryClient.setQueryData<ThreadPages>(threadKey, {
        pages: [create(engagement.ListCommentsResponseSchema, { comments: [comment("root")] })],
        pageParams: [""],
      });
      const reply = comment("mine", "root");

      let counts = replyCounts(queryClient, subject);
      if (push === "before") await pushed(queryClient, 1);
      addOwnComment(queryClient, subject, reply, counts);
      if (push === "after") await pushed(queryClient, 1);
      expect(countOf(queryClient)).toBe(1);

      await pushed(queryClient, 2);
      counts = replyCounts(queryClient, subject);
      if (push === "before") await pushed(queryClient, 1);
      dropComment(queryClient, subject, reply, 1, counts);
      if (push === "after") await pushed(queryClient, 1);
      expect(countOf(queryClient)).toBe(1);
    },
  );
});
