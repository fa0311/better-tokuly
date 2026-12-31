import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/query-core";
import type { community } from "@tokuly/api";
import { arrivals } from "../arrivals";
import { applyCommunityPlanChanged, plansOfCommunity } from "../plans/cache";
import { planKeys } from "../plans/keys";
import {
  type ClientSource,
  pushAfter,
  pushAnswer,
  pushInTurn,
  pushTo,
  pushToAll,
  readInTurn,
  reread,
} from "../query";
import { communityKeys as keys } from "./keys";
import { isMember } from "./model";
import type { MyCommunitiesPage, Paged, ThreadPage } from "./queries";

/**
 * Communities, threads and replies in the query cache: what the caller does
 * and what a pushed `CommunityEvent` changes in them. Threads, their lists
 * and replies are read through the journal and changed through `pushTo`,
 * so a read on its way cannot bring back a removed reply or an older count
 * (`docs/domains/realtime.md#client-contract`).
 */

type Boards = ClientSource<typeof community.CommunityBoardService>;
type ReplyPages = InfiniteData<Paged<community.Reply>>;

/** The loaded reply lists of a thread, one per order (`newestFirst` is in the key). */
function replyLists(queryClient: QueryClient, threadUuid: string) {
  return queryClient
    .getQueryCache()
    .findAll({ queryKey: keys.repliesOf(threadUuid) })
    .map((query) => ({ key: query.queryKey, newestFirst: query.queryKey[3] === true }));
}

/** Changes the loaded replies of a thread, in whichever order they are shown, and every read of them in flight. */
export function patchReplies(
  queryClient: QueryClient,
  threadUuid: string,
  patch: (replies: community.Reply[], last: boolean, newestFirst: boolean) => community.Reply[],
): void {
  for (const { key, newestFirst } of replyLists(queryClient, threadUuid))
    pushTo<ReplyPages>(queryClient, key, (data) => ({
      ...data,
      pages: data.pages.map((page, index) => ({
        ...page,
        items: patch(page.items, index === data.pages.length - 1, newestFirst),
      })),
    }));
}

/**
 * A reply put into a loaded list: replaced where it is already shown,
 * otherwise added where new replies appear (the top of a newest-first list;
 * the end of an oldest-first one once it is fully loaded).
 */
function withReply(data: ReplyPages, reply: community.Reply, newestFirst: boolean): ReplyPages {
  const known = data.pages.some((page) => page.items.some((each) => each.id === reply.id));
  const lastIndex = data.pages.length - 1;
  const complete = !data.pages[lastIndex]?.nextCursor;
  return {
    ...data,
    pages: data.pages.map((page, index) => {
      if (known)
        return { ...page, items: page.items.map((each) => (each.id === reply.id ? reply : each)) };
      if (newestFirst && index === 0) return { ...page, items: [reply, ...page.items] };
      if (!newestFirst && index === lastIndex && complete)
        return { ...page, items: [...page.items, reply] };
      return page;
    }),
  };
}

/** Puts a reply the caller may read into the loaded lists (see `withReply`). */
export function upsertReply(queryClient: QueryClient, reply: community.Reply): void {
  for (const { key, newestFirst } of replyLists(queryClient, reply.threadId))
    pushTo<ReplyPages>(queryClient, key, (data) => withReply(data, reply, newestFirst));
}

/** The caller's own reply is posted: it is in the loaded lists, and its thread is read again. */
export function storeReplied(
  queryClient: QueryClient,
  thread: Pick<community.Thread, "id" | "shortId">,
  reply: community.Reply,
): void {
  upsertReply(queryClient, reply);
  for (const queryKey of [keys.thread(thread.shortId), keys.thread(thread.id), keys.followed])
    void queryClient.invalidateQueries({ queryKey });
}

/** Somebody's new reply is about to be put into the loaded lists: a screen that lists it hears of it before. */
export const replyArrivals = arrivals<community.Reply>();

const holdsReply = (queryClient: QueryClient, { id, threadId }: community.Reply): boolean =>
  replyLists(queryClient, threadId).some(({ key }) =>
    queryClient
      .getQueryData<ReplyPages>(key)
      ?.pages.some((page) => page.items.some((reply) => reply.id === id)),
  );

/**
 * `upsertReply` for a reply `read` fetches: it lands after what was pushed
 * while it was fetched, so a removal that followed stays (`pushAfter`).
 */
