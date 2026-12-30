import { create } from "@bufbuild/protobuf";
import { QueryClient } from "@tanstack/query-core";
import { community, plans } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { planKeys } from "../plans/keys";
import {
  applyCommunityEvent,
  communityLeft,
  dropClosedCommunity,
  dropFromList,
  dropMember,
  dropReply,
  dropThread,
  readThread,
  rereadCommunity,
  storeMember,
  upsertReply,
} from "./cache";
import { communityKeys } from "./keys";
import { communityQueries } from "./queries";

const thread = create(community.ThreadSchema, { id: "t1", communityId: "c1", replyCount: 1 });
const reply = (id: string) => create(community.ReplySchema, { id, threadId: "t1" });
const noBoards = () => {
  throw new Error("not asked");
};

type Pages<T> = { pages: { items: T[]; nextCursor: string }[] };

describe("threads and replies in the cache", () => {
  it("a new reply goes on top of a newest-first list and at the end of a complete oldest-first one", () => {
    const queryClient = new QueryClient();
    const page = { items: [reply("r1")], nextCursor: "" };
    queryClient.setQueryData(communityKeys.replies("t1", true), {
      pages: [page],
      pageParams: [""],
    });
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [page],
      pageParams: [""],
    });
    upsertReply(queryClient, reply("r2"));
    const ids = (newestFirst: boolean) =>
      queryClient
        .getQueryData<Pages<community.Reply>>(communityKeys.replies("t1", newestFirst))
        ?.pages[0]?.items.map((each) => each.id);
    expect(ids(true)).toEqual(["r2", "r1"]);
    expect(ids(false)).toEqual(["r1", "r2"]);
  });

  it("a removed reply leaves the list and the thread's count follows, on its page and in lists", () => {
    const queryClient = new QueryClient();
    const options = { channelId: "", sort: 0, window: 0, tag: "" };
    queryClient.setQueryData(communityKeys.thread("t1"), thread);
    queryClient.setQueryData(communityKeys.threads("c1", options), {
      pages: [{ pinned: [], items: [thread], nextCursor: "" }],
      pageParams: [""],
    });
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [{ items: [reply("r1")], nextCursor: "" }],
      pageParams: [""],
    });
    applyCommunityEvent(
      queryClient,
      {
        case: "replyRemoved",
        value: create(community.ReplyRemovedSchema, {
          communityId: "c1",
          threadId: "t1",
          replyId: "r1",
          replyCount: 0,
        }),
      },
      noBoards,
    );
    expect(queryClient.getQueryData<community.Thread>(communityKeys.thread("t1"))?.replyCount).toBe(
      0,
    );
    const list = queryClient.getQueryData<Pages<community.Thread>>(
      communityKeys.threads("c1", options),
    );
    expect(list?.pages[0]?.items[0]?.replyCount).toBe(0);
    const replies = queryClient.getQueryData<Pages<community.Reply>>(
      communityKeys.replies("t1", false),
    );
    expect(replies?.pages[0]?.items).toEqual([]);
  });
});

