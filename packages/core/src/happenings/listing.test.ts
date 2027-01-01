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

/** Pushed: the same in both languages. */
const told = (value: feed.Happening) => create(feed.HappenedSchema, { ja: value, en: value });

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

  it("puts what happened in the listings in the app's language", () => {
    for (const [language, words] of [
      ["ja", "写真をのせたよ"],
      ["en-US", "Posted a photo"],
    ] as const) {
      const queryClient = new QueryClient();
      const key = mapKeys.happeningsIn("anywhere");
      queryClient.setQueryData<Listing>(key, []);
      const said = (summary: string) => ({ activity: { ...entry("n"), summary } });
      applyFeedEvent(queryClient, language, {
        event: {
          case: "happened",
          value: create(feed.HappenedSchema, {
            ja: said("写真をのせたよ"),
            en: said("Posted a photo"),
          }),
        },
        goneReadNumber: 0n,
      });
      const listing = queryClient.getQueryData<Listing>(key);
      expect(listing?.map(({ activity }) => activity?.summary)).toEqual([words]);
    }
  });

  it("has its sheet asked for again when it is told anew, or something left the map", async () => {
    const queryClient = new QueryClient();
    const tell = (event: feed.FeedEvent["event"]) =>
      applyFeedEvent(queryClient, "ja", { event, goneReadNumber: 0n });
    const hold = () => queryClient.setQueryData(mapKeys.drop("d"), null);
    const stale = () => queryClient.getQueryState(mapKeys.drop("d"))?.isInvalidated;
    hold();
    tell({ case: "happened", value: told(left("other")) });
    expect(stale()).toBe(false);
    tell({ case: "happened", value: told(left("d")) });
    await vi.waitFor(() => expect(stale()).toBe(true));
    for (const event of [
      { case: "goneWhereId", value: "w" },
      { case: "goneUserId", value: "aoi" },
    ] as const) {
      hold();
      tell(event);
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "other" },
      goneReadNumber: 0n,
    });
    expect(state()?.data?.whereId).toBe("w");
    const removeWhere = async () => create(geo.RemoveWhereResponseSchema);
    await takeOffMap(queryClient, () => ({ removeWhere }) as never, "w");
    expect(state()?.data).toMatchObject({ whereId: "" });
  });

  it("is asked for again when everything of somebody left the map", async () => {
    const { queryClient, state } = setUp();
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
    await vi.waitFor(() => expect(state()?.isInvalidated).toBe(true));
  });
});

