import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { video } from "@tokuly/api";
import { nextInQueue, playlistTitle } from "@tokuly/core/video";
import { ListVideo, Play } from "lucide-react";
import { useEffect, useRef } from "react";
import { UserName } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { LoadMore } from "#/components/ui/load-more";
import { Row } from "#/components/ui/row";
import { useTranslation } from "#/lib/use-translation";
import { nextCursor, playlistClient, videoKeys } from "../api";
import { announceTrafficSource } from "../playback-session";
import { Thumbnail } from "../video-card";

export interface PlaylistQueueState {
  playlist?: video.Playlist;
  items: video.VideoSummary[];
  /** The video after the one playing; undefined at the end of the list (or before it is loaded). */
  next?: video.VideoSummary;
  query: ReturnType<typeof usePlaylistItems>;
}

function usePlaylistItems(playlistId: string | undefined) {
  return useInfiniteQuery({
    queryKey: videoKeys.playlistItems(playlistId ?? ""),
    queryFn: ({ pageParam }) =>
      playlistClient().listPlaylistItems({
        playlistId: playlistId ?? "",
        page: { limit: 50, cursor: pageParam },
      }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
    enabled: Boolean(playlistId),
  });
}

/** The playlist a video is being played from (`?list=`): its videos and which one comes next. */
export function usePlaylistQueue(
  playlistId: string | undefined,
  currentId: string | undefined,
): PlaylistQueueState {
  const query = usePlaylistItems(playlistId);
  const playlist = useQuery({
    queryKey: videoKeys.playlist(playlistId ?? ""),
    queryFn: async () =>
      (await playlistClient().getPlaylist({ playlistId: playlistId ?? "" })).playlist,
    enabled: Boolean(playlistId),
  });
  const items =
    query.data?.pages.flatMap((page) =>
      page.items.flatMap((item) => (item.video ? [item.video] : [])),
    ) ?? [];
  return { playlist: playlist.data, items, next: nextInQueue(items, currentId), query };
}

/** The list being played, next to the player: where the viewer is in it and a tap to jump anywhere. */
export function PlaylistQueue({
  playlistId,
  currentId,
  queue,
}: {
  playlistId: string;
  currentId: string;
  queue: PlaylistQueueState;
}) {
  const { t } = useTranslation("video");
  const current = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const index = queue.items.findIndex((item) => item.id === currentId);

  // Keep the playing entry in view inside the list, without moving the page.
  const loadedCount = queue.items.length;
  // re-centre when the playing video or the loaded list changes.
  useEffect(() => {
    const row = current.current;
    const box = list.current;
    if (row && box) box.scrollTop = row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2;
  }, [currentId, loadedCount]);

  if (!queue.playlist && queue.items.length === 0) return null;
  return (
    <section
      data-testid="playlist-queue"
      className="sticker mb-6 overflow-hidden rounded-card bg-surface"
      aria-label={t("playlist.queue")}
    >
      <header className="border-b-2 border-line px-4 py-3">
        <Heading
          level={3}
          icon={<ListVideo className="text-brand" />}
          oneLine
          lead={
            index >= 0
              ? `${index + 1} / ${queue.playlist?.itemCount ?? queue.items.length}`
              : t("playlist.items", { count: queue.playlist?.itemCount ?? queue.items.length })
          }
        >
          <Link to="/playlist/$playlistId" params={{ playlistId }} className="hover:text-brand">
            {queue.playlist ? playlistTitle(queue.playlist, t) : t("playlist.queue")}
          </Link>
        </Heading>
      </header>
      <div ref={list} className="relative max-h-80 overflow-y-auto p-1.5">
        {queue.items.map((item, position) => {
          const playing = item.id === currentId;
          return (
            <div key={item.id} ref={playing ? current : undefined}>
              <Row
                leading={
                  <>
                    <span className="grid w-5 shrink-0 place-items-center text-xs font-bold text-ink-faint tabular-nums">
                      {playing ? (
                        <Play className="size-3.5 fill-current text-brand" />
                      ) : (
                        position + 1
                      )}
                    </span>
                    <Thumbnail video={item} sizes={96} className="w-24 shrink-0 rounded-lg" />
                  </>
                }
                title={item.title}
                twoLines
                note={item.channel && <UserName channel={item.channel} link={false} />}
                link={{
                  to: "/watch/$videoId",
                  params: { videoId: item.shortId || item.id },
                  search: { list: playlistId },
                }}
                selected={playing}
                onClick={() => announceTrafficSource(video.TrafficSource.PLAYLIST)}
              />
            </div>
          );
        })}
        <LoadMore query={queue.query} />
      </div>
    </section>
  );
}