describe("what is unread of a thread", () => {
  /** A thread open on its page, read so far, in a community the viewer is in or only looks at. */
  function open(status: community.MembershipStatus) {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      communityKeys.community("neko"),
      create(community.CommunitySchema, { id: "c1", handle: "neko", viewer: { status } }),
    );
    const viewer = create(community.ThreadViewerSchema, { canReply: true });
    queryClient.setQueryData(communityKeys.thread("t1-short"), { ...thread, viewer });
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [{ items: [], nextCursor: "" }],
      pageParams: [""],
    });
    const read: (() => void)[] = [];
    const boards = () =>
      ({
        getReply: async () => ({ reply: reply("r1") }),
        markRead: () => new Promise((done) => read.push(() => done({}))),
      }) as never;
    const shown = () =>
      queryClient.getQueryData<community.Thread>(communityKeys.thread("t1-short"));
    const comes = async (
      mine = false,
      from: Parameters<typeof applyCommunityEvent>[2] = boards,
    ) => {
      const value = {
        communityId: "c1",
        threadId: "t1",
        replyId: "r1",
        replyCount: 2,
        unread: !mine,
      };
      applyCommunityEvent(
        queryClient,
        { case: "replyCreated", value: create(community.ReplyCreatedSchema, value) },
        from,
      );
      await new Promise((done) => setTimeout(done));
      return [shown()?.viewer?.unread, shown()?.viewer?.unreadReplyCount];
    };
    return { queryClient, boards, read, shown, comes };
  }
  const { MEMBER, NONE } = community.MembershipStatus;

  it("a reply that comes while it is open is, for a member, unless they wrote it", async () => {
    expect(await open(MEMBER).comes()).toEqual([true, 1]);
    expect(await open(MEMBER).comes(true)).toEqual([false, 0]);
    expect(await open(NONE).comes()).toEqual([false, 0]);
  });

  it("a reply that comes to a thread only seen on a card is, for a member, unless they wrote it", async () => {
    const options = { channelId: "", sort: 0, window: 0, tag: "" };
    const key = communityKeys.threads("c1", options);
    const card = async (status: community.MembershipStatus, mine: boolean, pinned = false) => {
      const { queryClient, shown, comes } = open(status);
      const held = [shown()];
      queryClient.clear();
      queryClient.setQueryData(
        communityKeys.community("neko"),
        create(community.CommunitySchema, { id: "c1", handle: "neko", viewer: { status } }),
      );
      queryClient.setQueryData(key, {
        pages: [{ items: pinned ? [] : held, pinned: pinned ? held : [], nextCursor: "" }],
        pageParams: [""],
      });
      // Nothing is asked for: the push says it.
      await comes(mine, noBoards);
      const [page] =
        queryClient.getQueryData<{
          pages: { items: community.Thread[]; pinned: community.Thread[] }[];
        }>(key)?.pages ?? [];
      const seen = page?.items[0] ?? page?.pinned[0];
      return [seen?.replyCount, seen?.viewer?.unread, seen?.viewer?.unreadReplyCount];
    };
    expect(await card(MEMBER, false)).toEqual([2, true, 1]);
    expect(await card(MEMBER, false, true)).toEqual([2, true, 1]);
    expect(await card(MEMBER, true)).toEqual([2, false, 0]);
    expect(await card(NONE, false)).toEqual([2, false, 0]);
  });

  it("is read with the numbers where a push could not say it, but not by what is not to be heard of", async () => {
    const marks = async (unread: boolean, unreadReplyCount: number) => {
      const { queryClient, shown } = open(MEMBER);
      const viewer = create(community.ThreadViewerSchema, { unread, unreadReplyCount });
      const value = { communityId: "c1", threadId: "t1" };
      applyCommunityEvent(
        queryClient,
        {
          case: "threadCountsOutdated",
          value: create(community.ThreadCountsOutdatedSchema, value),
        },
        () => ({ getThread: async () => ({ thread: { ...thread, viewer } }) }) as never,
      );
      await new Promise((done) => setTimeout(done));
      return shown()?.viewer;
    };
    expect(await marks(true, 2)).toMatchObject({
      unread: true,
      unreadReplyCount: 2,
      canReply: true,
    });
    expect(await marks(true, 0)).toMatchObject({ unread: false, unreadReplyCount: 0 });
  });

  it("nothing is once it was read, but a reply that came meanwhile", async () => {
    const { queryClient, boards, read, shown, comes } = open(MEMBER);
    await comes();
    const first = readThread(queryClient, boards, shown()!);
    await comes();
    read[0]?.();
    await first;
    expect(shown()?.viewer?.unread).toBe(true);
    const second = readThread(queryClient, boards, shown()!);
    read[1]?.();
    await second;
    expect(shown()?.viewer).toMatchObject({ unread: false, unreadReplyCount: 0 });
  });
});