describe("what is told in another order than it was read in", () => {
  const read = (id: string, readNumber: bigint, userId = "aoi", along: object[] = []) =>
    create(feed.HappeningSchema, {
      activity: { ...entry(id, userId), where: { ...entry(id).where, readNumber } },
      along,
    } as object);
  const gone = (value: string, goneReadNumber: bigint) =>
    ({ event: { case: "goneWhereId", value }, goneReadNumber }) as const;
  const allGone = (value: string, goneReadNumber: bigint) =>
    ({ event: { case: "goneUserId", value }, goneReadNumber }) as const;
  const happened = (value: feed.Happening) =>
    ({ event: { case: "happened", value: told(value) }, goneReadNumber: 0n }) as const;
  const key = mapKeys.happeningsIn("anywhere");
  const held = (queryClient: QueryClient) =>
    ids(queryClient.getQueryData<Listing>(key))?.flat() ?? [];

  it("keeps what was read after it was found gone: its source had opened again", () => {
    const queryClient = new QueryClient();
    const post = { type: common.SubjectType.SHORT, id: "subject-short" };
    const said = create(engagement.SubjectEngagementSchema, {
      subject: post,
      whereId: "short",
      whereReadNumber: 7n,
    });
    const taken = { id: "1", author: { id: "aoi" }, where: { id: "short", readNumber: 7n } };
    queryClient.setQueryData(key, [read("short", 7n)]);
    queryClient.setQueryData(engagementKeys.subject(post), toEngagement(said));
    queryClient.setQueryData(momentKeys.friends, {
      pages: [create(moments.ListFriendMomentsResponseSchema, { moments: [taken] })],
      pageParams: [""],
    });
    const everywhere = () => [
      held(queryClient)[0],
      queryClient.getQueryData<Engagement>(engagementKeys.subject(post))?.whereId,
      queryClient.getQueryData<{ pages: moments.ListFriendMomentsResponse[] }>(momentKeys.friends)
        ?.pages[0]?.moments[0]?.where?.id,
    ];
    applyFeedEvent(queryClient, "ja", gone("short", 6n));
    expect(everywhere()).toEqual(["short", "short", "short"]);
    // It closed once more while that was read.
    applyFeedEvent(queryClient, "ja", gone("short", 7n));
    expect(everywhere()).toEqual([undefined, "", undefined]);
  });

  it("holds each thing against it by itself, one along a trip too", () => {
    const queryClient = new QueryClient();
    const along = (id: string, readNumber: bigint) => read(id, readNumber).activity as object;
    queryClient.setQueryData(key, [
      read("trip", 9n, "aoi", [along("old", 4n), along("new", 9n)]),
      read("earlier", 4n),
      read("mine", 4n, "mei"),
    ]);
    applyFeedEvent(queryClient, "ja", gone("old", 5n));
    applyFeedEvent(queryClient, "ja", gone("new", 5n));
    expect(held(queryClient)).toEqual(["trip", "new", "earlier", "mine"]);
    applyFeedEvent(queryClient, "ja", allGone("aoi", 5n));
    expect(held(queryClient)).toEqual(["trip", "new", "mine"]);
  });

  it("holds for an answer that is on its way: the later reading wins", async () => {
    for (const [readNumber, left] of [
      [7n, ["short"]],
      [5n, []],
    ] as const) {
      const queryClient = new QueryClient();
      let answer: (value: object) => void = () => {};
      const answered = new Promise((resolve) => (answer = resolve));
      const client = () => ({ listHappenings: () => answered }) as never;
      const reading = queryClient.fetchQuery(happeningQueries.newest(client));
      await Promise.resolve();
      applyFeedEvent(queryClient, "ja", gone("short", 6n));
      answer({ happenings: [read("short", readNumber)] });
      expect(ids(await reading)?.flat()).toEqual(left);
    }
  });

  it("takes the later of two readings that both have it", async () => {
    const client = () =>
      ({
        listHappenings: async ({ standing }: { standing?: boolean }) => ({
          happenings: [read("both", standing ? 7n : 5n), ...(standing ? [] : [read("news", 5n)])],
        }),
      }) as never;
    const { signal } = new AbortController();
    const found = await happeningQueries.newest(client).queryFn({ signal });
    expect(found.map(({ activity }) => activity?.where?.readNumber)).toEqual([7n, 5n]);
  });

  it("does not take in what was read before it was found gone and arrives after", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(key, []);
    applyFeedEvent(queryClient, "ja", gone("short", 6n));
    // Said again by an older reading: the later one still counts.
    applyFeedEvent(queryClient, "ja", gone("short", 3n));
    applyFeedEvent(queryClient, "ja", allGone("mei", 6n));
    applyFeedEvent(queryClient, "ja", happened(read("short", 5n)));
    applyFeedEvent(queryClient, "ja", happened(read("hers", 6n, "mei")));
    expect(held(queryClient)).toEqual([]);
    applyFeedEvent(queryClient, "ja", happened(read("short", 7n)));
    applyFeedEvent(queryClient, "ja", happened(read("hers", 7n, "mei")));
    expect(held(queryClient)).toEqual(["hers", "short"]);
  });

  it("does not put what happened over what a later reading gave of it", () => {
    const newer = read("trip", 8n, "aoi", [entry("photo")]);
    expect(ids(withHappened([newer], read("trip", 7n)))).toEqual([["trip", "photo"]]);
    expect(ids(withHappened([newer], read("trip", 9n)))).toEqual([["trip"]]);
  });

  it("goes whenever it was read when no reading is named", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(key, [read("a", 7n), read("b", 7n)]);
    applyFeedEvent(queryClient, "ja", gone("a", 0n));
    dropHappening(queryClient, "b");
    expect(held(queryClient)).toEqual([]);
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "happened", value: told(happening("new")) },
      goneReadNumber: 0n,
    });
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "photo" },
      goneReadNumber: 0n,
    });
    expect(held("here")).toEqual(["trip", "note"]);
    expect(reel(queryClient)).toEqual(["a"]);
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "a" },
      goneReadNumber: 0n,
    });
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "taken" },
      goneReadNumber: 0n,
    });
    expect(held("anywhere")).toEqual(["m"]);
    expect(reel(queryClient)).toEqual([]);
    expect(placed()).toEqual(["2"]);
  });

  it("loses it in what happened at a place too", () => {
    const { queryClient } = setUp();
    const { queryKey } = happenedQuery(() => ({}) as never, { lat: 1, lng: 2 });
    const held = () => ids(queryClient.getQueryData<Listing>(queryKey))?.flat();
    queryClient.setQueryData(queryKey, [happening("a"), happening("b"), happening("m", "mei")]);
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "a" },
      goneReadNumber: 0n,
    });
    expect(held()).toEqual(["b", "m"]);
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
    expect(held()).toEqual(["m"]);
  });

  it("ignores what it does not know", () => {
    const { queryClient, placed } = setUp();
    const before = queryClient.getQueryData(mapKeys.happeningsIn("anywhere"));
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "unknown" },
      goneReadNumber: 0n,
    });
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "" },
      goneReadNumber: 0n,
    });
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "ren" },
      goneReadNumber: 0n,
    });
    applyFeedEvent(queryClient, "ja", { event: { case: undefined }, goneReadNumber: 0n });
    expect(queryClient.getQueryData(mapKeys.happeningsIn("anywhere"))).toBe(before);
    expect(placed()).toEqual(["1", "2"]);
    applyFeedEvent(new QueryClient(), "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
    expect(held()).toEqual(["m"]);
    await vi.waitFor(() => expect(answers).toHaveLength(2));
    // What goes while it is read again does not come back with the answer.
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "m" },
      goneReadNumber: 0n,
    });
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "a" },
      goneReadNumber: 0n,
    });
    await vi.waitFor(() => expect(tray()).toBe(0));
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "b" },
      goneReadNumber: 0n,
    });
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneUserId", value: "aoi" },
      goneReadNumber: 0n,
    });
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "goneWhereId", value: "a" },
      goneReadNumber: 0n,
    });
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
    applyFeedEvent(queryClient, "ja", {
      event: { case: "happened", value: told(happening("new")) },
      goneReadNumber: 0n,
    });
    answer({ happenings: [happening("gone"), happening("m", "mei"), happening("a")] });
    expect(ids(await read)?.flat()).toEqual(["new", "a"]);
  });
});

