import { QueryClient } from "@tanstack/query-core";
import { create, video } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  applyVideoEvent,
  dropPlaylist,
  patchVideoEverywhere,
  rateVideo,
  removeVideoEverywhere,
  storeVideo,
} from "./cache";
import { feedQuery } from "./feeds";
import { videoKeys } from "./keys";

const { Rating } = video;

/** The watch page's video as the server has it: liked by the viewer or not. */
const watched = (liked: boolean) =>
  create(video.VideoSchema, {
    summary: { id: "a", likeCount: liked ? 5n : 4n },
    viewer: { rating: liked ? Rating.LIKE : Rating.NONE },
  });

const liking = (queryClient: QueryClient, send = async () => watched(true)) =>
  rateVideo(queryClient, "a", Rating.LIKE, async () => {
    const answer = await send();
    return { rating: Rating.LIKE, likeCount: answer.summary?.likeCount ?? 0n };
  });

const card = (id: string, title = id) =>
  create(video.VideoSummarySchema, { id, shortId: `s-${id}`, title });

describe("video cache edits", () => {
  it("takes a deleted playlist out of the caller's lists and its channel's at once", () => {
    const queryClient = new QueryClient();
    const lists = ["l1", "l2"].map((id) => create(video.PlaylistSchema, { id }));
    const ofChannel = [...videoKeys.everyChannelPlaylists, "c1"];
    queryClient.setQueryData(videoKeys.myPlaylists(""), lists);
    queryClient.setQueryData(videoKeys.myPlaylists("v1"), lists);
    queryClient.setQueryData(ofChannel, { pages: [{ playlists: lists }], pageParams: [""] });
    dropPlaylist(queryClient, "l1");
    expect(queryClient.getQueryData(videoKeys.myPlaylists(""))).toEqual([lists[1]]);
    expect(queryClient.getQueryData(videoKeys.myPlaylists("v1"))).toEqual([lists[1]]);
    expect(queryClient.getQueryData(ofChannel)).toMatchObject({
      pages: [{ playlists: [{ id: "l2" }] }],
    });
  });

  it("patches a card in every list and keeps the rest as it was", () => {
    const queryClient = new QueryClient();
    const other = card("b");
    queryClient.setQueryData(videoKeys.home, { pages: [{ videos: [card("a"), other] }] });
    queryClient.setQueryData(videoKeys.history, { pages: [{ items: [{ video: card("a") }] }] });
    patchVideoEverywhere(queryClient, "s-a", (summary) => ({ ...summary, title: "new" }));
    const home = queryClient.getQueryData<{ pages: { videos: video.VideoSummary[] }[] }>(
      videoKeys.home,
    );
    expect(home?.pages[0]?.videos.map((summary) => summary.title)).toEqual(["new", "b"]);
    expect(home?.pages[0]?.videos[1]).toBe(other);
    const history = queryClient.getQueryData<{
      pages: { items: { video: video.VideoSummary }[] }[];
    }>(videoKeys.history);
    expect(history?.pages[0]?.items[0]?.video.title).toBe("new");
  });

  it("drops a removed card and the row wrapping it", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(videoKeys.home, { pages: [{ videos: [card("a"), card("b")] }] });
    queryClient.setQueryData(videoKeys.playlistItems("WL"), {
      pages: [{ items: [{ video: card("a") }, { video: card("c") }] }],
    });
    removeVideoEverywhere(queryClient, "a");
    expect(
      queryClient
        .getQueryData<{ pages: { videos: video.VideoSummary[] }[] }>(videoKeys.home)
        ?.pages[0]?.videos.map((summary) => summary.id),
    ).toEqual(["b"]);
    expect(
      queryClient
        .getQueryData<{ pages: { items: { video: video.VideoSummary }[] }[] }>(
          videoKeys.playlistItems("WL"),
        )
        ?.pages[0]?.items.map((item) => item.video.id),
    ).toEqual(["c"]);
  });

  it("keeps the answer to a change when a read from before it lands afterwards", async () => {
    const queryClient = new QueryClient();
    const key = videoKeys.video("s-a");
    const titled = (title: string) => create(video.VideoSchema, { summary: card("a", title) });
    queryClient.setQueryData(videoKeys.home, { pages: [{ videos: [card("a", "")] }] });
    let land = (_item: video.Video) => {};
    const read = queryClient
      .fetchQuery({ queryKey: key, queryFn: () => new Promise<video.Video>((r) => (land = r)) })
      .catch(() => undefined);
    storeVideo(queryClient, "s-a", titled("published"));
    land(titled(""));
    await read;
    expect(queryClient.getQueryData<video.Video>(key)?.summary?.title).toBe("published");
    // The dropped read is asked again by whoever shows the video.
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
    const home = queryClient.getQueryData<{ pages: { videos: video.VideoSummary[] }[] }>(
      videoKeys.home,
    );
    expect(home?.pages[0]?.videos[0]?.title).toBe("published");
  });

  it("keeps a like when a read from before it lands afterwards", async () => {
    const queryClient = new QueryClient();
    const key = videoKeys.video("a");
    queryClient.setQueryData(key, watched(false));
    // The page is being read again (a focus, an invalidation) when the thumb is tapped.
    let land = (_item: video.Video) => {};
    const read = queryClient
      .fetchQuery({ queryKey: key, queryFn: () => new Promise<video.Video>((r) => (land = r)) })
      .catch(() => undefined);
    await liking(queryClient);
    land(watched(false));
    await read;
    const item = queryClient.getQueryData<video.Video>(key);
    expect(item?.viewer?.rating).toBe(Rating.LIKE);
    expect(item?.summary?.likeCount).toBe(5n);
  });

  it("shows a rating at once and takes only it back when the server refuses", async () => {
    const queryClient = new QueryClient();
    const key = videoKeys.video("a");
    queryClient.setQueryData(key, watched(false));
    let refuse = (_error: Error) => {};
    const rated = liking(
      queryClient,
      () => new Promise<video.Video>((_resolve, reject) => (refuse = reject)),
    );
    await new Promise((resolve) => setTimeout(resolve));
    expect(queryClient.getQueryData<video.Video>(key)?.summary?.likeCount).toBe(5n);
    // Views counted meanwhile stay.
    queryClient.setQueryData<video.Video>(key, (current) =>
      current?.summary ? { ...current, summary: { ...current.summary, viewCount: 9n } } : current,
    );
    refuse(new Error("RATE_LIMITED"));
    await expect(rated).rejects.toThrow("RATE_LIMITED");
    const item = queryClient.getQueryData<video.Video>(key);
    expect(item?.viewer?.rating).toBe(Rating.NONE);
    expect(item?.summary?.likeCount).toBe(4n);
    expect(item?.summary?.viewCount).toBe(9n);
  });
});

describe("a feed read while a video changed on its own", () => {
  it("shows the card as the push left it, not as the older page had it", async () => {
    const queryClient = new QueryClient();
    let answer: (page: video.GetHomeFeedResponse) => void = () => {};
    const client = () =>
      ({
        getHomeFeed: () => new Promise((resolve) => (answer = resolve)),
      }) as never;
    const query = feedQuery(client, "home", video.VideoCategory.UNSPECIFIED);
    const loading = queryClient.fetchInfiniteQuery(query);
    const ready = create(video.VideoSummarySchema, {
      id: "a",
      title: "a",
      processing: video.ProcessingState.READY,
    });
    applyVideoEvent(queryClient, { case: "videoUpdated", value: ready });
    // The page was made while the video was still being processed.
    answer(
      create(video.GetHomeFeedResponseSchema, {
        videos: [{ ...ready, processing: video.ProcessingState.PROCESSING }],
      }),
    );
    await loading;
    const pages = queryClient.getQueryData<{ pages: video.GetHomeFeedResponse[] }>(query.queryKey);
    expect(pages?.pages[0]?.videos[0]?.processing).toBe(video.ProcessingState.READY);
  });
});
