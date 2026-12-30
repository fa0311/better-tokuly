import type { common, media } from "@tokuly/api";
import { offers } from "@tokuly/core/actions";
import { ChevronLeft, ChevronRight, Download, MessageSquareShare, X } from "lucide-react";
import {
  Fragment,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import YetAnotherLightbox, {
  ACTION_CLOSE,
  type ComponentProps,
  createModule,
  LightboxRoot,
  MODULE_NO_SCROLL,
  MODULE_PORTAL,
  type Plugin,
  type SlideImage,
  useEvents,
} from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import { BeingChecked, OwnBackdrop } from "#/components/being-checked";
import { useShownFilm } from "#/components/shown-film";
import { Sheet, SheetClose } from "#/components/ui/sheet";
import { useShownPhoto, ViewerFailed } from "#/components/viewer-failed";
import { cn } from "#/lib/cn";
import { useVideoSource } from "#/lib/hls";
import { motionOff } from "#/lib/motion";
import { isVideo, pictureOf, pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import type { ViewerItem, ViewerProps } from "./viewer";

const round =
  "grid size-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75";

/** The kit's full-screen sheet comes and goes where it stands, not from below: what is in it can be pulled by itself. */
const FADES =
  "transition-opacity duration-200 data-[starting-style]:opacity-0 data-[starting-style]:[transform:none] data-[ending-style]:opacity-0 data-[ending-style]:[transform:none] data-[ending-style]:duration-200";

/** The slides without a portal of their own: the kit's sheet is the layer, holds the page and has the focus. */
const inSheet: Plugin = ({ augment, remove, replace }) => {
  augment((props) => ({
    ...props,
    controller: { ...props.controller, focus: false, closeOnEscape: false },
  }));
  remove(MODULE_NO_SCROLL);
  replace(MODULE_PORTAL, createModule(MODULE_PORTAL, Slides));
};

function Slides({ children, close, className, styles }: ComponentProps) {
  const { subscribe } = useEvents();
  // A pull down.
  const pulled = useEffectEvent(close);
  useEffect(() => subscribe(ACTION_CLOSE, () => pulled()), [subscribe]);
  return (
    <LightboxRoot className={cn("size-full", className)} style={styles.root}>
      {children}
    </LightboxRoot>
  );
}

/** What of the slides is beside a photo. */
const BESIDE = ".yarl__slide, .yarl__slide_wrapper";
/** How far a press may move and still be one: further, it was a drag. */
const PRESS_PX = 8;

/** The address `item` is saved from: the largest picture, a film's MP4, which comes when it is made; a stream is no file. */
function fileOf({ attachment }: ViewerItem): string | undefined {
  if (!isVideo(attachment)) return attachment.url || pictureOf(attachment)?.url || undefined;
  return (
    attachment.video?.mp4Url || (isStream(attachment.url) ? undefined : attachment.url) || undefined
  );
}

/**
 * Photos and films full screen: the kit's `Sheet`, which closes by back, Escape and the cross and gives the focus
 * back, and in it yet-another-react-lightbox: a swipe or the arrow keys move between them, a pull down closes, as a
 * press beside the photo does, and a double tap, a pinch or the wheel enlarges a photo (the Zoom plugin). A film is
 * our own slide (MP4, or HLS where needed). One that does not come says so in its place (`ViewerFailed`).
 */
export function ViewerView({ items, index, onIndexChange, onClose, onShowInChat }: ViewerProps) {
  // `media` holds what is said when the server is away: it is here before that.
  const { t } = useTranslation("media");
  const open = index !== null && items.length > 0;
  // The last one stays up while the viewer fades out.
  const [current, setCurrent] = useState(index ?? 0);
  if (index !== null && index !== current) setCurrent(index);
  const item = items[Math.min(current, Math.max(0, items.length - 1))];
  const popup = useRef<HTMLDivElement>(null);
  const pressed = useRef({ x: 0, y: 0 });

  const slides: SlideImage[] = items.map((entry) => ({
    src: isVideo(entry.attachment)
      ? (entry.attachment.video?.poster?.url ?? "")
      : entry.attachment.url || pictureOf(entry.attachment)?.url || "",
    alt: entry.alt ?? entry.caption ?? "",
    description: entry.once ? undefined : entry.caption,
  }));
  const film = item !== undefined && isVideo(item.attachment);
  const file = item && fileOf(item);
  // Sending it to another app is left to the browser.
  const save =
    item?.said &&
    offers("media", { file: file ?? (film ? "coming" : undefined) }, item.said, {
      surface: "viewer",
      client: "web",
    }).front.find(({ id }) => id === "keep");

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => !next && onClose()}
      fullScreen
      title={t("viewer.title")}
      popupRef={popup}
      // Where the arrow keys are heard.
      initialFocus={() => popup.current?.querySelector<HTMLElement>(".yarl__container") ?? true}
      data-testid="media-viewer"
      className={FADES}
    >
      <div
        className="size-full"
        // Every drag is the slides': one down closes, unless it moves an enlarged photo.
        data-base-ui-swipe-ignore=""
        onPointerDownCapture={({ clientX, clientY }: PointerEvent) => {
          pressed.current = { x: clientX, y: clientY };
        }}
        onClick={({ target, clientX, clientY }: MouseEvent) => {
          const { x, y } = pressed.current;
          if (Math.hypot(clientX - x, clientY - y) > PRESS_PX) return;
          if (target instanceof Element && target.matches(BESIDE)) onClose();
        }}
      >
        <YetAnotherLightbox
          open
          close={onClose}
          index={current}
          slides={slides}
          plugins={[inSheet, Captions, Counter, Zoom]}
          carousel={{ finite: true }}
          // A step by a key or an arrow; a finger moves the slides itself.
          animation={motionOff() ? { navigation: 1, zoom: 1 } : undefined}
          controller={{ closeOnPullDown: true }}
          on={{ view: ({ index: shown }) => shown !== current && onIndexChange(shown) }}
          labels={{
            "Photo gallery": t("viewer.title"),
            Previous: t("viewer.previous"),
            Next: t("viewer.next"),
          }}
          styles={{
            root: {
              "--yarl__counter_color": "#fff",
              "--yarl__counter_filter": "none",
              "--yarl__slide_captions_container_background": "var(--scrim-bottom)",
              "--yarl__slide_captions_container_padding":
                "2rem 16px max(env(safe-area-inset-bottom), 16px)",
              "--yarl__toolbar_padding": "calc(env(safe-area-inset-top) + 8px) 8px 8px",
            },
            // Over the shade that `controls` draws, as the counter: it darkens the photo, not what stands on it.
            toolbar: { zIndex: 1 },
          }}
          counter={{
            container: {
              // One alone has no place among others.
              className: items.length > 1 ? undefined : "hidden",
              style: { top: "env(safe-area-inset-top)", fontWeight: 700, zIndex: 1 },
            },
          }}
          captions={{ descriptionTextAlign: "center" }}
          toolbar={{
            buttons: [
              item?.messageId && onShowInChat && (
                <button
                  key="show-in-chat"
                  type="button"
                  aria-label={t("chat:media.showInChat")}
                  title={t("chat:media.showInChat")}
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
              save && !file && (
                <span key="save" aria-hidden className={`${round} invisible`}>
                  <Download className="size-5" />
                </span>
              ),
              save && file && (
                <a
                  key="save"
                  href={file}
                  download={item?.attachment.fileName || true}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t(save.label)}
                  title={t(save.label)}
                  className={round}
                >
                  <Download className="size-5" />
                </a>
              ),
              <SheetClose key="close" aria-label={t("common:actions.close")} className={round}>
                <X className="size-5" />
              </SheetClose>,
            ],
          }}
          // The arrows on wide screens only, and only where they lead on: on a phone, a swipe.
          className="[&_.yarl\_\_navigation\_next]:hidden [&_.yarl\_\_navigation\_prev]:hidden sm:[&_.yarl\_\_navigation\_next]:block sm:[&_.yarl\_\_navigation\_prev]:block [&_.yarl\_\_button:disabled]:opacity-0 [&_img]:[-webkit-touch-callout:default]"
          render={{
            // `Photo` says it.
            iconError: () => null,
            slideContainer: ({ slide, children }) => {
              const entry = items[slides.indexOf(slide as SlideImage)];
              if (!entry || entry.waiting || isVideo(entry.attachment)) return children;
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
                entry &&
                isVideo(entry.attachment) && (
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
                <p className="pointer-events-none absolute inset-x-0 top-0 scrim-top pt-[calc(env(safe-area-inset-top)+1rem)] pr-20 pb-8 pl-4 text-sm font-bold text-white">
                  {item.caption}
                </p>
              ) : (
                <div className="pointer-events-none absolute inset-x-0 top-0 scrim-top pt-[env(safe-area-inset-top)] pr-32 pb-8 pl-20 text-white">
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
              return entry && isVideo(entry.attachment) ? (
                <ViewerFilm
                  key={entry.key}
                  attachment={entry.attachment}
                  current={offset === 0}
                  onPlaying={entry.onPlaying}
                />
              ) : undefined;
            },
          }}
        />
      </div>
    </Sheet>
  );
}

/** A photo's slide: the library draws it, and this hears how that went, by the events of its `<img>`. */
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
/** What a focused video does itself (seek, volume, play); Escape still closes the viewer. */
const VIDEO_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Home", "End"]);

/**
 * A video with the browser's controls. Short clips play as MP4; longer ones
 * stream (HLS). As yet-another-react-lightbox's own Video plugin does: it
 * plays only while it is the slide on screen (its neighbours stay mounted), and a
 * drag on its control bar or a key pressed on it is the video's, not a swipe or a
 * step to another slide.
 */
export function ViewerFilm({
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
  const info = attachment.video;
  // A stream has every quality; a video still being processed, or opened from a secret chat, is one file.
  const hlsUrl = info?.hlsUrl || (isStream(attachment.url) ? attachment.url : "");
  const mp4Url = info?.mp4Url || (hlsUrl === attachment.url ? "" : attachment.url);
  const source = useVideoSource({ hlsUrl, mp4Url });
  const film = useShownFilm(element, source);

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
        {...film.heard}
        onLoadedData={(event) => {
          film.heard.onLoadedData(event);
          onPlaying?.();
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
