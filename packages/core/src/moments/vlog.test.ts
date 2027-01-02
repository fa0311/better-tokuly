import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { fromDate, moments } from "@tokuly/api";
import { expect, test, vi } from "vitest";
import { applyFeedEvent } from "../happenings/listing";
import { vlogKeys } from "./keys";
import {
  applyVlogEvent,
  cleanVlogCaption,
  dayVideoLabel,
  forgetUserVlogs,
  makeVlogDayVideo,
  VLOG_CAPTION_MAX,
  vlogAudience,
  vlogHours,
  vlogQueries,
  vlogReels,
} from "./vlog";

const vlog = (id: string, date: string, hour: number) => ({ id, date, hour }) as moments.Vlog;

test("vlogs are grouped by the hour they were posted in, in the order given", () => {
  const hours = vlogHours([
    vlog("a", "2026-12-10", 8),
    vlog("b", "2026-12-10", 8),
    vlog("c", "2026-12-10", 13),
    vlog("d", "2026-12-09", 13),
  ]);
  expect(hours.map((hour) => [hour.date, hour.hour, hour.vlogs.map((v) => v.id)])).toEqual([
    ["2026-12-10", 8, ["a", "b"]],
    ["2026-12-10", 13, ["c"]],
    ["2026-12-09", 13, ["d"]],
  ]);
  // Authors in two time zones alternate: each hour still has one group.
  const zones = vlogHours([
    vlog("a", "2026-12-10", 9),
    vlog("b", "2026-12-10", 1),
    vlog("c", "2026-12-10", 9),
  ]);
  expect(zones.map(({ vlogs }) => vlogs.map(({ id }) => id))).toEqual([["a", "c"], ["b"]]);
  expect(vlogHours([])).toEqual([]);
});

test("a list plays person by person, each from the morning on, from the one asked for", () => {
  const by = (id: string, author: string | undefined, hour: number) =>
    ({
      id,
      author: author && { id: author },
      postedAt: fromDate(new Date(2027, 0, 2, hour)),
    }) as moments.Vlog;
  // As a list has them: the newest first.
  const list = [by("c", "aoi", 15), by("b", "mei", 12), by("a", "aoi", 8), by("x", undefined, 7)];
  const played = (from?: string) => {
    const { reels, ...at } = vlogReels([...list, by("y", undefined, 6)], from);
    return {
      ...at,
      reels: reels.map(({ user, posts }) => [user?.id, ...posts.map(({ vlog }) => vlog.id)]),
    };
  };
  const order = [
    ["aoi", "a", "c"],
    ["mei", "b"],
    [undefined, "x"],
    [undefined, "y"],
  ];
  expect(played("b")).toEqual({ start: 1, from: "b", reels: order });
  expect(played()).toEqual({ start: 0, from: "a", reels: order });
  expect(played("gone")).toEqual({ start: 0, from: "a", reels: order });
  expect(vlogReels([])).toEqual({ reels: [], start: 0, from: undefined });
});

test("a comment is one trimmed line of at most the server's length", () => {
  expect(cleanVlogCaption("  おはよう\n ねむい  ")).toBe("おはよう ねむい");
  expect(Array.from(cleanVlogCaption("あ".repeat(150)))).toHaveLength(VLOG_CAPTION_MAX);
});

const placed = (id: string, userId: string) =>
  ({ id, author: { id: userId }, where: { id: `w-${id}` } }) as moments.Vlog;

test("a vlog that left the map keeps everything but its place, wherever it is held", () => {
  const queryClient = new QueryClient();
  const [a, b] = [placed("a", "aoi"), placed("b", "mei")];
  queryClient.setQueryData(vlogKeys.vlog("a"), a);
  queryClient.setQueryData(vlogKeys.day("2026-12-10"), [a, b]);
  queryClient.setQueryData(vlogKeys.friends, { pages: [{ vlogs: [a, b] }], pageParams: [""] });
  const held = () => [
    queryClient.getQueryData<moments.Vlog>(vlogKeys.vlog("a"))?.where?.id,
    ...(queryClient.getQueryData<moments.Vlog[]>(vlogKeys.day("2026-12-10")) ?? []).map(
      ({ where }) => where?.id,
    ),
    ...(
      queryClient.getQueryData<{ pages: { vlogs: moments.Vlog[] }[] }>(vlogKeys.friends)?.pages[0]
        ?.vlogs ?? []
    ).map(({ where }) => where?.id),
  ];
  applyFeedEvent(queryClient, "ja", {
    event: { case: "goneWhereId", value: "w-a" },
    goneReadNumber: 0n,
  });
  expect(held()).toEqual([undefined, undefined, "w-b", undefined, "w-b"]);
  applyFeedEvent(queryClient, "ja", {
    event: { case: "goneUserId", value: "mei" },
    goneReadNumber: 0n,
  });
  expect(held()).toEqual([undefined, undefined, undefined, undefined, undefined]);
});

