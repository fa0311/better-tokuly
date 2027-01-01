import type { common, media, video } from "@tokuly/api";
import { chapterAt, initialSubtitleTrack } from "@tokuly/core/video/player";
import {
  Captions,
  CaptionsOff,
  FastForward,
  Lock,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RectangleHorizontal,
  Rewind,
  RotateCcw,
  Settings,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { MediaController as MediaControllerElement } from "media-chrome";
import {
  MediaController,
  MediaFullscreenButton,
  MediaMuteButton,
  MediaPipButton,
  MediaPlayButton,
  MediaPreviewChapterDisplay,
  MediaPreviewThumbnail,
  MediaPreviewTimeDisplay,
  MediaTimeDisplay,
  MediaTimeRange,
  MediaVolumeRange,
} from "media-chrome/react";
import {
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type Ref,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { PlainButton } from "#/components/ui/plain-button";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/cn";
import { useHotkeys } from "#/lib/hotkeys";
import { useTranslation } from "#/lib/use-translation";
import { speakAppLanguage } from "./chrome-language";
import { type CueNode, cuePlainText } from "./cue-rich-text";
import { type ReadAgain, useMediaEngine } from "./engine";
import { scriptUrl } from "./media-url";
import { PlayerSettings } from "./settings-menu";
import {
  PLAYER_KEYS,
  PLAYER_POSITION_KEYS,
  type PlayerCommand,
  playerIgnoresKey,
  stepRate,
} from "./shortcuts";
import { cueNodes, loadTextTrack } from "./text-track";

/** What other code can ask of a mounted player (through its `ref`). */
export interface PlayerHandle {
  currentTime(): number;
  duration(): number;
  paused(): boolean;
  play(): Promise<void>;
  pause(): void;
  seek(seconds: number): void;
  setRate(rate: number): void;
  /** The `<video>` itself, for drawing a frame to a canvas. */
  element(): HTMLVideoElement | null;
}

/** The parts of a processed upload the player reads. */
export type PlayerSource = Pick<
  media.VideoInfo,
  "hlsUrl" | "mp4Url" | "storyboardUrl" | "durationSeconds"
> & { poster?: Pick<common.Image, "url"> };
export type PlayerChapter = Pick<video.Chapter, "startSeconds" | "title">;
export type PlayerSubtitles = Pick<
  video.SubtitleTrack,
  "id" | "language" | "label" | "url" | "isDefault"
>;

export interface VideoPlayerProps {
  /** The processed upload: streams, poster, seek-preview track. */
  source: PlayerSource;
  /** For "try again" after a failure; a changed answer also has to arrive as `source`. */
  readAgain: ReadAgain;
  /** Shown over the picture in fullscreen. */
  title?: string;
  chapters?: PlayerChapter[];
  subtitles?: PlayerSubtitles[];
  /** Where to start, in seconds (a resume position or a `?t=` link). */
  startAt?: number;
  autoPlay?: boolean;
  /**
   * Take the page's keyboard shortcuts (space, k, j, l, arrows, f, m, digits…).
   * One player per page should have them.
   */
  shortcuts?: boolean;
  theatre?: boolean;
  /** Given, the player offers a theatre-mode button (and the `t` key). */
  onTheatreChange?(theatre: boolean): void;
  /**
   * Someone else drives playback (a watch party's host): play, pause, seek
   * and speed are disabled and this text says why, also in the browser's own
   * window (picture-in-picture) and for a keyboard's media keys. Volume,
   * quality, captions, fullscreen and picture-in-picture stay with the viewer.
   */
  lockedReason?: string;
  ref?: Ref<PlayerHandle>;
  onPlay?(): void;
  onPause?(): void;
  /** A seek finished at this position. */
  onSeeked?(seconds: number): void;
  onEnded?(): void;
  onRateChange?(rate: number): void;
  /** Playback stalled for data, or resumed. */
  onWaiting?(waiting: boolean): void;
  /** Stands over the top of the picture, and comes and goes with the controls. */
  header?: ReactNode;
  /** Replaces the default "watch again" once playback has ended. */
  endScreen?: ReactNode;
  className?: string;
}

/** media-chrome's buttons, drawn like ours: round, white, a soft highlight. */
const CHROME_BUTTON = "grid size-10 shrink-0 place-items-center rounded-full p-0";

const CAPTIONS_KEY = "tokuly.player.captions";
/** Controls fade this long after the last movement while playing. */
const IDLE_MS = 2800;
const DOUBLE_TAP_MS = 320;

function storedCaptions(): string | null {
  try {
    return window.localStorage.getItem(CAPTIONS_KEY);
  } catch {
    return null;
  }
}

/** What a browser offers in its window over other pages, on a lock screen and by a keyboard's media keys. */
const BROWSER_CONTROLS = [
  "play",
  "pause",
  "stop",
  "seekto",
  "seekbackward",
  "seekforward",
] as const satisfies MediaSessionAction[];

/**
 * The video player: adaptive HLS with its own controls — play and pause, a
 * scrub bar with chapter marks and frame previews, volume, speed, quality,
 * subtitles, picture-in-picture, fullscreen and theatre mode — driven by the
 * mouse, the keyboard, or a thumb (tap for the controls, double-tap the
 * sides to jump ten seconds).
 */
export function VideoPlayer({
  source,
  readAgain,
  title,
  chapters = [],
  subtitles = [],
  startAt = 0,
  autoPlay = false,
  shortcuts = false,
  theatre = false,
  onTheatreChange,
  lockedReason,
  ref,
  onPlay,
  onPause,
  onSeeked,
  onEnded,
  onRateChange,
  onWaiting,
  header,
  endScreen,
  className,
}: VideoPlayerProps) {
  const { t, i18n } = useTranslation("video");
  speakAppLanguage(i18n);
  const container = useRef<MediaControllerElement>(null);
  const element = useRef<HTMLVideoElement>(null);
  const [state, controls] = useMediaEngine(element, source, readAgain, { startAt, autoPlay });
  const locked = Boolean(lockedReason);

  const [active, setActive] = useState(true);
  const [scrubbing, setScrubbing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [trackId, setTrackId] = useState<string | null>(() =>
    initialSubtitleTrack(subtitles, storedCaptions(), i18n.language),
  );
  const [flash, setFlash] = useState<{ id: number; text: string; side?: "left" | "right" } | null>(
    null,
  );
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastTap = useRef<{ at: number; zone: "left" | "center" | "right" } | null>(null);

  useImperativeHandle(ref, () => ({
    currentTime: () => element.current?.currentTime ?? 0,
    duration: () =>
      element.current && Number.isFinite(element.current.duration)
        ? element.current.duration
        : source.durationSeconds,
    paused: () => element.current?.paused ?? true,
    play: controls.play,
    pause: controls.pause,
    seek: controls.seek,
    setRate: controls.setRate,
    element: () => element.current,
  }));

  const wake = () => {
    setActive(true);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setActive(false), IDLE_MS);
  };
  useEffect(() => () => clearTimeout(idleTimer.current), []);

  const announce = (text: string, side?: "left" | "right") =>
    setFlash({ id: Date.now(), text, side });
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 700);
    return () => clearTimeout(timer);
  }, [flash]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === container.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // The browser's own controls ask the page before they touch the video.
  useEffect(() => {
    if (!lockedReason || !("mediaSession" in navigator)) return;
    for (const action of BROWSER_CONTROLS)
      navigator.mediaSession.setActionHandler(action, () => announce(lockedReason));
    return () => {
      for (const action of BROWSER_CONTROLS) navigator.mediaSession.setActionHandler(action, null);
    };
  }, [lockedReason]);

  // Chapters as the video's chapters track: media-chrome marks them on the seek bar and names
  // the one under the pointer. A track cannot be removed, so an old one is switched off.
  useEffect(() => {
    const media = element.current;
    if (!media || chapters.length === 0) return;
    const track = media.addTextTrack("chapters", "chapters");
    chapters.forEach((entry, index) => {
      const end = chapters[index + 1]?.startSeconds ?? source.durationSeconds;
      if (end > entry.startSeconds) track.addCue(new VTTCue(entry.startSeconds, end, entry.title));
    });
    track.mode = "hidden";
    return () => {
      track.mode = "disabled";
    };
  }, [chapters, source.durationSeconds]);

  const toggleFullscreen = () => {
    const box = container.current;
    const media = element.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (box?.requestFullscreen) void box.requestFullscreen().catch(() => {});
    // iPhones only let the video element itself go fullscreen.
    else media?.webkitEnterFullscreen?.();
  };
  const pipSupported = typeof document !== "undefined" && document.pictureInPictureEnabled;
  const togglePip = () => {
    if (document.pictureInPictureElement) void document.exitPictureInPicture().catch(() => {});
    else void element.current?.requestPictureInPicture().catch(() => {});
  };

  const selectTrack = (id: string | null) => {
    setTrackId(id);
    try {
      window.localStorage.setItem(
        CAPTIONS_KEY,
        id ? (subtitles.find((track) => track.id === id)?.language ?? "") : "off",
      );
    } catch {
      // Private mode: the choice lasts for this page.
    }
  };
  const toggleCaptions = () => {
    if (subtitles.length === 0) return;
    if (trackId) selectTrack(null);
    else
      selectTrack(
        (
          subtitles.find((track) => track.language === storedCaptions()) ??
          subtitles.find((track) => track.isDefault) ??
          subtitles[0]
        )?.id ?? null,
      );
  };

  const run = (command: PlayerCommand) => {
    const transport =
      command.type === "toggle" ||
      command.type === "seekBy" ||
      command.type === "seekToFraction" ||
      command.type === "rateBy";
    if (transport && locked) {
      announce(lockedReason ?? "");
      return;
    }
    switch (command.type) {
      case "toggle":
        controls.toggle();
        break;
      case "seekBy":
        controls.seekBy(command.seconds);
        announce(
          t(command.seconds < 0 ? "player.back" : "player.forward", {
            seconds: Math.abs(command.seconds),
          }),
          command.seconds < 0 ? "left" : "right",
        );
        break;
      case "seekToFraction":
        controls.seek(state.duration * command.fraction);
        break;
      case "volumeBy": {
        const next =
          Math.round(
            Math.min(1, Math.max(0, (state.muted ? 0 : state.volume) + command.delta)) * 100,
          ) / 100;
        controls.setVolume(next);
        announce(t("player.volumeAt", { percent: Math.round(next * 100) }));
        break;
      }
      case "mute":
        controls.setMuted(!state.muted);
        announce(state.muted ? t("player.unmuted") : t("player.muted"));
        break;
      case "fullscreen":
        toggleFullscreen();
        break;
      case "theatre":
        onTheatreChange?.(!theatre);
        break;
      case "captions":
        toggleCaptions();
        break;
      case "pip":
        if (pipSupported) togglePip();
        break;
      case "rateBy": {
        const next = stepRate(state.rate, command.delta);
        controls.setRate(next);
        announce(`${next}×`);
        break;
      }
    }
    wake();
  };

  // The page's keys belong to the player while it is on screen.
  const playerKeys = {
    enabled: shortcuts,
    ignoreEventWhen: playerIgnoresKey,
    preventDefault: true,
  };
  useHotkeys(
    Object.keys(PLAYER_KEYS),
    (_event, { hotkey }) => {
      const command = PLAYER_KEYS[hotkey];
      if (command) run(command);
    },
    { ...playerKeys, useKey: true, ignoreModifiers: true },
  );
  useHotkeys(
    Object.keys(PLAYER_POSITION_KEYS),
    (_event, { hotkey }) => {
      const command = PLAYER_POSITION_KEYS[hotkey];
      if (command) run(command);
    },
    { ...playerKeys, ignoreModifiers: true },
  );

  const visible = !state.started || state.paused || state.ended || active || scrubbing || menuOpen;
  const zoneOf = (event: { clientX: number }): "left" | "center" | "right" => {
    const box = container.current?.getBoundingClientRect();
    if (!box) return "center";
    const x = (event.clientX - box.left) / box.width;
    return x < 0.35 ? "left" : x > 0.65 ? "right" : "center";
  };
  const onSurfaceClick = (event: MouseEvent) => {
    // Fingers are handled on pointer-up (taps and double-taps mean other things).
    if ((event.nativeEvent as PointerEvent).pointerType === "touch") return;
    run({ type: "toggle" });
  };
  const onSurfaceTouch = (event: ReactPointerEvent) => {
    if (event.pointerType !== "touch") return;
    const now = Date.now();
    const zone = zoneOf(event);
    const previous = lastTap.current;
    lastTap.current = { at: now, zone };
    if (previous && now - previous.at < DOUBLE_TAP_MS && previous.zone === zone) {
      // Double-tap: the sides jump, the middle plays or pauses. Further taps keep jumping.
      run(
        zone === "center"
          ? { type: "toggle" }
          : { type: "seekBy", seconds: zone === "left" ? -10 : 10 },
      );
      return;
    }
    if (visible && !state.paused) {
      clearTimeout(idleTimer.current);
      setActive(false);
    } else wake();
  };

  const chapter = chapterAt(chapters, state.time);
  const track = subtitles.find((candidate) => candidate.id === trackId);

  return (
    // media-chrome's controller: the controls below read and drive the video through it. Our own
    // keys, taps and autohide stay in charge (`noHotkeys`, `gesturesDisabled`, `autohide="-1"`).
    <MediaController
      ref={container}
      noHotkeys
      gesturesDisabled
      autohide="-1"
      role="group"
      aria-label={title ? t("player.labelFor", { title }) : t("player.label")}
      data-testid="video-player"
      data-state={
        state.failed
          ? "failed"
          : state.ended
            ? "ended"
            : state.paused
              ? "paused"
              : state.waiting
                ? "buffering"
                : "playing"
      }
      className={cn(
        "@container relative isolate block overflow-hidden bg-black text-white select-none [--media-background-color:black] [--media-control-background:transparent] [--media-control-hover-background:rgb(255_255_255/0.15)] [--media-preview-background:rgb(0_0_0/0.55)] [--media-primary-color:white] [--media-range-bar-color:var(--color-brand)] [--media-range-track-height:4px] [--media-preview-thumbnail-border:2px_solid_white] [--media-preview-thumbnail-border-radius:8px_8px_0_0] [--media-preview-border-radius:8px] [--media-font-family:inherit]",
        fullscreen ? "h-full w-full" : "aspect-video w-full",
        !visible && "cursor-none",
        className,
      )}
      onPointerMove={(event) => event.pointerType === "mouse" && wake()}
      onFocus={wake}
    >
      {/* Its tracks (subtitles, seek previews) are fetched as `crossorigin` says: without it the
          browser refuses those of another host. `anonymous` sends no cookies to that host. */}
      <video
        slot="media"
        crossOrigin="anonymous"
        ref={element}
        playsInline
        preload="metadata"
        poster={source.poster?.url || undefined}
        className="absolute inset-0 size-full object-contain"
        onPlay={onPlay}
        onPause={onPause}
        onSeeked={(event) => onSeeked?.(event.currentTarget.currentTime)}
        onEnded={onEnded}
        onRateChange={(event) => onRateChange?.(event.currentTarget.playbackRate)}
        onWaiting={() => onWaiting?.(true)}
        onPlaying={() => onWaiting?.(false)}
      >
        {/* Frame previews over the seek bar: media-chrome reads `sprite#xywh=…` cues of this track. */}
        {source.storyboardUrl && (
          <track kind="metadata" label="thumbnails" src={scriptUrl(source.storyboardUrl)} default />
        )}
      </video>

      {/* The surface under the controls: click or tap the picture itself. With the menu open it is
          not there to press: that press closes the menu and means nothing else. */}
      <div
        className={cn("absolute inset-0", menuOpen && "pointer-events-none")}
        onClick={onSurfaceClick}
        onDoubleClick={(event) =>
          (event.nativeEvent as PointerEvent).pointerType !== "touch" && toggleFullscreen()
        }
        onPointerUp={onSurfaceTouch}
      />

      {track && <CaptionLayer media={element} track={track} raised={visible} />}

      {state.waiting && !state.paused && !state.failed && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <Spinner className="size-12" />
        </div>
      )}

      {flash && (
        <div
          key={flash.id}
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1/2 flex -translate-y-1/2 animate-fade-in items-center gap-1.5 rounded-full bg-black/65 px-4 py-2 text-sm font-black",
            flash.side === "left"
              ? "left-[12%]"
              : flash.side === "right"
                ? "right-[12%]"
                : "left-1/2 -translate-x-1/2",
          )}
        >
          {flash.side === "left" && <Rewind className="size-4 fill-current" />}
          {flash.text}
          {flash.side === "right" && <FastForward className="size-4 fill-current" />}
        </div>
      )}

      {!state.started && !state.failed && !locked && (
        <button
          type="button"
          aria-label={t("player.play")}
          className="pressable sticker absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand text-on-brand"
          onClick={() => controls.toggle()}
        >
          {/* Started by itself, it waits for the stream; a browser that refuses leaves it to a press. */}
          {autoPlay && !state.ready ? (
            <Spinner className="size-7" />
          ) : (
            <Play className="size-7 translate-x-0.5 fill-current" />
          )}
        </button>
      )}

      {lockedReason && (
        <p
          className={cn(
            "pointer-events-none absolute top-3 left-3 flex max-w-[80%] items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold transition-opacity",
            visible ? "opacity-100" : "opacity-0",
          )}
        >
          <Lock className="size-3.5 shrink-0" />
          <span className="truncate">{lockedReason}</span>
        </p>
      )}
      {fullscreen && title && !header && !lockedReason && (
        <p
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 truncate scrim-top px-5 pt-4 pb-8 text-lg font-black transition-opacity",
            visible ? "opacity-100" : "opacity-0",
          )}
        >
          {title}
        </p>
      )}

      {state.failed && (
        <div
          role="alert"
          // Clear of the bar under it, as below.
          className="absolute inset-0 grid place-items-center bg-black/80 px-6 pt-2 pb-18 text-center"
        >
          <div>
            <p className="font-black">{t("player.failed")}</p>
            <PlainButton
              className="pressable mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-[#17122b]"
              sending={state.retrying}
              onClick={controls.retry}
            >
              {state.retrying ? <Spinner className="size-4" /> : <RotateCcw className="size-4" />}
              {t("player.retry")}
            </PlainButton>
          </div>
        </div>
      )}

      {state.ended && !state.failed && (
        // What it holds stays clear of the bar under it: a scrubber 24 px high and buttons of 44.
        <div className="absolute inset-0 grid place-items-center bg-black/70 px-4 pt-2 pb-18">
          {endScreen ??
            (!locked && (
              <button
                type="button"
                className="pressable inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-black text-[#17122b]"
                onClick={() => controls.toggle()}
              >
                <RotateCcw className="size-5" />
                {t("player.replay")}
              </button>
            ))}
        </div>
      )}

      {header && (
        <div
          className={cn(
            "absolute inset-x-0 top-0 transition-opacity duration-200",
            visible ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          {header}
        </div>
      )}

      <div
        data-testid="player-controls"
        className={cn(
          // The fade above the controls takes no press from what it lies over.
          "pointer-events-none absolute inset-x-0 bottom-0 scrim-bottom px-2 pt-8 pb-1 transition-opacity duration-200 sm:px-3",
          visible ? "opacity-100 *:pointer-events-auto" : "opacity-0",
        )}
      >
        <MediaTimeRange
          // `disabled` is an attribute of media-chrome's ranges that its React types leave out.
          {...{ disabled: locked, "data-player-scrubber": "" }}
          className="block h-6 w-full px-1"
          onPointerDown={() => setScrubbing(true)}
          onPointerUp={() => setScrubbing(false)}
          onPointerCancel={() => setScrubbing(false)}
        >
          <MediaPreviewThumbnail slot="preview" />
          <MediaPreviewChapterDisplay slot="preview" className="px-2 py-0.5 text-xs font-bold" />
          <MediaPreviewTimeDisplay slot="preview" className="px-2 py-0.5 text-xs font-bold" />
        </MediaTimeRange>
        <div className="flex h-11 items-center gap-0.5">
          <MediaPlayButton disabled={locked} className={CHROME_BUTTON}>
            {state.ended ? (
              <RotateCcw slot="play" className="size-5" />
            ) : (
              <Play slot="play" className="size-5 fill-current" />
            )}
            <Pause slot="pause" className="size-5 fill-current" />
          </MediaPlayButton>
          <MediaMuteButton className={CHROME_BUTTON}>
            <VolumeX slot="off" className="size-5" />
            <Volume1 slot="low" className="size-5" />
            <Volume1 slot="medium" className="size-5" />
            <Volume2 slot="high" className="size-5" />
          </MediaMuteButton>
          <MediaVolumeRange className="mr-1 h-6 w-20 [--media-range-track-height:3px] @max-xl:hidden" />
          <p className="flex min-w-0 items-center truncate px-1.5 text-xs font-bold tabular-nums sm:text-sm">
            <MediaTimeDisplay showDuration className="p-0 [--media-control-padding:0]" />
            {chapter && <span className="truncate"> · {chapter.title}</span>}
          </p>
          <span className="flex-1" />
          {subtitles.length > 0 && (
            <ControlButton
              label={trackId ? t("player.captionsOff") : t("player.captionsOn")}
              pressed={Boolean(trackId)}
              onClick={toggleCaptions}
            >
              {trackId ? <Captions className="size-5" /> : <CaptionsOff className="size-5" />}
            </ControlButton>
          )}
          <PlayerSettings
            open={menuOpen}
            onOpenChange={setMenuOpen}
            container={fullscreen ? container : undefined}
            trigger={
              <ControlButton label={t("player.settings")}>
                <Settings className={cn("size-5 transition-transform", menuOpen && "rotate-45")} />
              </ControlButton>
            }
            state={state}
            subtitles={subtitles}
            trackId={trackId}
            rateLocked={locked}
            onRate={controls.setRate}
            onLevel={controls.setLevel}
            onTrack={selectTrack}
          />
          {pipSupported && (
            <MediaPipButton className={cn(CHROME_BUTTON, "@max-md:hidden")}>
              <PictureInPicture2 slot="enter" className="size-5" />
              <PictureInPicture2 slot="exit" className="size-5" />
            </MediaPipButton>
          )}
          {onTheatreChange && !fullscreen && (
            <ControlButton
              label={theatre ? t("player.theatreOff") : t("player.theatreOn")}
              pressed={theatre}
              className="max-lg:hidden"
              onClick={() => onTheatreChange(!theatre)}
            >
              <RectangleHorizontal className="size-5" />
            </ControlButton>
          )}
          <MediaFullscreenButton className={CHROME_BUTTON}>
            <Maximize slot="enter" className="size-5" />
            <Minimize slot="exit" className="size-5" />
          </MediaFullscreenButton>
        </div>
      </div>
    </MediaController>
  );
}

