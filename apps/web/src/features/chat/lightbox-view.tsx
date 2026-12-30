import { type common, media } from "@tokuly/api";
import { ChevronLeft, ChevronRight, Download, MessageSquareShare, X } from "lucide-react";
import { Fragment, type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import YetAnotherLightbox, { type SlideImage } from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { BeingChecked, OwnBackdrop } from "#/components/being-checked";
import { useShowing, useShownPhoto, ViewerFailed } from "#/components/viewer-failed";
import { useCoversScreen } from "#/lib/covers-screen";
import { attachVideo, useVideoSource } from "#/lib/hls";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import type { LightboxProps } from "./lightbox";
import { pictureOf } from "./media-parts";

const round =
  "grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75";

/**
 * Photos and videos full screen, on yet-another-react-lightbox: swipe or the
 * arrow keys move between them, a pull down closes, a double tap, a pinch or
 * the wheel zooms a photo (the Zoom plugin). The toolbar saves the file or
 * jumps to its message; videos are our own slide (MP4, or HLS where needed). One that does not come
 * says so in its place (`ViewerFailed`).
 */
export function LightboxView({
  items,
  index,
  onIndexChange,
  onClose,
  onShowInChat,
}: LightboxProps) {
  // `media` holds what is said when the server is away: it is here before that.
  const { t } = useTranslation(["chat", "media"]);
  const open = index !== null && items.length > 0;
  useCoversScreen(open);
  // The last one stays up while the viewer fades out.
  const [current, setCurrent] = useState(index ?? 0);
  if (index !== null && index !== current) setCurrent(index);
  const item = items[Math.min(current, Math.max(0, items.length - 1))];

  const slides: SlideImage[] = items.map((entry) => ({
    src:
      entry.attachment.kind === media.AssetKind.VIDEO
        ? (entry.attachment.video?.poster?.url ?? "")
        : entry.attachment.url || pictureOf(entry.attachment)?.url || "",
    alt: entry.caption ?? "",
    description: entry.once ? undefined : entry.caption,
  }));
  const video = item?.attachment.kind === media.AssetKind.VIDEO;
  const downloadUrl =
    !item || item.once
      ? undefined
      : video
        ? // The button comes when the MP4 does.
          item.attachment.video?.mp4Url ||
          (isStream(item.attachment.url) ? undefined : item.attachment.url)
        : item.attachment.url || pictureOf(item.attachment)?.url;

  return (
    <YetAnotherLightbox
      open={open}
      close={onClose}
      index={current}
      slides={slides}
      plugins={[Captions, Counter, Zoom]}
      carousel={{ finite: true }}
      controller={{ closeOnPullDown: true }}
      on={{ view: ({ index: shown }) => shown !== current && onIndexChange(shown) }}
      labels={{
        Lightbox: t("media.viewer"),
        Close: t("actions.close"),
        Previous: t("media.previous"),
        Next: t("media.next"),
      }}
      styles={{
        root: {
          "--yarl__counter_color": "#fff",
          "--yarl__counter_filter": "none",
          "--yarl__slide_captions_container_background": "var(--scrim-bottom)",
          "--yarl__slide_captions_container_padding": "2rem 16px 16px",
        },
        container: { backgroundColor: "rgb(0 0 0 / 0.95)" },
        // Over the shade that `controls` draws, as the counter: it darkens the photo, not what stands on it.
        toolbar: { zIndex: 1 },
      }}
      counter={{
        container: {
          // One alone has no place among others.
          className: items.length > 1 ? undefined : "hidden",
          style: { top: 0, fontWeight: 700, zIndex: 1 },
        },
      }}
      captions={{ descriptionTextAlign: "center" }}
      toolbar={{
        buttons: [
          item?.messageId && onShowInChat && (
            <button
              key="show-in-chat"
              type="button"
              aria-label={t("media.showInChat")}
              title={t("media.showInChat")}
              className={round}
              onClick={() => {
                onClose();
                onShowInChat(item.messageId!);
              }}
            >
              <MessageSquareShare className="size-5" />
            </button>
          ),
          // Its place is kept, so that nothing moves when it comes.
          !downloadUrl && video && !item?.once && (
            <span key="save" aria-hidden className={`${round} invisible`}>
              <Download className="size-5" />
            </span>
          ),
          downloadUrl && (
            <a
              key="save"
              href={downloadUrl}
              download={item?.attachment.fileName || true}
              target="_blank"
              rel="noreferrer"
              aria-label={t("media.save")}
              title={t("media.save")}
              className={round}
            >
              <Download className="size-5" />
            </a>
          ),
          <button
            key="close"
            type="button"
            aria-label={t("actions.close")}
            className={round}
            onClick={onClose}
          >
            <X className="size-5" />
          </button>,
        ],
      }}
      // The arrows on wide screens only: on a phone, a swipe.
      className="[&_.yarl\_\_navigation\_next]:hidden [&_.yarl\_\_navigation\_prev]:hidden md:[&_.yarl\_\_navigation\_next]:block md:[&_.yarl\_\_navigation\_prev]:block"
      render={{
        // `Photo` says it.
        iconError: () => null,
        slideContainer: ({ slide, children }) => {
          const entry = items[slides.indexOf(slide as SlideImage)];
          if (!entry || entry.waiting || entry.attachment.kind === media.AssetKind.VIDEO)
            return children;
          return (
            <Photo image={pictureOf(entry.attachment)} mine={entry.mine ?? false}>
              {children}
            </Photo>
          );
        },
        // Drawn after the slide, so that it covers a video whose poster is withheld.
        slideFooter: ({ slide }) => {
          const entry = items[slides.indexOf(slide as SlideImage)];
          return (
            entry?.attachment.kind === media.AssetKind.VIDEO && (
              <OwnBackdrop
                image={pictureOf(entry.attachment)}
                mine={entry.mine ?? false}
                url={(slide as SlideImage).src || undefined}
                checkedClassName="bg-black text-white/80"
              />
            )
          );
        },
        // At the top, clear of a video's controls.
        controls: () =>
          item?.once ? (
            <p className="pointer-events-none absolute inset-x-0 top-0 scrim-top pt-4 pr-20 pb-8 pl-4 text-sm font-bold text-white">
              {item.caption}
            </p>
          ) : (
            <div className="pointer-events-none absolute inset-x-0 top-0 scrim-top pr-32 pb-8 pl-20 text-white">
              <div className="flex h-14 items-center text-xs font-bold">
                {item?.note && <p data-testid="viewer-note">{item.note}</p>}
              </div>
            </div>
          ),
        // A double tap, a pinch or the wheel zooms: the toolbar keeps to saving and closing.
        buttonZoom: () => null,
        iconPrev: () => (
          <span className={round}>
            <ChevronLeft className="size-6" />
          </span>
        ),
        iconNext: () => (
          <span className={round}>
            <ChevronRight className="size-6" />
          </span>
        ),
        slide: ({ slide, offset }) => {
          const entry = items[slides.indexOf(slide as SlideImage)];
          if (entry?.waiting) return entry.waiting;
          return entry?.attachment.kind === media.AssetKind.VIDEO ? (
            <LightboxVideo
              key={entry.key}
              attachment={entry.attachment}
              current={offset === 0}
              onPlaying={entry.onPlaying}
            />
          ) : undefined;
        },
      }}
    />
  );
}

/** A photo's slide: the lightbox draws it, and this hears how that went, by the events of its `<img>`. */
function Photo({
  image,
  mine,
  children,
}: {
  image: common.Image | undefined;
  mine: boolean;
  children?: ReactNode;
}) {
  const { t } = useTranslation("media");
  const photo = useShownPhoto(image, mine);
  if (photo.withheld) return <BeingChecked className="bg-black text-white/80" />;
  return (
    <>
      <div className="contents" onLoadCapture={photo.onShown} onErrorCapture={photo.onFailed}>
        <Fragment key={photo.tries}>{children}</Fragment>
      </div>
      {photo.failed && <ViewerFailed words={t("viewer.photoFailed")} read={photo.read} />}
    </>
  );
}

/** Whether the address is a stream's, which plays but is no file to save. */
const isStream = (url: string): boolean => url.includes(".m3u8");

/** How tall the browser's control bar is at most: a drag that starts there moves its sliders. */
const CONTROLS_PX = 40;
/** What a focused video does itself (seek, volume, play); Escape still closes the lightbox. */
const VIDEO_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Home", "End"]);

/**
 * A video with the browser's controls. Short clips play as MP4; longer ones
 * stream (HLS). As yet-another-react-lightbox's own Video plugin does: it
 * plays only while it is the slide on screen (the lightbox keeps its
 * neighbours mounted), and a drag on its control bar or a key pressed on it
 * is the video's, not a swipe or a step to another slide.
 */
export function LightboxVideo({
  attachment,
  current,
  onPlaying,
}: {
  attachment: media.Attachment;
  /** It is the slide on screen. */
  current: boolean;
  onPlaying?(): void;
}) {
  const { t } = useTranslation("media");
  const element = useRef<HTMLVideoElement>(null);
  const film = useShowing();
  /** How far it was seen, for another try to go on from. */
  const seen = useRef(0);
  const info = attachment.video;
  // A stream has every quality; a video still being processed, or opened from a secret chat, is one file.
  const hlsUrl = info?.hlsUrl || (isStream(attachment.url) ? attachment.url : "");
  const mp4Url = info?.mp4Url || (hlsUrl === attachment.url ? "" : attachment.url);
  const source = useVideoSource({ hlsUrl, mp4Url });

  const failed = useEffectEvent(film.onFailed);
  useEffect(() => {
    if (element.current && source)
      return attachVideo(element.current, source, { onFail: () => failed() });
  }, [source, film.tries]);

  // After the address is set: setting one ends a `play()` from before. A stream gets its own later,
  // when its player has loaded, and starts by `autoPlay`.
  useEffect(() => {
    const video = element.current;
    if (!video || !source) return;
    if (current) void video.play()?.catch(() => {});
    else video.pause();
  }, [current, source, film.tries]);

  return (
    <>
      <video
        ref={element}
        poster={pictureUrl(info?.poster, window.innerWidth) || undefined}
        controls={!film.failed}
        autoPlay={current}
        playsInline
        onLoadedData={({ currentTarget }) => {
          if (film.trying && seen.current > 0) currentTarget.currentTime = seen.current;
          film.onShown();
          onPlaying?.();
        }}
        onTimeUpdate={({ currentTarget }) => {
          if (!film.failed) seen.current = currentTarget.currentTime;
        }}
        className="size-full object-contain"
        onPointerDown={(event) => {
          if (event.currentTarget.getBoundingClientRect().bottom - event.clientY < CONTROLS_PX)
            event.stopPropagation();
        }}
        onKeyDown={(event) => VIDEO_KEYS.has(event.key) && event.stopPropagation()}
      />
      {film.failed && <ViewerFailed words={t("viewer.filmFailed")} read={film.read} />}
    </>
  );
}
