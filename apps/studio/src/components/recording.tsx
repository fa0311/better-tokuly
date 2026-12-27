import type { media } from "@tokuly/api";
import { startBandwidth } from "@tokuly/core/media/playback";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "#/lib/cn";

/** The room of a recording in a dialog: a low window takes it from the picture, not from the buttons below. */
export const RECORDING_BOX = "aspect-video max-h-[max(9rem,calc(100dvh-27rem))] w-full";

/**
 * Plays an upload (a clip, an archive) or the recording of a stream on air with the webview's own controls: its HLS through hls.js, or
 * by the webview itself where that has no Media Source, and the MP4 where neither goes.
 */
export function Recording({
  source,
  title,
  ref,
}: {
  source: Pick<media.VideoInfo, "hlsUrl" | "mp4Url">;
  title: string;
  ref?: Ref<HTMLVideoElement>;
}) {
  const { t } = useTranslation("video");
  const video = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => video.current as HTMLVideoElement, []);
  const [failed, setFailed] = useState(false);
  const { hlsUrl, mp4Url } = source;
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let stopped = false;
    let stop = () => {};
    const playFile = (url: string) => {
      if (stopped) return;
      if (!url) return setFailed(true);
      const fail = () => setFailed(true);
      element.addEventListener("error", fail, { once: true });
      element.src = url;
      stop = () => element.removeEventListener("error", fail);
    };
    setFailed(false);
    if (!hlsUrl) playFile(mp4Url);
    else
      void import("hls.js").then(({ default: Hls }) => {
        if (stopped) return;
        if (!Hls.isSupported()) return playFile(hlsUrl);
        const player = new Hls({
          capLevelToPlayerSize: true,
          testBandwidth: false,
          abrEwmaDefaultEstimate: startBandwidth({}),
        });
        stop = () => player.destroy();
        player.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          player.destroy();
          playFile(mp4Url);
        });
        player.loadSource(hlsUrl);
        player.attachMedia(element);
      });
    return () => {
      stopped = true;
      stop();
      element.removeAttribute("src");
      element.load();
    };
  }, [hlsUrl, mp4Url]);
  return (
    <div className={cn(RECORDING_BOX, "relative overflow-hidden rounded-control bg-black")}>
      <video
        ref={video}
        className="size-full object-contain"
        controls
        playsInline
        aria-label={title}
        data-testid="recording"
      />
      {failed && (
        <p
          role="alert"
          className="absolute inset-0 grid place-items-center bg-black p-4 text-center text-sm font-bold text-white"
        >
          {t("player.failed")}
        </p>
      )}
    </div>
  );
}