describe("the number of replies", () => {
  const options = { channelId: "", sort: 0, window: 0, tag: "" };
  /** A viewer in a block with somebody who replied twice. */
  function apart() {
    const queryClient = new QueryClient();
    const theirs = { ...thread, replyCount: 1, replyCountApart: -2 };
    queryClient.setQueryData(communityKeys.thread("t1-short"), theirs);
    queryClient.setQueryData(communityKeys.threads("c1", options), {
      pages: [{ items: [theirs], pinned: [], nextCursor: "" }],
      pageParams: [""],
    });
    const shown = () => [
      queryClient.getQueryData<community.Thread>(communityKeys.thread("t1-short"))?.replyCount,
      queryClient.getQueryData<Pages<community.Thread>>(communityKeys.threads("c1", options))
        ?.pages[0]?.items[0]?.replyCount,
    ];
    return { queryClient, shown };
  }

  it("of everybody is shown as far from the viewer's as the last read said", () => {
    const { queryClient, shown } = apart();
    const push = (replyCount: number) =>
      applyCommunityEvent(
        queryClient,
        {
          case: "threadCountsChanged",
          value: create(community.ThreadCountsChangedSchema, { threadId: "t1", replyCount }),
        },
        noBoards,
      );
    push(5);
    expect(shown()).toEqual([3, 3]);
    push(1);
    expect(shown()).toEqual([0, 0]);
  });

  it("that moved otherwise for the viewer is read, wherever the thread is shown", async () => {
    const { queryClient, shown } = apart();
    const answers: ((thread: community.Thread) => void)[] = [];
    const boards = () =>
      ({
        getThread: () =>
          new Promise((resolve) => answers.push((read) => resolve({ thread: read }))),
      }) as never;
    applyCommunityEvent(
      queryClient,
      {
        case: "threadCountsOutdated",
        value: create(community.ThreadCountsOutdatedSchema, { communityId: "c1", threadId: "t1" }),
      },
      boards,
    );
    expect(shown()).toEqual([1, 1]);
    // Pushed while it is read: not shown, since the distance is out of date, and read after it.
    applyCommunityEvent(
      queryClient,
      {
        case: "threadCountsChanged",
        value: create(community.ThreadCountsChangedSchema, { threadId: "t1", replyCount: 6 }),
      },
      noBoards,
    );
    expect(shown()).toEqual([1, 1]);
    answers[0]?.({ ...thread, replyCount: 2, replyCountApart: -3 });
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    expect(shown()).toEqual([2, 2]);
    answers[1]?.({ ...thread, replyCount: 3, replyCountApart: -3 });
    await vi.waitFor(() => expect(shown()).toEqual([3, 3]));
  });

  it("asked for twice in a row, ends at what the later read says", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(communityKeys.thread("t1"), thread);
    const answers: ((thread: community.Thread) => void)[] = [];
    const boards = () =>
      ({
        getThread: () =>
          new Promise((resolve) => answers.push((read) => resolve({ thread: read }))),
      }) as never;
    const value = create(community.ThreadCountsOutdatedSchema, {
      communityId: "c1",
      threadId: "t1",
    });
    applyCommunityEvent(queryClient, { case: "threadCountsOutdated", value }, boards);
    applyCommunityEvent(queryClient, { case: "threadCountsOutdated", value }, boards);
    answers[0]?.({ ...thread, replyCountApart: -1 });
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    answers[1]?.({ ...thread, replyCountApart: -2 });
    await vi.waitFor(() =>
      expect(
        queryClient.getQueryData<community.Thread>(communityKeys.thread("t1"))?.replyCountApart,
      ).toBe(-2),
    );
  });
});