test("a screen that shows a vlog that went asks the server, others only forget it", async () => {
  const queryClient = new QueryClient();
  const getVlog = vi.fn(async ({ vlogId }: { vlogId: string }) => ({
    vlog: placed(vlogId, "aoi"),
  }));
  const query = vlogQueries.vlog(() => ({ getVlog }) as never, "a");
  const observer = new QueryObserver(queryClient, { ...query, retry: false });
  const off = observer.subscribe(() => {});
  await vi.waitFor(() => expect(observer.getCurrentResult().data?.id).toBe("a"));
  queryClient.setQueryData(vlogKeys.vlog("b"), placed("b", "aoi"));

  getVlog.mockRejectedValue(new Error("gone"));
  applyVlogEvent(queryClient, { case: "vlogDeleted", value: { vlogId: "a" } as moments.VlogRef });
  await vi.waitFor(() => expect(observer.getCurrentResult().isError).toBe(true));
  expect(observer.getCurrentResult().data).toBeUndefined();

  // Out of a group chat: others' vlogs of it go, one's own and other groups' stay.
  const ofGroup = (id: string, conversationId: string, mine = false) =>
    queryClient.setQueryData(vlogKeys.vlog(id), { ...placed(id, "x"), conversationId, mine });
  ofGroup("theirs", "g1");
  ofGroup("own", "g1", true);
  ofGroup("elsewhere", "g2");
  queryClient.setQueryData(vlogKeys.group("g1"), { pages: [], pageParams: [] });
  applyVlogEvent(queryClient, {
    case: "vlogGroupLeft",
    value: { conversationId: "g1" } as moments.VlogGroupLeft,
  });
  expect(queryClient.getQueryData(vlogKeys.group("g1"))).toBeUndefined();
  const kept = ["theirs", "own", "elsewhere"].map((id) =>
    Boolean(queryClient.getQueryData(vlogKeys.vlog(id))),
  );
  expect(kept).toEqual([false, true, true]);

  forgetUserVlogs(queryClient, "mei");
  expect(queryClient.getQueryData(vlogKeys.vlog("b"))).toBeDefined();
  forgetUserVlogs(queryClient, "aoi");
  expect(queryClient.getQueryData(vlogKeys.vlog("b"))).toBeUndefined();
  off();
});

test("only the ID of the chosen audience is sent", () => {
  const ids = { circleId: "c", conversationId: "g" };
  expect(vlogAudience("friends", ids)).toMatchObject({ circleId: "", conversationId: "" });
  expect(vlogAudience("circle", ids)).toMatchObject({ circleId: "c", conversationId: "" });
  expect(vlogAudience("group", ids)).toMatchObject({ circleId: "", conversationId: "g" });
});

test("a day's video is asked about while it is made, and its button says what it does", async () => {
  const { MAKING, READY, FAILED } = moments.VlogDayVideoStatus;
  const video = (status: moments.VlogDayVideoStatus) => ({ status }) as moments.VlogDayVideo;
  const queryClient = new QueryClient();
  const client = () => ({ makeVlogDayVideo: async () => ({ video: video(MAKING) }) });

  // A read that was on its way when it was asked for does not take it back.
  let answer = (_: object) => {};
  const before = queryClient
    .fetchQuery({
      queryKey: vlogKeys.dayVideo("2026-12-10"),
      queryFn: () => new Promise<object>((resolve) => (answer = resolve)).then(() => null),
    })
    .catch(() => {});
  const made = await makeVlogDayVideo(queryClient, client as never, "2026-12-10");
  answer({});
  await before;
  expect(made?.status).toBe(MAKING);
  const known = queryClient.getQueryData<moments.VlogDayVideo>(vlogKeys.dayVideo("2026-12-10"));
  const { refetchInterval } = vlogQueries.dayVideo(client as never, "2026-12-10");
  expect(refetchInterval({ state: { data: known } })).toBeGreaterThan(0);
  for (const data of [undefined, null, video(READY), video(FAILED)])
    expect(refetchInterval({ state: { data } })).toBe(false);

  expect([null, video(MAKING), video(READY), video(FAILED)].map(dayVideoLabel)).toEqual([
    "moments:vlog.dayVideo.make",
    "moments:vlog.dayVideo.making",
    "moments:vlog.dayVideo.save",
    "moments:vlog.dayVideo.again",
  ]);
});