async function upsertFetchedReply(
  queryClient: QueryClient,
  threadUuid: string,
  read: () => Promise<community.Reply | undefined>,
): Promise<community.Reply | undefined> {
  const answer = read();
  await Promise.all([
    answer,
    ...replyLists(queryClient, threadUuid).map(({ key, newestFirst }) =>
      pushAfter<ReplyPages>(queryClient, key, async () => {
        const reply = await answer;
        return reply && ((data) => withReply(data, reply, newestFirst));
      }),
    ),
  ]);
  return answer;
}

/** Applies a change to a thread wherever it is loaded (its page and every list), and to their reads in flight. */
export function patchThread(
  queryClient: QueryClient,
  threadUuid: string,
  patch: ThreadPatch,
): void {
  // A page still on its way under a short ID is only known to be this thread once it answers.
  pushToAll<community.Thread | null>(queryClient, keys.threadsById, inPage(threadUuid, patch));
  for (const key of threadLists(queryClient))
    pushTo<InfiniteData<ThreadPage>>(queryClient, key, inList(threadUuid, patch));
}

type ThreadPatch = (thread: community.Thread) => community.Thread;

/** `patch` for the page of one thread. */
const inPage = (threadUuid: string, patch: ThreadPatch) => (thread: community.Thread) =>
  thread.id === threadUuid ? patch(thread) : thread;

/** `patch` for a loaded list of threads. */
const inList =
  (threadUuid: string, patch: ThreadPatch) =>
  <T extends { items: community.Thread[]; pinned?: community.Thread[] }>(
    data: InfiniteData<T>,
  ) => ({
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.map(inPage(threadUuid, patch)),
      ...(page.pinned ? { pinned: page.pinned.map(inPage(threadUuid, patch)) } : {}),
    })),
  });

/**
 * A member has read what they see of a thread: said to the server, then wherever the thread is shown. A
 * reply that came meanwhile stays unread, for the next call.
 */
export async function readThread(
  queryClient: QueryClient,
  boards: Boards,
  { id, communityId, viewer }: community.Thread,
): Promise<void> {
  await boards().markRead({ target: { case: "threadId", value: id } });
  patchThread(queryClient, id, (thread) =>
    thread.viewer && thread.viewer.unreadReplyCount === viewer?.unreadReplyCount
      ? { ...thread, viewer: { ...thread.viewer, unread: false, unreadReplyCount: 0 } }
      : thread,
  );
  for (const queryKey of [keys.channels(communityId), keys.communities, keys.my])
    void queryClient.invalidateQueries({ queryKey });
}

/** A thread somebody else replied to, as the server tells its members: unread until `readThread`. */
const withUnreadReply: ThreadPatch = (thread) =>
  thread.viewer
    ? {
        ...thread,
        viewer: {
          ...thread.viewer,
          unread: true,
          unreadReplyCount: thread.viewer.unreadReplyCount + 1,
        },
      }
    : thread;

/**
 * A thread as unread as `read` says by its new replies. That something else happened in it (a reply the
 * caller is not to hear of moves it too) marks nothing that was not marked.
 */
const withUnreadOf = (
  thread: community.Thread,
  { viewer: read }: community.Thread,
): community.Thread =>
  thread.viewer && read
    ? {
        ...thread,
        viewer: {
          ...thread.viewer,
          unread: read.unread && (thread.viewer.unread || read.unreadReplyCount > 0),
          unreadReplyCount: read.unreadReplyCount,
        },
      }
    : thread;

/** Whether the caller is a member of a community, as far as what is loaded says: nothing is unread to a visitor. */
const belongsTo = (queryClient: QueryClient, communityId: string): boolean =>
  queryClient
    .getQueriesData<community.Community | null>({ queryKey: keys.communities })
    .some(([, c]) => c?.id === communityId && isMember(c));

/** The read of a thread's numbers when they are out of date (`readInTurn`): no push of them is applied meanwhile. */
const numbersOf = (threadUuid: string) => `thread-counts:${threadUuid}`;

/** A thread with the number of replies everybody has: the caller's is as far from it as the last read said. */
const withRepliesOfAll = (thread: community.Thread, replyCount: number): community.Thread => ({
  ...thread,
  replyCount: Math.max(0, replyCount + thread.replyCountApart),
});

/** The keys of every loaded list of threads: a channel's, the announcements, the followed threads. */
export function threadLists(queryClient: QueryClient): QueryKey[] {
  return queryClient
    .getQueryCache()
    .findAll({
      queryKey: keys.all,
      predicate: (query) =>
        query.queryKey[3] === "threads" ||
        query.queryKey[3] === "announcements" ||
        query.queryKey[1] === "followed",
    })
    .map((query) => query.queryKey);
}