describe("reads on their way", () => {
  /** A board server whose answers the test hands out. */
  function slowBoards() {
    const replies: ((items: community.Reply[]) => void)[] = [];
    const got: ((reply: community.Reply) => void)[] = [];
    const threads: ((thread: community.Thread) => void)[] = [];
    const signals: AbortSignal[] = [];
    const client = {
      listReplies: (_request: unknown, options: { signal: AbortSignal }) => {
        signals.push(options.signal);
        return new Promise((resolve) =>
          replies.push((items) => resolve({ replies: items, page: { nextCursor: "" } })),
        );
      },
      getThread: () => new Promise((resolve) => threads.push((thread) => resolve({ thread }))),
      getReply: () => new Promise((resolve) => got.push((reply) => resolve({ reply }))),
    };
    return { boards: () => client as never, replies, got, threads, signals };
  }
  const removed = (replyId: string) =>
    ({
      case: "replyRemoved",
      value: create(community.ReplyRemovedSchema, {
        communityId: "c1",
        threadId: "t1",
        replyId,
        replyCount: 1,
      }),
    }) as const;
  const ids = (queryClient: QueryClient) =>
    queryClient
      .getQueryData<Pages<community.Reply>>(communityKeys.replies("t1", false))
      ?.pages.flatMap((page) => page.items.map((each) => each.id));

  it("a reply removed while the replies are read stays removed", async () => {
    const { boards, replies } = slowBoards();
    const queryClient = new QueryClient();
    const reading = queryClient.fetchInfiniteQuery(communityQueries.replies(boards, "t1", false));
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    applyCommunityEvent(queryClient, removed("doomed"), boards);
    // That page was read before the reply was removed.
    replies[0]?.([reply("r1"), reply("doomed")]);
    await reading;
    expect(ids(queryClient)).toEqual(["r1"]);
  });

  it("a reply fetched after replyCreated does not come back when it was removed meanwhile", async () => {
    const { boards, got } = slowBoards();
    const queryClient = new QueryClient();
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [{ items: [reply("r1")], nextCursor: "" }],
      pageParams: [""],
    });
    applyCommunityEvent(
      queryClient,
      {
        case: "replyCreated",
        value: create(community.ReplyCreatedSchema, { threadId: "t1", replyId: "late" }),
      },
      boards,
    );
    await vi.waitFor(() => expect(got).toHaveLength(1));
    applyCommunityEvent(queryClient, removed("late"), boards);
    got[0]?.(reply("late"));
    await new Promise((resolve) => setTimeout(resolve));
    expect(ids(queryClient)).toEqual(["r1"]);
  });

  it("a thread's topic reads its replies again, replacing a read on its way", async () => {
    const { boards, replies, signals } = slowBoards();
    const queryClient = new QueryClient();
    queryClient.setQueryData(communityKeys.thread("t1-short"), thread);
    const reading = queryClient.fetchInfiniteQuery(communityQueries.replies(boards, "t1", false));
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    void rereadCommunity(queryClient, "c1");
    expect(signals[0]?.aborted).toBe(true);
    await vi.waitFor(() => expect(replies).toHaveLength(2));
    replies[1]?.([reply("r2")]);
    await reading;
    expect(ids(queryClient)).toEqual(["r2"]);
  });

  it("a plan open as its community closes to the reader is read again, one of another is not", async () => {
    const queryClient = new QueryClient();
    const plan = (id: string, communityId: string) =>
      create(plans.PlanSchema, { id, community: { id: communityId } });
    for (const each of [plan("p1", "c1"), plan("p2", "c2")])
      queryClient.setQueryData(planKeys.plan(each.id), each);
    communityLeft(queryClient, { id: "c1", handle: "neko" });
    const stale = (id: string) => queryClient.getQueryState(planKeys.plan(id))?.isInvalidated;
    await vi.waitFor(() => expect(stale("p1")).toBe(true));
    expect(stale("p2")).toBe(false);
  });

  it("a thread removed while its page and the board are read stays gone", async () => {
    const { boards, threads } = slowBoards();
    const lists: ((items: community.Thread[]) => void)[] = [];
    const client = {
      ...(boards() as object),
      listThreads: () =>
        new Promise((resolve) =>
          lists.push((items) => resolve({ pinned: [], threads: items, page: { nextCursor: "" } })),
        ),
    };
    const board = () => client as never;
    const queryClient = new QueryClient();
    const options = { channelId: "", sort: 0, window: 0, tag: "" };
    const page = queryClient.fetchQuery(communityQueries.thread(board, "t1-short"));
    const list = queryClient.fetchInfiniteQuery(communityQueries.threads(board, "c1", options));
    await vi.waitFor(() => expect(threads).toHaveLength(1));
    await vi.waitFor(() => expect(lists).toHaveLength(1));
    applyCommunityEvent(
      queryClient,
      {
        case: "threadRemoved",
        value: create(community.ThreadRemovedSchema, { communityId: "c1", threadId: "t1" }),
      },
      board,
    );
    // Both were answered before the removal; the reads that replace them, after.
    threads[0]?.(thread);
    lists[0]?.([thread]);
    await vi.waitFor(() => expect(threads).toHaveLength(2));
    await vi.waitFor(() => expect(lists).toHaveLength(2));
    threads[1]?.(undefined as never);
    lists[1]?.([]);
    expect(await page).toBeNull();
    expect((await list).pages[0]?.items).toEqual([]);
  });

  it("counts pushed while a thread is first read under its short ID are kept", async () => {
    const { boards, threads } = slowBoards();
    const queryClient = new QueryClient();
    const reading = queryClient.fetchQuery(communityQueries.thread(boards, "t1-short"));
    await vi.waitFor(() => expect(threads).toHaveLength(1));
    applyCommunityEvent(
      queryClient,
      {
        case: "threadCountsChanged",
        value: create(community.ThreadCountsChangedSchema, {
          threadId: "t1",
          replyCount: 5,
          likeCount: 9n,
        }),
      },
      boards,
    );
    threads[0]?.(thread);
    expect((await reading)?.replyCount).toBe(5);
    expect(
      queryClient.getQueryData<community.Thread>(communityKeys.thread("t1-short"))?.likeCount,
    ).toBe(9n);
  });
});

