import type { media, notes } from "@tokuly/api";
import { Play, Volume2, VolumeX } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useEffectEvent, useRef, useState } from "react";
import { BeingChecked, OwnPicture } from "#/components/being-checked";
import { useShownFilm } from "#/components/shown-film";
import { ViewerFailed } from "#/components/viewer-failed";
import { useMediaViewer } from "#/features/media";
import { useAutoplay } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { useVideoSource } from "#/lib/hls";
import { motionOff } from "#/lib/motion";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture } from "#/lib/withheld";

/** True while at least `ratio` of the element is on screen. */
export function useOnScreen(target: RefObject<Element | null>, ratio: number): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= ratio)),
      { threshold: [0, ratio, 1] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, ratio]);
  return visible;
}

// ───────────────────────────── Images ─────────────────────────────

const GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2 aspect-[16/10]",
  3: "grid-cols-2 grid-rows-2 aspect-[16/10]",
  4: "grid-cols-2 grid-rows-2 aspect-[16/10]",
};
/** Five to ten pictures: rows of three squares. */
const GRID_MANY = "grid-cols-3";

/**
 * Up to four pictures of a note: one keeps its own shape, two sit side by
 * side, three and four share a grid. A tap opens the full-screen viewer.
 */
export function ImageGrid({
  attachments,
  details = [],
  mine = false,
  className,
}: {
  attachments: media.Attachment[];
  /** The viewer posted them: one that is withheld says so. */
  mine?: boolean;
  /** Alt text and sensitive marks by asset ID. */
  details?: notes.AttachmentDetails[];
  className?: string;
}) {
  const { t } = useTranslation("notes");
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const images = attachments.slice(0, 10);
  const detail = (attachment: media.Attachment) =>
    details.find((item) => item.assetId === attachment.assetId);
  const viewer = useMediaViewer(
    images.map((attachment, index) => ({
      key: attachment.assetId || String(index),
      attachment,
      alt: detail(attachment)?.altText,
      mine,
      said: { from: "note", mine },
    })),
  );
  if (images.length === 0) return null;
  const single = images.length === 1 ? images[0]!.image : undefined;
  // A lone picture keeps its proportions, within what a timeline can take.
  const ratio =
    single?.width && single.height
      ? Math.min(2, Math.max(0.75, single.width / single.height))
      : 16 / 10;

  return (
    <>
      <div
        className={cn(
          "grid gap-1 overflow-hidden rounded-2xl border-2 border-ink",
          GRID[images.length] ?? GRID_MANY,
          className,
        )}
        // A tall picture is as wide as its height allows, not letterboxed in a wide box.
        style={
          images.length === 1
            ? { aspectRatio: String(ratio), width: `min(100%, calc(28rem * ${ratio}))` }
            : undefined
        }
      >
        {images.map((attachment, index) => {
          const about = detail(attachment);
          const hidden = about?.sensitive && !revealed.has(attachment.assetId);
          return (
            <button
              key={attachment.assetId || index}
              type="button"
              aria-label={
                hidden
                  ? t("media.revealSensitive")
                  : about?.altText || t("media.open", { index: index + 1, count: images.length })
              }
              onClick={() =>
                hidden
                  ? setRevealed(new Set([...revealed, attachment.assetId]))
                  : viewer.open(index)
              }
              className={cn(
                "relative min-h-0 overflow-hidden bg-surface-3",
                images.length === 3 && index === 0 && "row-span-2",
                images.length > 4 && "aspect-square",
              )}
              style={{ background: attachment.image?.dominantColor || undefined }}
            >
              <OwnPicture
                image={attachment.image}
                mine={mine}
                src={pictureUrl(attachment.image, images.length === 1 ? 640 : 320)}
                alt={about?.altText ?? ""}
                title={about?.altText || undefined}
                loading="lazy"
                decoding="async"
                className={cn("size-full object-cover", hidden && "scale-110 blur-xl")}
              />
              {hidden && (
                <span className="absolute inset-0 grid place-items-center bg-black/55 text-xs font-black text-white">
                  {t("media.sensitive")}
                </span>
              )}
              {!hidden && about?.altText && (
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px] font-black text-white">
                  ALT
                </span>
              )}
            </button>
          );
        })}
      </div>
      {viewer.node}
    </>
  );
}

// ───────────────────────────── Video ─────────────────────────────

/**
 * The video of a note: it plays muted by itself while it is on screen
 * (unless motion or autoplay is off), with a button for the sound and the browser's
 * controls once the person takes over. One that does not come, or breaks off, says so in its place.
 */
