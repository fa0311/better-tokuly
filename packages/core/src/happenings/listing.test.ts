import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { common, create, engagement, feed, geo, moments } from "@tokuly/api";
import { afterEach, describe, expect, it, vi } from "vitest";
import { engagementKeys } from "../engagement/keys";
import { type Engagement, toEngagement } from "../engagement/model";
import { mapKeys } from "../map/keys";
import { momentKeys } from "../moments/keys";
import { happenedQuery } from "./here";
import {
  applyFeedEvent,
  areaOf,
  drop,
  dropHappening,
  dropHappeningsOf,
  dropPerson,
  dropSubject,
  happeningQueries,
  type Listing,
  pinnedReader,
  takeOffMap,
  withHappened,
} from "./listing";
import { reelAt, reelQuery } from "./reel";

const entry = (id: string, userId = "aoi") => ({
  id: `entry-${id}`,
  actor: { id: userId },
  subject: { id: `subject-${id}` },
  where: { id, point: { lat: 1, lng: 2 } },
});
const happening = (id: string, userId?: string, along: ReturnType<typeof entry>[] = []) =>
  create(feed.HappeningSchema, { activity: entry(id, userId), along } as object);
const ids = (listing: Listing | undefined) =>
  listing?.map(({ activity, along }) => [activity?.where?.id, ...along.map((e) => e.where?.id)]);

/** A client whose lists of the last days are `lately`'s; nothing stands. */
const newsOnly = (lately: (request: never) => Promise<unknown>) => () =>
  ({
    listHappenings: async (request: { standing?: boolean }) =>
      request.standing ? { happenings: [] } : lately(request as never),
  }) as never;

describe("a listing", () => {
  const listing = [
    happening("trip", "aoi", [entry("photo"), entry("note")]),
    happening("m", "mei"),
  ];

  it("takes in what just happened once, the newest first", () => {
    const next = withHappened(listing, happening("new", "mei"));
    expect(ids(next)).toEqual([["new"], ["trip", "photo", "note"], ["m"]]);
    expect(ids(withHappened(next, happening("new", "mei")))).toEqual(ids(next));
  });

  it("drops one thing by its where, also from along a trip", () => {
    expect(ids(drop(listing, "m"))).toEqual([["trip", "photo", "note"]]);
    expect(ids(drop(listing, "photo"))).toEqual([["trip", "note"], ["m"]]);
    expect(ids(drop(listing, "trip"))).toEqual([["m"]]);
    expect(drop(listing, "unknown")).toBe(listing);
  });

  it("drops everything of a person", () => {
    expect(ids(dropPerson(listing, "aoi"))).toEqual([["m"]]);
    expect(dropPerson(listing, "ren")).toBe(listing);
  });
});

describe("what stands until it ends", () => {
  const left = (id: string) =>
    create(feed.HappeningSchema, {
      activity: { ...entry(id), subject: { type: common.SubjectType.DROP, id } },
    } as object);

  it("is read beside the news of the last days, once each", async () => {
    const asked: unknown[] = [];
    const client = () =>
      ({
        listHappenings: async (request: { standing?: boolean; bounds?: unknown }) => {
          asked.push([Boolean(request.standing), Boolean(request.bounds)]);
          return create(feed.ListHappeningsResponseSchema, {
            happenings: request.standing ? [left("old"), left("new")] : [left("new")],
          });
        },
      }) as never;
    const signal = new AbortController().signal;
    expect(ids(await happeningQueries.newest(client).queryFn({ signal }))).toEqual([
      ["new"],
      ["old"],
    ]);
    const area = { south: 0, west: 0, north: 1, east: 1 };
    expect(ids(await happeningQueries.within(client, area).queryFn({ signal }))).toHaveLength(2);
    expect(asked).toEqual([
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ]);
  });

  it("has its sheet asked for again when it is told anew, or something left the map", async () => {
    const queryClient = new QueryClient();
    const hold = () => queryClient.setQueryData(mapKeys.drop("d"), null);
    const stale = () => queryClient.getQueryState(mapKeys.drop("d"))?.isInvalidated;
    hold();
    applyFeedEvent(queryClient, { case: "happened", value: left("other") });
    expect(stale()).toBe(false);
    applyFeedEvent(queryClient, { case: "happened", value: left("d") });
    await vi.waitFor(() => expect(stale()).toBe(true));
    for (const event of [
      { case: "goneWhereId", value: "w" },
      { case: "goneUserId", value: "aoi" },
    ] as const) {
      hold();
      applyFeedEvent(queryClient, event);
      await vi.waitFor(() => expect(stale()).toBe(true));
    }
  });
});

