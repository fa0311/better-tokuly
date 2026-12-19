import { useTranslation } from "#/lib/use-translation";
import { useVideo } from "./api";
import { VideoPlayer } from "./player/player";

/**
 * `/embed/watch/<id>`: the player on its own, for the frame another product
 * puts around it (Discord's and X's video cards name this page in
 * `og:video` / `twitter:player`, see `#/lib/page-card`). No account is
 * needed for a video a guest may watch; anything else — not public,
 * age-restricted, gone — shows the same plain page with a way to the watch
 * page, and nothing of the video itself.
 */
export function EmbedScreen({ videoId }: { videoId: string }) {
  const { t } = useTranslation("common");
  const video = useVideo(videoId);
  const item = video.data;
  if (item?.playback) {
    return (
      <main className="grid h-dvh place-items-center bg-black">
        <VideoPlayer
          key={item.summary?.id ?? videoId}
          source={item.playback}
          title={item.summary?.title}
          chapters={item.chapters}
          subtitles={item.subtitles}
          className="max-h-dvh w-full"
        />
      </main>
    );
  }
  return (
    <main className="grid h-dvh place-items-center bg-black p-6 text-center text-white">
      {video.isPending ? null : (
        <div>
          <p className="font-bold">{t("document.notFound")}</p>
          <a
            href={`/watch/${videoId}`}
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