export function NoteVideo({
  details,
  ...film
}: Parameters<typeof Film>[0] & {
  /** What its poster said about it: a sensitive one stays covered until it is asked for, as a picture does. */
  details?: notes.AttachmentDetails;
}) {
  const { t } = useTranslation("notes");
  const [revealed, setRevealed] = useState(false);
  if (!details?.sensitive || revealed) return <Film {...film} />;
  const box = boxOf(film.attachment.video);
  const poster = pictureUrl(film.attachment.video?.poster, 320);
  return (
    <button
      type="button"
      aria-label={t("media.revealSensitive")}
      onClick={() => setRevealed(true)}
      className={cn(
        "relative block overflow-hidden rounded-2xl border-2 border-ink bg-black",
        film.className,
      )}
      style={box}
    >
      {poster && (
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="size-full scale-110 object-cover blur-xl"
        />
      )}
      <span className="absolute inset-0 grid place-items-center bg-black/55 text-xs font-black text-white">
        {t("media.sensitive")}
      </span>
    </button>
  );
}

/** As wide and high as a video of a note stands, before it has come and after. */
function boxOf(video: media.Attachment["video"]) {
  const ratio =
    video?.width && video.height
      ? Math.min(16 / 9, Math.max(0.75, video.width / video.height))
      : 16 / 9;
  return { aspectRatio: String(ratio), width: `min(100%, calc(30rem * ${ratio}))` };
}

function Film({
  attachment,
  mine = false,
  className,
  children,
}: {
  attachment: media.Attachment;
  /** The viewer posted it: while it is withheld it says so. */
  mine?: boolean;
  className?: string;
  /** What lies on the picture and takes no press, until the browser's controls come over it. */
  children?: ReactNode;
}) {
  const { t } = useTranslation(["notes", "media"]);
  const box = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLVideoElement>(null);
  const video = attachment.video;
  const onScreen = useOnScreen(box, 0.6);
  // The stream is attached the first time the video comes on screen and kept from then on.
  const [seen, setSeen] = useState(false);
  if (onScreen && !seen) setSeen(true);
  const [muted, setMuted] = useState(true);
  const [takenOver, setTakenOver] = useState(false);
  const [playing, setPlaying] = useState(false);
  const autoplay = useAutoplay();
  const source = useVideoSource(video);
  const film = useShownFilm(element, seen ? source : undefined);

  useEffect(() => {
    const target = element.current;
    if (!target || !seen) return;
    if (onScreen && autoplay && !takenOver && !motionOff()) void target.play().catch(() => {});
    else if (!onScreen) target.pause();
  }, [onScreen, seen, takenOver, autoplay]);

  // Another try plays on if it was to play: its `<video>` is a new one, which stands still.
  const toPlay = useRef(false);
  const goOn = useEffectEvent(() => {
    if (onScreen && toPlay.current) void element.current?.play().catch(() => {});
  });
  useEffect(() => {
    if (film.tries > 0) goOn();
  }, [film.tries]);

  const poster = pictureUrl(video?.poster, 640);
  const { withheld, asking } = useOwnPicture(video?.poster, mine, seen ? poster : undefined);
  // Which of the two it is comes with an answer.
  const failed = film.failed && !withheld && !asking;
  return (
    <div
      ref={box}
      className={cn("relative overflow-hidden rounded-2xl border-2 border-ink bg-black", className)}
      style={boxOf(video)}
      data-testid="note-video"
    >
      <video
        key={film.tries}
        ref={element}
        poster={poster || undefined}
        muted={muted}
        loop
        playsInline
        controls={takenOver && !failed}
        // One asked for again is fetched though nothing plays it: the try has to have an answer.
        preload={film.trying ? "auto" : "none"}
        {...film.heard}
        onPlay={() => {
          toPlay.current = true;
          setPlaying(true);
        }}
        onPause={({ currentTarget }) => {
          // One that breaks off is paused by the browser, not by the person.
          if (!currentTarget.error) toPlay.current = false;
          setPlaying(false);
        }}
        onClick={() => {
          if (takenOver) return;
          // The first tap hands the video over: sound on, controls shown.
          setTakenOver(true);
          setMuted(false);
          void element.current?.play().catch(() => {});
        }}
        className="size-full object-contain"
      />
      {!withheld && !failed && !takenOver && children && (
        <div className="pointer-events-none">{children}</div>
      )}
      {withheld && <BeingChecked />}
      {failed && <ViewerFailed words={t("media:viewer.filmFailed")} read={film.read} />}
      {!withheld && !failed && !playing && !takenOver && (
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full border-2 border-ink bg-white/90 text-[#17122b]">
            <Play className="size-6 translate-x-0.5 fill-current" />
          </span>
        </span>
      )}
      {!withheld && !failed && !takenOver && (
        <button
          type="button"
          aria-label={muted ? t("media.unmute") : t("media.mute")}
          onClick={() => setMuted(!muted)}
          className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
      )}
    </div>
  );
}