it("forgets what the staff read once the caller's own standing changed", () => {
  const queryClient = new QueryClient();
  const { invites, log, channels } = communityKeys;
  const all = community.ModerationAction.UNSPECIFIED;
  const members = communityKeys.members("c1", "", community.MemberRole.UNSPECIFIED);
  for (const key of [invites("c1"), log("c1", all), members, channels("c1"), invites("c2")])
    queryClient.setQueryData(key, ["read"]);
  applyCommunityEvent(
    queryClient,
    {
      case: "membershipChanged",
      value: create(community.MembershipChangedSchema, { communityId: "c1" }),
    },
    () => ({}) as never,
  );
  expect(queryClient.getQueryData(invites("c1"))).toBeUndefined();
  expect(queryClient.getQueryData(log("c1", all))).toBeUndefined();
  // Others' timeouts and their reasons are the staff's.
  expect(queryClient.getQueryData(members)).toBeUndefined();
  expect(queryClient.getQueryData(channels("c1"))).toEqual(["read"]);
  expect(queryClient.getQueryData(invites("c2"))).toEqual(["read"]);
});

it("takes a line that was dealt with out of its list before the list is read again", () => {
  const queryClient = new QueryClient();
  const key = communityKeys.requests("c1");
  dropFromList(queryClient, key, () => true);
  expect(queryClient.getQueryData(key)).toBeUndefined();
  queryClient.setQueryData(key, {
    pages: [{ items: [{ id: "a" }, { id: "b" }], nextCursor: "" }],
    pageParams: [""],
  });
  dropFromList<{ id: string }>(queryClient, key, (each) => each.id === "a");
  expect(queryClient.getQueryData(key)).toMatchObject({ pages: [{ items: [{ id: "b" }] }] });
  expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
});

