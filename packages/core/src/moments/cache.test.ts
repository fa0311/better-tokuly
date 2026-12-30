import type { Client } from "@connectrpc/connect";
import { InfiniteQueryObserver, QueryClient } from "@tanstack/query-core";
import { common, create, type MessageInitShape, moments } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { mapKeys } from "../map/keys";
import { make } from "../testing/make";
import {
  applyMomentsEvent,
  forgetUserMoments,
  reactToMoment,
  rememberPostedMoment,
  removeMoment,
  setMyReaction,
} from "./cache";
import { momentKeys } from "./keys";
import { momentQueries } from "./queries";

const user = (id: string) => ({ id, handle: id, displayName: id });
const moment = (
  id: string,
  author: string,
  extra: MessageInitShape<typeof moments.MomentSchema> = {},
) => make(moments.MomentSchema, { id, author: user(author) }, extra);
const reaction = (id: string, by: string) =>
  create(moments.MomentReactionSchema, { id, user: user(by) });

/** A part of what the map lists, moments among it. */
const onMap = mapKeys.happeningsIn("anywhere");
const mapIsStale = (queryClient: QueryClient) => queryClient.getQueryState(onMap)?.isInvalidated;

function withCache(
  friends: moments.Moment[],
  today: MessageInitShape<typeof moments.GetTodayResponseSchema> = {},
) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(momentKeys.friends, {
    pages: [create(moments.ListFriendMomentsResponseSchema, { moments: friends })],
    pageParams: [""],
  });
  queryClient.setQueryData(onMap, []);
  queryClient.setQueryData(momentKeys.today, create(moments.GetTodayResponseSchema, today));
  return queryClient;
}

const friendIds = (queryClient: QueryClient) =>
  queryClient
    .getQueryData<{ pages: moments.ListFriendMomentsResponse[] }>(momentKeys.friends)
    ?.pages.flatMap((page) => page.moments.map((entry) => entry.id));
const today = (queryClient: QueryClient) =>
  queryClient.getQueryData<moments.GetTodayResponse>(momentKeys.today);