describe("a post whose place is held with its engagement", () => {
  const post = { type: common.SubjectType.NOTE, id: "n" };
  const setUp = () => {
    const queryClient = new QueryClient();
    const loaded = toEngagement(
      create(engagement.SubjectEngagementSchema, { subject: post, whereId: "w" }),
    );
    queryClient.setQueryData(engagementKeys.subject(post), loaded);
    const state = () => queryClient.getQueryState<Engagement>(engagementKeys.subject(post));
    return { queryClient, state };
  };

  it("loses the place with what is taken off the map, and nothing else does", async () => {
    const { queryClient, state } = setUp();
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "other" });
    expect(state()?.data?.whereId).toBe("w");
    const removeWhere = async () => create(geo.RemoveWhereResponseSchema);
    await takeOffMap(queryClient, () => ({ removeWhere }) as never, "w");
    expect(state()?.data).toMatchObject({ whereId: "" });
  });

  it("is asked for again when everything of somebody left the map", async () => {
    const { queryClient, state } = setUp();
    applyFeedEvent(queryClient, { case: "goneUserId", value: "aoi" });
    await vi.waitFor(() => expect(state()?.isInvalidated).toBe(true));
  });
});

describe("what an app holds", () => {
  const setUp = () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(mapKeys.happeningsIn("anywhere"), [
      happening("a"),
      happening("m", "mei"),
    ]);
    queryClient.setQueryData(mapKeys.happeningsIn("here"), [happening("a")]);
    queryClient.setQueryData(momentKeys.friends, {
      pages: [
        create(moments.ListFriendMomentsResponseSchema, {
          moments: [
            { id: "1", author: { id: "aoi" }, where: { id: "taken" } },
            { id: "2", author: { id: "mei" }, where: { id: "taken2" } },
          ],
        }),
      ],
      pageParams: [""],
    });
    const held = (where: string) =>
      ids(queryClient.getQueryData<Listing>(mapKeys.happeningsIn(where)))?.flat();
    const placed = () =>
      queryClient
        .getQueryData<{ pages: moments.ListFriendMomentsResponse[] }>(momentKeys.friends)
        ?.pages[0]?.moments.filter((moment) => moment.where)
        .map(({ id }) => id);
    return { queryClient, held, placed };
  };

  it("changes in every part of it with an event", () => {
    const { queryClient, held } = setUp();
    applyFeedEvent(queryClient, { case: "happened", value: happening("new") });
    expect(held("anywhere")).toEqual(["new", "a", "m"]);
    expect(held("here")).toEqual(["new", "a"]);
  });

  it("loses one thing everywhere, a moment its own feature holds only its place", () => {
    const { queryClient, held, placed } = setUp();
    dropHappening(queryClient, "a");
    dropHappening(queryClient, "taken");
    expect(held("anywhere")).toEqual(["m"]);
    expect(held("here")).toEqual([]);
    expect(placed()).toEqual(["2"]);
    // Nothing is named by an empty ID.
    dropHappening(queryClient, "");
    expect(held("anywhere")).toEqual(["m"]);
  });

  it("loses a person everywhere, and what its own feature deleted", () => {
    const { queryClient, held, placed } = setUp();
    dropHappeningsOf(queryClient, "aoi");
    expect(held("anywhere")).toEqual(["m"]);
    expect(placed()).toEqual(["2"]);
    dropSubject(queryClient, "subject-m");
    expect(held("anywhere")).toEqual([]);
  });

  const reel = (queryClient: QueryClient) =>
    queryClient
      .getQueryData<feed.MapStoryReel>(mapKeys.storyReel("aoi"))
      ?.items.map(({ activity }) => activity?.where?.id);

  it("loses what the server says is gone, along a trip and in a reel too", () => {
    const { queryClient, held, placed } = setUp();
    queryClient.setQueryData(mapKeys.happeningsIn("here"), [
      happening("trip", "aoi", [entry("photo"), entry("note")]),
    ]);
    queryClient.setQueryData(
      mapKeys.storyReel("aoi"),
      create(feed.MapStoryReelSchema, {
        items: [{ activity: entry("a") }, { activity: entry("photo") }],
      } as object),
    );
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "photo" });
    expect(held("here")).toEqual(["trip", "note"]);
    expect(reel(queryClient)).toEqual(["a"]);
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "a" });
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "taken" });
    expect(held("anywhere")).toEqual(["m"]);
    expect(reel(queryClient)).toEqual([]);
    expect(placed()).toEqual(["2"]);
  });

  it("loses it in what happened at a place too", () => {
    const { queryClient } = setUp();
    const { queryKey } = happenedQuery(() => ({}) as never, { lat: 1, lng: 2 });
    const held = () => ids(queryClient.getQueryData<Listing>(queryKey))?.flat();
    queryClient.setQueryData(queryKey, [happening("a"), happening("b"), happening("m", "mei")]);
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "a" });
    expect(held()).toEqual(["b", "m"]);
    applyFeedEvent(queryClient, { case: "goneUserId", value: "aoi" });
    expect(held()).toEqual(["m"]);
  });

  it("ignores what it does not know", () => {
    const { queryClient, placed } = setUp();
    const before = queryClient.getQueryData(mapKeys.happeningsIn("anywhere"));
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "unknown" });
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "" });
    applyFeedEvent(queryClient, { case: "goneUserId", value: "ren" });
    applyFeedEvent(queryClient, { case: undefined });
    expect(queryClient.getQueryData(mapKeys.happeningsIn("anywhere"))).toBe(before);
    expect(placed()).toEqual(["1", "2"]);
    applyFeedEvent(new QueryClient(), { case: "goneUserId", value: "aoi" });
  });

  it("loses a person at once and is read again: what they named stays theirs to show", async () => {
    const queryClient = new QueryClient();
    const answers: ((value: object) => void)[] = [];
    const client = newsOnly(() => new Promise((resolve) => answers.push(resolve)));
    const off = new QueryObserver(queryClient, happeningQueries.newest(client)).subscribe(() => {});
    const held = () =>
      ids(queryClient.getQueryData<Listing>(mapKeys.happeningsIn("anywhere")))?.flat();
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    answers[0]?.({ happenings: [happening("a"), happening("cafe"), happening("m", "mei")] });
    await vi.waitFor(() => expect(held()).toEqual(["a", "cafe", "m"]));
    applyFeedEvent(queryClient, { case: "goneUserId", value: "aoi" });
    expect(held()).toEqual(["m"]);
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    // What goes while it is read again does not come back with the answer.
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "m" });
    answers[1]?.({ happenings: [happening("cafe"), happening("m", "mei")] });
    await vi.waitFor(() => expect(held()).toEqual(["cafe"]));
    off();
  });

  it("asks who is left in the story tray, but not for a row that is not there", async () => {
    const queryClient = new QueryClient();
    let entries = [{ user: { id: "aoi" } }];
    const read = vi.fn(async () =>
      create(feed.GetMapStoryTrayResponseSchema, { entries } as object),
    );
    const off = new QueryObserver(queryClient, {
      queryKey: mapKeys.storyTray,
      queryFn: read,
    }).subscribe(() => {});
    const tray = () =>
      queryClient.getQueryData<feed.GetMapStoryTrayResponse>(mapKeys.storyTray)?.entries.length;
    await vi.waitFor(() => expect(tray()).toBe(1));
    entries = [];
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "a" });
    await vi.waitFor(() => expect(tray()).toBe(0));
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "b" });
    applyFeedEvent(queryClient, { case: "goneUserId", value: "aoi" });
    await Promise.resolve();
    expect(read).toHaveBeenCalledTimes(2);
    off();
  });

  it("a read of a reel that began before does not bring back what left", async () => {
    const queryClient = new QueryClient();
    let answer: (value: object) => void = () => {};
    const client = () =>
      ({ listMapStories: () => new Promise((resolve) => (answer = resolve)) }) as never;
    const read = queryClient.fetchQuery(reelQuery(client, "aoi", "me"));
    await Promise.resolve();
    applyFeedEvent(queryClient, { case: "goneWhereId", value: "a" });
    const items = [{ activity: entry("a") }, { activity: entry("b") }];
    answer({ reels: [{ user: { id: "aoi" }, items }] });
    await read;
    expect(reel(queryClient)).toEqual(["b"]);
  });

  it("a read that began before does not bring back what left, nor lose what came", async () => {
    const queryClient = new QueryClient();
    let answer: (value: object) => void = () => {};
    const client = newsOnly(() => new Promise((resolve) => (answer = resolve)));
    const read = queryClient.fetchQuery(happeningQueries.newest(client));
    await Promise.resolve();
    dropHappening(queryClient, "gone");
    dropHappeningsOf(queryClient, "mei");
    applyFeedEvent(queryClient, { case: "happened", value: happening("new") });
    answer({ happenings: [happening("gone"), happening("m", "mei"), happening("a")] });
    expect(ids(await read)?.flat()).toEqual(["new", "a"]);
  });
});

