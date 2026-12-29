import { search, type video } from "@tokuly/api";
import { imageUrl } from "../media/image";
import { type ClientSource, nextCursor } from "../query";
import { loadFeedPage } from "./feeds";
import { videoKeys } from "./keys";

/** A video one may pick to watch together: what its row shows. */
export interface VideoChoice {
  id: string;
  title: string;
  picture: string;
}

/** Wide enough for a row's picture on any screen. */
const PICTURE_PX = 240;

export const videoChoice = (summary: video.VideoSummary): VideoChoice => ({
  id: summary.id,
  title: summary.title,
  picture: imageUrl(summary.thumbnail, PICTURE_PX) ?? "",
});

/** The videos to pick from: those of the person's home, or what a search finds. It is no search of theirs to remember. */
export function videoPickQuery(
  feeds: ClientSource<typeof video.VideoFeedService>,
  searches: ClientSource<typeof search.SearchService>,
  query: string,
) {
  return {
    queryKey: videoKeys.pick(query),
    queryFn: async ({ pageParam, signal }: { pageParam: string; signal: AbortSignal }) => {
      if (!query) {
        const { videos, page } = await loadFeedPage(feeds, "home", 0, pageParam, signal);
        return { videos: videos.map(videoChoice), page };
      }
      const { hits, page } = await searches().search(
        {
          query,
          kind: search.SearchKind.VIDEO,
          page: { cursor: pageParam, limit: 24 },
          skipHistory: true,
        },
        { signal },
      );
      return {
        videos: hits.map(({ id, title, imageUrl: picture }) => ({ id, title, picture })),
        page,
      };
    },
    initialPageParam: "",
    getNextPageParam: nextCursor,
  };
}