describe("moment cache", () => {
  it("unlocks the day, also on the map, once the caller posted", () => {
    const queryClient = withCache([moment("a1", "aoi", { locked: true })]);
    rememberPostedMoment(queryClient, moment("m1", "me", { mine: true }));
    expect(today(queryClient)).toMatchObject({ posted: true, unlocked: true, mine: { id: "m1" } });
    expect(queryClient.getQueryState(momentKeys.friends)?.isInvalidated).toBe(true);
    expect(mapIsStale(queryClient)).toBe(true);
  });

  it("locks again when the caller's own moment of the day goes, and keeps the day used", () => {
    const mine = moment("m1", "me", { mine: true });
    const queryClient = withCache([moment("a1", "aoi")], { mine, posted: true, unlocked: true });
    removeMoment(queryClient, "m1");
    expect(today(queryClient)).toMatchObject({ posted: true, unlocked: false, mine: undefined });
    expect(friendIds(queryClient)).toEqual(["a1"]);
    expect(mapIsStale(queryClient)).toBe(true);
  });

  it("takes a deleted friend's moment off the list", () => {
    const queryClient = withCache([moment("a1", "aoi"), moment("r1", "ren")]);
    applyMomentsEvent(queryClient, {
      case: "deleted",
      value: create(moments.MomentRefSchema, { momentId: "a1", authorId: "aoi" }),
    });
    expect(friendIds(queryClient)).toEqual(["r1"]);
  });

  it("replaces the caller's reaction and keeps the count", () => {
    const before = reaction("x1", "me");
    const queryClient = withCache([
      moment("a1", "aoi", {
        myReaction: before,
        reactions: [before, reaction("y1", "ren")],
        reactionCount: 2,
      }),
    ]);
    setMyReaction(queryClient, "a1", reaction("x2", "me"));
    const held = () =>
      queryClient.getQueryData<{ pages: moments.ListFriendMomentsResponse[] }>(momentKeys.friends)
        ?.pages[0]?.moments[0];
    const entry = held();
    expect(entry?.reactions.map((item) => item.id)).toEqual(["x2", "y1"]);
    expect(entry?.reactionCount).toBe(2);
    setMyReaction(queryClient, "a1", undefined);
    expect(friendIds(queryClient)).toEqual(["a1"]);
    expect(held()).toMatchObject({ reactionCount: 1, myReaction: undefined });
  });

  it("shows one's reaction at the tap with its picture, and takes a refused one back", async () => {
    const friends = moment("a1", "aoi", { reactions: [reaction("y1", "ren")], reactionCount: 1 });
    const queryClient = withCache([friends]);
    const now = () =>
      queryClient.getQueryData<{ pages: moments.ListFriendMomentsResponse[] }>(momentKeys.friends)
        ?.pages[0]?.moments[0];
    const refused = new Error("no");
    const client = (() => ({
      react: async () => ({ reaction: reaction("x1", "me") }),
      removeReaction: async () => Promise.reject(refused),
    })) as unknown as () => Client<typeof moments.MomentReactionService>;
    const me = reaction("", "me").user;
    const image = create(common.ImageSchema, { url: "/smile.jpg" });
    const smile = moments.RealmojiEmoji.SMILE;
    const given = reactToMoment(
      queryClient,
      client,
      friends,
      { case: "realmoji", value: smile, image },
      me,
    );
    expect(now()).toMatchObject({
      reactionCount: 2,
      myReaction: { reaction: { case: "realmoji", value: { emoji: smile, image } } },
    });
    expect(now()?.reactions.map(({ user }) => user?.id)).toEqual(["me", "ren"]);
    await given;
    expect(now()?.reactions.map(({ id }) => id)).toEqual(["x1", "y1"]);
    const held = now();
    if (!held) throw new Error("the moment is gone");
    const taken = reactToMoment(queryClient, client, held, undefined, me);
    expect(now()).toMatchObject({ reactionCount: 1, myReaction: undefined });
    await expect(taken).rejects.toBe(refused);
    expect(now()).toEqual(held);
  });

  it("counts reactions the owner was told about on their own moment", () => {
    const mine = moment("m1", "me", { mine: true, reactionCount: 1 });
    const queryClient = withCache([], { mine, posted: true });
    applyMomentsEvent(queryClient, {
      case: "reactionsChanged",
      value: create(moments.ReactionsChangedSchema, { momentId: "m1", reactionCount: 3 }),
    });
    expect(today(queryClient)?.mine?.reactionCount).toBe(3);
  });

  it("starts a new day locked when the prompt arrives", () => {
    const queryClient = withCache([], { posted: true, unlocked: true, mine: moment("m0", "me") });
    const day = create(moments.MomentDaySchema, { date: "2026-11-29" });
    applyMomentsEvent(queryClient, { case: "prompt", value: day });
    expect(today(queryClient)).toMatchObject({
      day: { date: "2026-11-29" },
      posted: false,
      unlocked: false,
      mine: undefined,
    });
    expect(mapIsStale(queryClient)).toBe(true);
  });

  it("forgets a person's moments after an unfriend or a block", () => {
    const queryClient = withCache([moment("a1", "aoi"), moment("r1", "ren")]);
    queryClient.setQueryData(momentKeys.moment("a1"), moment("a1", "aoi"));
    queryClient.setQueryData(momentKeys.moment("a2"), moment("a2", "aoi"));
    queryClient.setQueryData(momentKeys.reactions("a1"), { reactions: [reaction("x1", "ren")] });
    queryClient.setQueryData(momentKeys.reactions("a2"), { reactions: [reaction("x2", "ren")] });
    queryClient.setQueryData(momentKeys.reactions("r1"), { reactions: [reaction("x3", "aoi")] });
    forgetUserMoments(queryClient, "aoi");
    expect(friendIds(queryClient)).toEqual(["r1"]);
    expect(queryClient.getQueryData(momentKeys.moment("a1"))).toBeUndefined();
    expect(queryClient.getQueryData(momentKeys.moment("a2"))).toBeUndefined();
    expect(queryClient.getQueryData(momentKeys.reactions("a1"))).toBeUndefined();
    expect(queryClient.getQueryData(momentKeys.reactions("a2"))).toBeUndefined();
    expect(queryClient.getQueryData(momentKeys.reactions("r1"))).toBeDefined();
  });
});

/** A server whose friends' list the test hands out, one answer per read. */
function server() {
  const lists: ((list: moments.Moment[], nextCursor?: string) => void)[] = [];
  const client = () =>
    ({
      listFriendMoments: () =>
        new Promise((resolve) =>
          lists.push((list, nextCursor = "") =>
            resolve(
              create(moments.ListFriendMomentsResponseSchema, {
                moments: list,
                page: { nextCursor },
              }),
            ),
          ),
        ),
    }) as unknown as Client<typeof moments.MomentService>;
  return {
    client,
    list: (read: number, list: moments.Moment[], nextCursor?: string) =>
      lists[read]?.(list, nextCursor),
  };
}

describe("a read in flight when a moment or a person goes", () => {
  it("does not bring a deleted moment back to the friends' list", async () => {
    const queryClient = new QueryClient();
    const api = server();
    const list = queryClient.fetchInfiniteQuery(momentQueries.friends(api.client));
    applyMomentsEvent(queryClient, {
      case: "deleted",
      value: create(moments.MomentRefSchema, { momentId: "a1", authorId: "aoi" }),
    });
    // It was answered before the deletion.
    api.list(0, [moment("a1", "aoi"), moment("r1", "ren")]);
    await list;
    expect(friendIds(queryClient)).toEqual(["r1"]);
  });

  it("keeps a forgotten person out of the next page, even moments that were not cached yet", async () => {
    const queryClient = new QueryClient();
    const api = server();
    const observer = new InfiniteQueryObserver(queryClient, momentQueries.friends(api.client));
    const unsubscribe = observer.subscribe(() => {});
    api.list(0, [moment("r1", "ren")], "next");
    await observer.refetch();
    const next = observer.fetchNextPage();
    forgetUserMoments(queryClient, "aoi");
    api.list(1, [moment("a1", "aoi"), moment("r0", "ren")]);
    await next;
    expect(friendIds(queryClient)).toEqual(["r1", "r0"]);
    unsubscribe();
  });
});