/** A button of the control bar; as a menu's trigger it takes the menu's props and ref too. */
function ControlButton({
  label,
  pressed,
  expanded,
  className,
  children,
  ...button
}: {
  label: string;
  pressed?: boolean;
  expanded?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"button">, "children" | "className">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      {...button}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/15 disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Loads a subtitle track and shows the cue of the moment, in step with the picture. */
function CaptionLayer({
  media,
  track,
  raised,
}: {
  media: RefObject<HTMLVideoElement | null>;
  track: PlayerSubtitles;
  raised: boolean;
}) {
  const [nodes, setNodes] = useState<CueNode[]>([]);

  useEffect(() => {
    const video = media.current;
    if (!video) return;
    const { loaded, release } = loadTextTrack(video, scriptUrl(track.url));
    let cues: TextTrack | undefined;
    const show = () =>
      setNodes(
        Array.from(cues?.activeCues ?? [], cueNodes).flatMap((cue, index) =>
          index === 0 ? cue : ["\n", ...cue],
        ),
      );
    loaded.then(
      (loadedTrack) => {
        cues = loadedTrack;
        cues.addEventListener("cuechange", show);
        show();
      },
      () => {
        // No captions: the video plays on without them.
      },
    );
    return () => {
      cues?.removeEventListener("cuechange", show);
      release();
      setNodes([]);
    };
  }, [media, track.url]);

  if (!cuePlainText(nodes).trim()) return null;
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-0 flex justify-center px-4 transition-[bottom] duration-200",
        raised ? "bottom-20" : "bottom-6",
      )}
    >
      <p
        lang={track.language}
        data-testid="player-captions"
        className="max-w-[90%] rounded-lg bg-black/75 px-3 py-1 text-center text-[clamp(0.875rem,2.4cqw,1.5rem)] leading-snug font-bold whitespace-pre-line [&_b]:font-black"
      >
        <CueNodes nodes={nodes} />
      </p>
    </div>
  );
}

/** A cue's rich text drawn: only the elements the allowlist parser produces. */
function CueNodes({ nodes }: { nodes: CueNode[] }): ReactNode {
  return nodes.map((node, index) => {
    if (typeof node === "string") return node;
    const Tag = node.tag;
    return (
      <Tag
        key={index}
        className={node.classes.length > 0 ? node.classes.join(" ") : undefined}
        lang={node.lang}
        data-voice={node.voice}
      >
        <CueNodes nodes={node.children} />
      </Tag>
    );
  });
}