describe("closing a community", () => {
  it("leaves my list before the list is read again", () => {
    const queryClient = new QueryClient();
    const page = (...ids: string[]) => ({
      communities: ids.map((id) => create(community.CommunitySchema, { id })),
      requested: [],
    });
    queryClient.setQueryData(communityKeys.my, {
      pages: [page("a", "b"), page("c")],
      pageParams: ["", "next"],
    });
    dropClosedCommunity(queryClient, "b");
    const loaded = queryClient.getQueryData<{ pages: ReturnType<typeof page>[] }>(communityKeys.my);
    expect(loaded?.pages.map((p) => p.communities.map((c) => c.id))).toEqual([["a"], ["c"]]);
    expect(queryClient.getQueryState(communityKeys.my)?.isInvalidated).toBe(true);
  });
});

describe("what the staff did", () => {
  it("counts a deleted reply once, whether the push or the answer comes first", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(communityKeys.thread("t1"), { ...thread, replyCount: 2 });
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [{ items: [reply("r1"), reply("r2")], nextCursor: "" }],
      pageParams: [""],
    });
    const count = () =>
      queryClient.getQueryData<community.Thread>(communityKeys.thread("t1"))?.replyCount;
    applyCommunityEvent(
      queryClient,
      {
        case: "replyRemoved",
        value: create(community.ReplyRemovedSchema, {
          threadId: "t1",
          replyId: "r1",
          replyCount: 1,
        }),
      },
      noBoards,
    );
    dropReply(queryClient, reply("r1"));
    expect(count()).toBe(1);
    dropReply(queryClient, reply("r2"));
    expect(count()).toBe(0);
  });

  it("counts away a deleted reply that waited for review: its author's number had it", () => {
    const queryClient = new QueryClient();
    const held = { ...reply("r1"), state: community.PostState.HIDDEN };
    queryClient.setQueryData(communityKeys.thread("t1"), { ...thread, replyCount: 2 });
    queryClient.setQueryData(communityKeys.replies("t1", false), {
      pages: [{ items: [held], nextCursor: "" }],
      pageParams: [""],
    });
    dropReply(queryClient, held);
    expect(queryClient.getQueryData<community.Thread>(communityKeys.thread("t1"))?.replyCount).toBe(
      1,
    );
  });

  it("takes a deleted thread out of the board, its pins and the followed ones", () => {
    const queryClient = new QueryClient();
    const options = { channelId: "", sort: 0, window: 0, tag: "" };
    const board = communityKeys.threads("c1", options);
    const other = create(community.ThreadSchema, { id: "t2", communityId: "c1" });
    queryClient.setQueryData(board, {
      pages: [{ pinned: [thread], items: [thread, other], nextCursor: "" }],
      pageParams: [""],
    });
    queryClient.setQueryData(communityKeys.followed, {
      pages: [{ items: [thread], nextCursor: "" }],
      pageParams: [""],
    });
    queryClient.setQueryData(communityKeys.thread("t1"), thread);
    dropThread(queryClient, thread);
    expect(queryClient.getQueryData(board)).toMatchObject({
      pages: [{ pinned: [], items: [other] }],
    });
    expect(queryClient.getQueryData(communityKeys.followed)).toMatchObject({
      pages: [{ items: [] }],
    });
    expect(queryClient.getQueryData(communityKeys.thread("t1"))).toBeUndefined();
  });

  it("shows a member's new role, and drops one who is out, in every list", () => {
    const queryClient = new QueryClient();
    const R = community.MemberRole;
    const person = (id: string, role = R.MEMBER) =>
      create(community.MemberSchema, { user: { id }, role });
    const lists = [
      communityKeys.members("c1", "", R.UNSPECIFIED),
      communityKeys.members("c1", "a", R.UNSPECIFIED),
    ];
    for (const key of lists)
      queryClient.setQueryData(key, {
        pages: [{ items: [person("a"), person("b")], nextCursor: "" }],
        pageParams: [""],
      });
    const shown = (key: readonly unknown[]) =>
      queryClient
        .getQueryData<Pages<community.Member>>(key)
        ?.pages[0]?.items.map((each) => [each.user?.id, each.role]);
    storeMember(queryClient, "c1", person("a", R.MODERATOR));
    dropMember(queryClient, "c1", "b");
    for (const key of lists) expect(shown(key)).toEqual([["a", R.MODERATOR]]);
  });
});