/** After the caller's own standing somewhere changed: everything that shows it. */
export function refreshMembership(queryClient: QueryClient, communityId?: string): void {
  void queryClient.invalidateQueries({ queryKey: keys.communities });
  void queryClient.invalidateQueries({ queryKey: keys.my });
  void queryClient.invalidateQueries({ queryKey: keys.followed });
  void queryClient.invalidateQueries({ queryKey: planKeys.planLists });
  if (!communityId) return;
  // What the caller may do with its plans goes by their standing too.
  for (const queryKey of [keys.of(communityId), ...plansOfCommunity(queryClient, communityId)])
    void queryClient.invalidateQueries({ queryKey });
}

/**
 * Takes a community that was just closed out of my list at once: read again
 * only, it stands there as if it still existed until the answer is in.
 */
export function dropClosedCommunity(queryClient: QueryClient, communityId: string): void {
  queryClient.setQueryData<InfiniteData<MyCommunitiesPage>>(
    keys.my,
    (loaded) =>
      loaded && {
        ...loaded,
        pages: loaded.pages.map((page) => ({
          ...page,
          communities: page.communities.filter((c) => c.id !== communityId),
        })),
      },
  );
  refreshMembership(queryClient, communityId);
}

/**
 * Takes a line that was just dealt with (a request answered, a ban lifted) out of its list and
 * reads the list again: until that answer is in it would stand there to be dealt with twice.
 */
export function dropFromList<T>(
  queryClient: QueryClient,
  key: QueryKey,
  gone: (item: T) => boolean,
): void {
  queryClient.setQueryData<InfiniteData<Paged<T>>>(
    key,
    (loaded) =>
      loaded && {
        ...loaded,
        pages: loaded.pages.map((page) => ({
          ...page,
          items: page.items.filter((item) => !gone(item)),
        })),
      },
  );
  void queryClient.invalidateQueries({ queryKey: key });
}

/** Changes the loaded member lists of a community (each search and role has its own). */
function patchMembers(
  queryClient: QueryClient,
  communityId: string,
  patch: (members: community.Member[]) => community.Member[],
): void {
  queryClient.setQueriesData<InfiniteData<Paged<community.Member>>>(
    { queryKey: keys.memberLists(communityId) },
    (loaded) =>
      loaded && {
        ...loaded,
        pages: loaded.pages.map((page) => ({ ...page, items: patch(page.items) })),
      },
  );
  void queryClient.invalidateQueries({ queryKey: keys.memberLists(communityId) });
}

/** Shows a member as the server just returned them (another role, a timeout), in every list. */
export function storeMember(
  queryClient: QueryClient,
  communityId: string,
  member: community.Member,
): void {
  patchMembers(queryClient, communityId, (members) =>
    members.map((each) => (each.user?.id === member.user?.id ? member : each)),
  );
}

/** Takes someone who was removed or banned out of the member lists at once; the counts are read again. */
export function dropMember(queryClient: QueryClient, communityId: string, userId: string): void {
  patchMembers(queryClient, communityId, (members) =>
    members.filter((each) => each.user?.id !== userId),
  );
  void queryClient.invalidateQueries({ queryKey: keys.communities });
}

/** Shows a thread as the server just returned it, and reads again the lists it may have moved in. */
export function storeThread(queryClient: QueryClient, thread: community.Thread): void {
  patchThread(queryClient, thread.id, () => thread);
  void reread(queryClient, [
    keys.threadLists(thread.communityId),
    keys.announcements(thread.communityId),
  ]);
}

/** Takes a thread the caller deleted out of every list at once, and forgets its page. */
export function dropThread(queryClient: QueryClient, thread: community.Thread): void {
  const others = (threads: community.Thread[]) => threads.filter((each) => each.id !== thread.id);
  for (const key of threadLists(queryClient))
    pushTo<InfiniteData<ThreadPage>>(queryClient, key, (data) => ({
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        items: others(page.items),
        ...(page.pinned ? { pinned: others(page.pinned) } : {}),
      })),
    }));
  void reread(queryClient, [
    keys.threadLists(thread.communityId),
    keys.announcements(thread.communityId),
  ]);
  queryClient.removeQueries({ queryKey: keys.thread(thread.shortId) });
  queryClient.removeQueries({ queryKey: keys.thread(thread.id) });
}

/**
 * Takes a reply the caller deleted out of its thread. The push that says the same may have come
 * first, with the count as it is now: then nothing is left to take away.
 */