describe("a reel", () => {
  const items = (...ids: string[]) =>
    create(feed.MapStoryReelSchema, {
      items: ids.map((id) => ({ activity: { id }, seen: id === "seen" })),
    } as object).items;

  it("begins at the first not watched, plays on by its entry, and is over when that is gone", () => {
    expect(reelAt(items("seen", "b", "c"), null)).toBe(1);
    expect(reelAt(items("seen"), null)).toBe(0);
    expect(reelAt([], null)).toBe(0);
    expect(reelAt(items("b", "c"), "b")).toBe(0);
    expect(reelAt(items("seen", "c"), "b")).toBeUndefined();
    expect(reelAt([], "b")).toBeUndefined();
  });
});

describe("what is asked for", () => {
  const view = (west: number, south: number, size: number) => ({
    west,
    south,
    east: west + size,
    north: south + size,
  });

  it("holds the view, stays while the map is pushed about, and is less once twice as close", () => {
    const area = areaOf(view(139.71, 35.64, 0.1));
    expect(area).toEqual({ west: 139.625, south: 35.625, east: 139.875, north: 35.75 });
    expect(areaOf(view(139.73, 35.63, 0.1))).toEqual(area);
    expect(areaOf(view(139.73, 35.63, 0.05))).toEqual({
      west: 139.6875,
      south: 35.625,
      east: 139.8125,
      north: 35.6875,
    });
  });

  it("reaches across the antimeridian, stays on the globe, and is nothing for the whole world", () => {
    expect(areaOf(view(179, 0, 3))).toEqual({ west: 176, south: 0, east: -176, north: 4 });
    expect(areaOf(view(-182, 80, 15))).toMatchObject({ west: 168, east: -160, north: 90 });
    expect(areaOf({ west: -200, south: -80, east: 200, north: 80 })).toBeUndefined();
    expect(areaOf(view(0, 0, 0))).toBeUndefined();
  });

  it("is read page by page, the newest first, up to a bound", async () => {
    const asked: { cursor: string; bounds: unknown }[] = [];
    const client = newsOnly(async (request: { bounds: unknown; page: { cursor: string } }) => {
      asked.push({ cursor: request.page.cursor, bounds: request.bounds });
      return {
        happenings: [happening(`${asked.length}`)],
        page: { nextCursor: `${asked.length}` },
      };
    });
    const area = { west: 1, south: 2, east: 3, north: 4 };
    const listing = await new QueryClient().fetchQuery(happeningQueries.within(client, area));
    expect(ids(listing)?.flat()).toEqual(["1", "2", "3"]);
    expect(asked.map(({ cursor }) => cursor)).toEqual(["", "1", "2"]);
    expect(asked[0]?.bounds).toEqual({
      southWest: { lat: 2, lng: 1 },
      northEast: { lat: 4, lng: 3 },
    });
  });
});

describe("when who is seen changes", () => {
  afterEach(() => vi.useRealTimers());

  it("everything is read again once for all who changed, and not over and over", async () => {
    vi.useFakeTimers();
    const queryClient = new QueryClient();
    const read = vi.fn(async () => ({ happenings: [] }));
    const observed = new QueryObserver(queryClient, happeningQueries.newest(newsOnly(read)));
    const off = observed.subscribe(() => {});
    await vi.advanceTimersByTimeAsync(10);
    const reader = pinnedReader(queryClient);
    reader.changed();
    reader.changed();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(read).toHaveBeenCalledTimes(2);
    reader.changed();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(read).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(read).toHaveBeenCalledTimes(3);
    reader.changed();
    reader.stop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(read).toHaveBeenCalledTimes(3);
    off();
  });
});