describe("a reel", () => {
  const items = (...ids: string[]) => ({
    data: create(feed.MapStoryReelSchema, {
      items: ids.map((id) => ({ activity: { id }, seen: id === "seen" })),
    } as object),
    isFetching: false,
    isFetchedAfterMount: true,
  });

  it("begins at the first not watched, plays on by its entry, and is over when that is gone", () => {
    expect(reelAt(items("seen", "b", "c"), null)).toBe(1);
    expect(reelAt(items("seen"), null)).toBe(0);
    expect(reelAt(items(), null)).toBe(0);
    expect(reelAt(items("b", "c"), "b")).toBe(0);
    expect(reelAt(items("seen", "c"), "b")).toBeUndefined();
    expect(reelAt(items(), "b")).toBeUndefined();
  });

  it("waits to begin for what the server says now, and then begins at what is new", async () => {
    const queryClient = new QueryClient();
    const answers: ((value: object) => void)[] = [];
    const client = () =>
      ({ listMapStories: () => new Promise((resolve) => answers.push(resolve)) }) as never;
    const open = () => {
      const observer = new QueryObserver(queryClient, reelQuery(client, "aoi", "me"));
      const close = observer.subscribe(() => {});
      return { at: () => reelAt(observer.getCurrentResult(), null), close };
    };
    const answer = async (...ids: string[]) => {
      await vi.waitFor(() => expect(answers).toHaveLength(1));
      answers.pop()?.({ reels: [{ user: { id: "aoi" }, ...items(...ids).data }] });
    };
    const first = open();
    expect(first.at()).toBeNull();
    await answer("a", "b");
    await vi.waitFor(() => expect(first.at()).toBe(0));
    first.close();

    // Opened again: the list kept from before has both as not watched, and nothing of the new one.
    const again = open();
    expect(again.at()).toBeNull();
    await answer("seen", "seen", "c");
    await vi.waitFor(() => expect(again.at()).toBe(2));
    // Answered once, another read holds nothing up.
    void queryClient.invalidateQueries({ queryKey: mapKeys.storyReel("aoi") });
    expect(again.at()).toBe(2);
    again.close();
  });

  it("goes on with what plays while it is read again", () => {
    const again = { isFetching: true, isFetchedAfterMount: false };
    expect(reelAt({ ...items("seen", "b"), ...again }, "b")).toBe(1);
    expect(reelAt({ ...items("seen"), ...again }, "b")).toBeUndefined();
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
    expect(areaOf(view(-182, 80, 15))).toMatchObject({
      west: 168,
      east: -160,
      north: 85.05112878,
    });
    // Most of the world: up to where the map ends, past which the server refuses.
    expect(areaOf({ west: 60, south: -45, east: 220, north: 60 })).toEqual({
      west: 0,
      south: -85.05112878,
      east: -104,
      north: 85.05112878,
    });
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