export function dropReply(queryClient: QueryClient, reply: community.Reply): void {
  const shown = replyLists(queryClient, reply.threadId)
    .flatMap(({ key }) => queryClient.getQueryData<ReplyPages>(key)?.pages ?? [])
    .flatMap((page) => page.items)
    .find((each) => each.id === reply.id);
  if (!shown) return;
  patchReplies(queryClient, reply.threadId, (replies) =>
    replies.filter((each) => each.id !== reply.id),
  );
  patchThread(queryClient, reply.threadId, (thread) => ({
    ...thread,
    replyCount: Math.max(0, thread.replyCount - 1),
  }));
}

/** Writes a community the server just returned over every copy loaded under an address. */
export function storeCommunity(queryClient: QueryClient, next: community.Community): void {
  for (const [key, data] of queryClient.getQueriesData<community.Community | null>({
    queryKey: keys.communities,
  })) {
    if (data?.id === next.id) queryClient.setQueryData(key, next);
  }
  queryClient.setQueryData(keys.community(next.handle), next);
}

/**
 * Applies a pushed `CommunityEvent` to what is loaded.
 *
 * A push only ever says *that* something changed. Whatever it carries
 * besides IDs and counters (everybody's) is ignored: threads, replies and plans are read
 * again through their RPCs (`boards` for a reply someone is looking at),
 * which apply the caller's permissions and blocks (the topic is checked
 * once, when it is followed, and carries no viewer state).
 */
export function applyCommunityEvent(
  queryClient: QueryClient,
  event: community.CommunityEvent["event"],
  boards: Boards,
): void {
  switch (event.case) {
    case "threadCreated":
    case "threadRemoved": {
      const { communityId, threadId } = event.value;
      const removed = event.case === "threadRemoved";
      // Replacing a read on its way: one answered before a removal would bring the thread back.
      void reread(queryClient, [
        keys.threadLists(communityId),
        keys.announcements(communityId),
        keys.channels(communityId),
        ...(removed ? [keys.followed] : []),
      ]);
      if (removed) refreshThread(queryClient, threadId);
      break;
    }
    case "threadUpdated": {
      const { communityId, threadId } = event.value;
      refreshThread(queryClient, threadId);
      void reread(queryClient, [keys.threadLists(communityId), keys.announcements(communityId)]);
      break;
    }
    case "replyCreated":
    case "replyUpdated": {
      const { threadId, replyId } = event.value;
      if (event.case === "replyCreated") {
        const { communityId, replyCount, unread } = event.value;
        pushInTurn(queryClient, numbersOf(threadId), () =>
          patchThread(queryClient, threadId, (thread) => withRepliesOfAll(thread, replyCount)),
        );
        if (unread && belongsTo(queryClient, communityId))
          patchThread(queryClient, threadId, withUnreadReply);
      }
      // Only someone looking at the thread needs the reply itself.
      if (replyLists(queryClient, threadId).length === 0) break;
      upsertFetchedReply(queryClient, threadId, async () => {
        const { reply } = await boards().getReply({ replyId });
        if (event.case === "replyCreated" && reply && !holdsReply(queryClient, reply))
          replyArrivals.tell(reply);
        return reply;
      })
        // Not the caller's to read (a block, a lost membership): nothing to show.
        .catch(() => {});
      break;
    }
    case "replyRemoved": {
      const { threadId, replyId, replyCount } = event.value;
      pushInTurn(queryClient, numbersOf(threadId), () =>
        patchThread(queryClient, threadId, (thread) => withRepliesOfAll(thread, replyCount)),
      );
      patchReplies(queryClient, threadId, (replies) =>
        replies.filter((reply) => reply.id !== replyId),
      );
      break;
    }
    case "threadCountsChanged": {
      const { threadId, replyCount, likeCount } = event.value;
      pushInTurn(queryClient, numbersOf(threadId), () =>
        patchThread(queryClient, threadId, (thread) => ({
          ...withRepliesOfAll(thread, replyCount),
          likeCount,
        })),
      );
      break;
    }
    case "threadCountsOutdated": {
      const { threadId } = event.value;
      readInTurn(queryClient, numbersOf(threadId), () =>
        rereadThreadCounts(queryClient, threadId, boards),
      ).catch(() => {});
      break;
    }
    case "channelsChanged":
      void queryClient.invalidateQueries({ queryKey: keys.channels(event.value.communityId) });
      break;
    case "communityPlanChanged":
      applyCommunityPlanChanged(queryClient, event.value);
      break;
    case "communityChanged":
      void queryClient.invalidateQueries({ queryKey: keys.communities });
      if (event.value.deleted) void queryClient.invalidateQueries({ queryKey: keys.my });
      break;
    case "membershipChanged": {
      const { communityId } = event.value;
      // What the staff read goes at once: under another role it may not be the caller's any more
      // (a member who may invite sees only their own invites, and nobody else's timeout or its
      // reason, under the same key).
      for (const key of [
        keys.invites(communityId),
        keys.requests(communityId),
        keys.bans(communityId),
        keys.safety(communityId),
        keys.queue(communityId),
        keys.logs(communityId),
        keys.memberLists(communityId),
      ])
        void queryClient.resetQueries({ queryKey: key });
      refreshMembership(queryClient, communityId);
      break;
    }
    case "staffQueueChanged": {
      const { communityId } = event.value;
      void queryClient.invalidateQueries({ queryKey: keys.communities });
      void queryClient.invalidateQueries({ queryKey: keys.my });
      void queryClient.invalidateQueries({ queryKey: keys.requests(communityId) });
      void queryClient.invalidateQueries({ queryKey: keys.queue(communityId) });
      break;
    }
    case "authorRevealed":
      // Names who looked, never the author: the log shows it.
      void queryClient.invalidateQueries({
        queryKey: keys.logs(event.value.communityId),
      });
      break;
    default:
      break;
  }
}

