import type { media, video } from "@tokuly/api";
import { useTranslation } from "#/lib/use-translation";
import { useVideo } from "./api";
import { VideoPlayer } from "./player/player";

/** What a framed player plays: a processed upload a guest was given. */
export interface Embedded {
  source: media.VideoInfo;
  title?: string;
  chapters?: video.Chapter[];
  subtitles?: video.SubtitleTrack[];
}

/**
 * A player on its own, for the frame another product puts around it
 * (Discord's and X's video cards name the embed pages in `og:video` /
 * `twitter:player`, see `#/lib/page-card`). No account is needed for a
 * thing a guest may watch; anything else — not public, age-restricted,
 * gone — shows the same plain page with a way to the thing's own page,
 * and nothing of it.
 */
export function EmbedFrame({
  playing,
  pending,
  page,
}: {
  playing: Embedded | undefined;
  pending: boolean;
  /** The thing's own page, where the plain page leads. */
  page: string;
}) {
  const { t } = useTranslation("common");
  if (playing) {
    return (
      // The frame is the player: it fills it whatever the shape (a short is 9:16), the picture contained.
      <main className="h-dvh bg-black">
        <VideoPlayer
          source={playing.source}
          title={playing.title}
          chapters={playing.chapters}
          subtitles={playing.subtitles}
          className="aspect-auto h-full"
        />
      </main>
    );
  }
  return (
    <main className="grid h-dvh place-items-center bg-black p-6 text-center text-white">
      {pending ? null : (
        <div>
          <p className="font-bold">{t("document.notFound")}</p>
          <a
            href={page}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-white px-5 font-black text-black"
          >
            Tokuly
          </a>
        </div>
      )}
    </main>
  );
}

/** `/embed/watch/<id>`: a video's player on its own. */
export function EmbedScreen({ videoId }: { videoId: string }) {
  const query = useVideo(videoId);
  const item = query.data;
  return (
    <EmbedFrame
      playing={
        item?.playback && {
          source: item.playback,
          title: item.summary?.title,
          chapters: item.chapters,
          subtitles: item.subtitles,
        }
      }
      pending={query.isPending}
      page={`/watch/${videoId}`}
    />
  );
}
