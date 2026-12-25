import type { moments } from "@tokuly/api";
import { vlogTime } from "@tokuly/core/moments";
import { X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Sheet } from "#/components/ui/sheet";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { attachVideo, useVideoSource } from "#/lib/hls";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";

/** Vlogs one after the other, full screen: a tap skips to the next, the last one closes. */
export function VlogPlayer({
  vlogs,
  onClose,
}: {
  /** What plays, as it was when it was started; `undefined` while nothing does. */
  vlogs: readonly moments.Vlog[] | undefined;
  onClose(): void;
}) {
  const { t } = useTranslation("moments");
  return (
    <Sheet
      open={vlogs !== undefined}
      onOpenChange={onClose}
      fullScreen
      title={t("vlog.playDay")}
      viewportClassName="z-[60]"
      data-testid="vlog-player"
    >
      {vlogs && <Playing vlogs={vlogs} onClose={onClose} />}
    </Sheet>
  );
}

function Playing({ vlogs, onClose }: { vlogs: readonly moments.Vlog[]; onClose(): void }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const [index, setIndex] = useState(0);
  const current = vlogs[index]!;
  const next = () => (index + 1 < vlogs.length ? setIndex(index + 1) : onClose());
  return (
    <div className="relative min-h-0 flex-1 bg-black text-white">
      {/* The next clip is loaded under the one that plays, so they follow each other without a gap. */}
      {vlogs.slice(index, index + 2).map((vlog) => (
        <Clip key={vlog.id} vlog={vlog} playing={vlog === current} onEnd={next} />
      ))}
      <button
        type="button"
        aria-label={t("vlog.next")}
        onClick={next}
        className="absolute inset-0 size-full"
        data-testid="vlog-player-next"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-3 bg-linear-to-b from-black/60 to-transparent px-4 pt-safe pb-8">
        <div className="min-w-0 flex-1 pt-3">
          <p className="text-sm font-black tabular-nums" data-testid="vlog-player-place">
            {vlogTime(current, i18n.language)}
            {"  "}
            {t("vlog.playing", { current: index + 1, total: vlogs.length })}
          </p>
          {!current.mine && (
            <p className="truncate text-sm font-bold">
              {nameOf({ user: current.author }) || t("vlog.someone")}
            </p>
          )}
          {current.caption && (
            <p className="line-clamp-2">
              <EmojiText text={current.caption} />
            </p>
          )}
        </div>
        <button
          type="button"
          aria-label={t("vlog.close")}
          onClick={onClose}
          className="pointer-events-auto mt-2 grid size-11 shrink-0 place-items-center rounded-full bg-black/50"
        >
          <X className="size-6" />
        </button>
      </div>
    </div>
  );
}

/** One clip of the row; `playing` is false for the one that waits behind it. */
function Clip({ vlog, playing, onEnd }: { vlog: moments.Vlog; playing: boolean; onEnd(): void }) {
  const element = useRef<HTMLVideoElement>(null);
  const { video } = vlog;
  // The file where there is one: two seconds need no stream.
  const source = useVideoSource(
    video && { mp4Url: video.mp4Url, hlsUrl: video.mp4Url ? "" : video.hlsUrl },
  );
  const [failed, setFailed] = useState(!source);
  useEffect(() => {
    if (element.current && source)
      return attachVideo(element.current, source, { onFail: () => setFailed(true) });
  }, [source]);
  useEffect(() => {
    const target = element.current;
    if (!playing || !target) return;
    // A browser that refuses the sound still shows the picture.
    target.play().catch((error: unknown) => {
      if (!(error instanceof DOMException) || error.name !== "NotAllowedError") return;
      target.muted = true;
      void target.play().catch(() => {});
    });
  }, [playing]);
  // One that cannot be played does not stop the rest.
  const skip = useEffectEvent(onEnd);
  useEffect(() => {
    if (playing && failed) skip();
  }, [playing, failed]);
  return (
    <video
      ref={element}
      poster={pictureUrl(video?.poster, 640) || undefined}
      preload="auto"
      playsInline
      onEnded={onEnd}
      className={cn("absolute inset-0 size-full object-contain", !playing && "invisible")}
      data-testid={playing ? "vlog-player-clip" : undefined}
    />
  );
}