/**
 * Reads everything loaded about a community again, once its topic is in
 * effect (first, or again after a gap), and a read in flight does not count
 * (rule 1): its lists, and the threads, replies and plans opened by their
 * own address, which are not keyed by the community. A thread or plan page
 * still on its first read is read again too: it may be this community's.
 */
export function rereadCommunity(queryClient: QueryClient, communityId: string): Promise<void> {
  const cache = queryClient.getQueryCache();
  const opened = (prefix: QueryKey, more: (id: string) => QueryKey) =>
    cache.findAll({ queryKey: prefix }).flatMap((query) => {
      const data = query.state.data as { id: string; communityId: string } | null | undefined;
      if (data === undefined) return [query.queryKey];
      return data?.communityId === communityId ? [query.queryKey, more(data.id)] : [];
    });
  return reread(queryClient, [
    keys.of(communityId),
    ...opened(keys.threadsById, keys.repliesOf),
    ...plansOfCommunity(queryClient, communityId),
  ]);
}

/**
 * The caller may not follow a community any more: removed, banned, or it was closed. It is read
 * again, which shows its front door (or "not found"), and so is a plan of it that is open.
 */
export function communityLeft(
  queryClient: QueryClient,
  { id, handle }: Pick<community.Community, "id" | "handle">,
): void {
  void queryClient.invalidateQueries({ queryKey: keys.community(handle) });
  void reread(queryClient, plansOfCommunity(queryClient, id));
}

/**
 * Reads a thread again wherever it is open under an address (UUID or short
 * ID), replacing a read on its way. A page still on its first read may be
 * this thread under its short ID: it is read again too.
 */
function refreshThread(queryClient: QueryClient, threadUuid: string): void {
  const pages = queryClient
    .getQueryCache()
    .findAll({ queryKey: keys.threadsById })
    .filter((query) => {
      const data = query.state.data as community.Thread | null | undefined;
      return data === undefined || data?.id === threadUuid || query.queryKey[2] === threadUuid;
    })
    .map((query) => query.queryKey);
  void reread(queryClient, pages);
}

/**
 * Everybody's number of replies of a thread moved by one the caller's did not, or the other way
 * round. Only the numbers are read, that of the new replies too, for wherever the thread is shown: nothing on
 * screen moves.
 */
async function rereadThreadCounts(
  queryClient: QueryClient,
  threadUuid: string,
  boards: Boards,
): Promise<void> {
  const pages = queryClient.getQueryCache().findAll({ queryKey: keys.threadsById });
  const lists = threadLists(queryClient);
  const isList = new Set<QueryKey>(lists);
  await pushAnswer(
    queryClient,
    [...pages.map((query) => query.queryKey), ...lists],
    boards().getThread({ threadId: threadUuid }),
    ({ thread: read }, key) => {
      if (!read) return undefined;
      const { replyCount, replyCountApart, commentCount, likeCount } = read;
      const patch: ThreadPatch = (thread) => ({
        ...withUnreadOf(thread, read),
        replyCount,
        replyCountApart,
        commentCount,
        likeCount,
      });
      return isList.has(key) ? inList(threadUuid, patch) : inPage(threadUuid, patch);
    },
  );
}
