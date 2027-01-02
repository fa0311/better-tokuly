import { Link } from "@tanstack/react-router";
import { shorts } from "@tokuly/api";
import { imageUrl, reasonOf, type SlideLoad, soundTitle } from "@tokuly/core/shorts";
import type { TFunction } from "i18next";
import { Heart, Music2, Play, Shuffle, Volume2 } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";
import { type NameOf, UserFace, UserLink, UserName, useNameOf } from "#/components/identity";
import { SoundLink } from "#/components/named-links";
import { Spinner } from "#/components/ui/spinner";
import { EmojiText } from "#/features/emoji";
import { SubscribeButton } from "#/features/video";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useShortLike } from "../actions";
import { Caption } from "../caption";
import type { FeedEntry } from "../lists";
import { useSurfaceGestures } from "./gestures";
import { ActionRail } from "./rail";
import { SlideVideo, type SlideVideoHandle } from "./slide-video";
import { type ShortVideoState, setFeedMuted, useFeedSound } from "./use-short-video";

/** The actions of a short (`ActionRail`), and the grid they stand in, in rem: a button with its count, and the gaps. */
const ACTIONS = 5;
const ROW = 3.875;
const ROW_GAP = 0.75;
const COLUMN = 3;
const COLUMN_GAP = 0.375;

/**
 * That grid, for the classes of the rail. Its rows are as many as fit under the bar, and browsers do not agree on
 * how wide that makes it: Firefox keeps room for a column per action, which the words beside them then lack. So
 * the width is said, by the same height: one column, and another wherever fewer rows need one more.
 */
const ACTION_GRID = (() => {
  const height = "(100cqh - var(--under-bar) - 1.25rem)";
  const needed = (rows: number) => Math.ceil(ACTIONS / rows);
  const more = Array.from({ length: ACTIONS - 1 }, (_, at) => at + 1)
    .map((rows) => ({ rows, columns: needed(rows) - needed(rows + 1) }))
    .filter(({ columns }) => columns > 0)
    .map(({ rows, columns }) => {
      const fits = (rows + 1) * (ROW + ROW_GAP) - ROW_GAP;
      return `clamp(0px, (${fits}rem - ${height}) * 1000, ${columns * (COLUMN + COLUMN_GAP)}rem)`;
    });
  return {
    "--row": `${ROW}rem`,
    "--row-gap": `${ROW_GAP}rem`,
    "--column": `${COLUMN}rem`,
    "--column-gap": `${COLUMN_GAP}rem`,
    "--columns": `calc(${[`${COLUMN}rem`, ...more].join(" + ")})`,
  } as CSSProperties;
})();

/** The line above the channel saying why the short is here. */
function reasonText(entry: FeedEntry, t: TFunction<"shorts">, nameOf: NameOf): string {
  const reason = reasonOf(entry);
  if (!reason) return "";
  if ("hashtag" in reason) return `#${reason.hashtag}`;
  return reason.key === "friend"
    ? t("reason.friend", { name: nameOf(reason) })
    : t(`reason.${reason.key}`);
}

/**
 * One short of the swipe feed, filling its slide: the video (for the short
 * on screen and the next one), the cover underneath, and on top the
 * creator, the caption, the sound and the actions. Tap pauses, a double tap
 * likes, holding plays at double speed.
 */
export function ShortSlide({
  slide,
  entry,
  load,
  source,
}: {
  /** Its key in the feed. */
  slide: string;
  entry: FeedEntry;
  load: Exclude<SlideLoad, "empty">;
  source: shorts.PlaybackSource;
}) {
  const { t } = useTranslation("shorts");
  const { short } = entry;
  const active = load === "playing";
  const video = useRef<SlideVideoHandle>(null);
  const progress = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<ShortVideoState>({
    paused: false,
    waiting: true,
    failed: false,
  });
  const [fast, setFast] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const heartId = useRef(0);
  const blocked = useFeedSound((sound) => sound.blocked);
  const like = useShortLike(short);
  const channel = short.channel;
  const own = short.viewer?.isOwner ?? false;

  const gestures = useSurfaceGestures({
    onTap: () => {
      if (!active) return;
      // The first tap on a page that started silent is for the sound.
      if (blocked) setFeedMuted(false);
      else video.current?.toggle();
    },
    onDoubleTap: (x, y) => {
      if (!active) return;
      if (like.enabled) like.like();
      const id = ++heartId.current;
      setHearts((current) => [...current, { id, x, y }]);
      setTimeout(() => setHearts((current) => current.filter((heart) => heart.id !== id)), 800);
    },
    onHoldStart: () => {
      if (!active || state.paused) return;
      video.current?.setFast(true);
      setFast(true);
    },
    onHoldEnd: () => {
      video.current?.setFast(false);
      setFast(false);
    },
  });

  const cover = imageUrl(short.cover, 400);
  const nameOf = useNameOf();
  const reason = reasonText(entry, t, nameOf);
  const playState = !active
    ? "idle"
    : state.failed
      ? "failed"
      : state.paused
        ? "paused"
        : state.waiting
          ? "loading"
          : "playing";

  return (
    <article
      data-testid="short-slide"
      data-short-id={short.shortId}
      data-state={playState}
      aria-label={t("slide.label", { name: nameOf({ channel }) })}
      className="relative size-full overflow-hidden bg-black text-white"
      style={short.cover?.dominantColor ? { background: short.cover.dominantColor } : undefined}
    >
      {cover && (
        <img
          src={cover}
          alt=""
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {load !== "cover" && (
        <SlideVideo
          ref={video}
          short={short}
          active={active}
          source={source}
          progress={progress}
          onState={setState}
        />
      )}

      {/* The surface under everything else: tap, double tap, hold. Vertical drags stay the scroller's. */}
      <button
        type="button"
        data-surface
        aria-label={state.paused ? t("player.play") : t("player.pause")}
        className="absolute inset-0 cursor-default touch-pan-y select-none outline-none [-webkit-touch-callout:none]"
        {...gestures}
        // From the keyboard there is no pointer: Enter and Space pause.
        onClick={(event) => event.detail === 0 && active && video.current?.toggle()}
        onContextMenu={(event) => event.preventDefault()}
      />

      {active && state.paused && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="grid size-20 animate-pop-in place-items-center rounded-full bg-black/55">
            <Play className="size-10 translate-x-0.5 fill-white" aria-hidden />
          </span>
        </span>
      )}
      {active && state.waiting && !state.paused && !state.failed && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <Spinner className="size-9 text-white/80" />
        </span>
      )}
      {active && state.failed && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center px-10 text-center">
          <span className="rounded-2xl bg-black/55 px-4 py-2 font-black">{t("player.failed")}</span>
        </span>
      )}
      {fast && (
        <span className="pointer-events-none absolute inset-x-0 top-[var(--under-bar)] flex justify-center">
          <span className="rounded-full bg-black/55 px-3 py-1 text-sm font-black">
            {t("player.fast")}
          </span>
        </span>
      )}
      {active && blocked && (
        <span className="pointer-events-none absolute inset-x-0 top-[var(--under-bar)] flex justify-center">
          <span className="flex animate-pop-in items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-black text-[#17122b]">
            <Volume2 className="size-4" aria-hidden />
            {t("player.tapForSound")}
          </span>
        </span>
      )}
      {hearts.map((heart) => (
        <Heart
          key={heart.id}
          aria-hidden
          data-testid="like-burst"
          className="pointer-events-none absolute size-24 -translate-x-1/2 -translate-y-1/2 on-media animate-pop-in fill-current text-pink drop-shadow-lg"
          style={{ left: heart.x, top: heart.y }}
        />
      ))}

      {/* Under the bar, at every size: the words, which scroll where they do not fit, and the actions, in as many
          columns as they need. The shade is as high as the words; the buttons have grounds of their own. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[var(--under-bar)] bottom-0 flex items-end"
        style={ACTION_GRID}
      >
        <div className="relative isolate flex max-h-full min-w-0 flex-1 flex-col ps-3 pe-2 pb-5 before:absolute before:start-0 before:-top-8 before:bottom-0 before:-z-10 before:w-[100cqw] before:scrim-bottom">
          <div className="scrollbar-none pointer-events-auto min-h-0 overflow-y-auto">
            {reason && (
              <p className="mb-1.5 inline-block max-w-full truncate rounded-full bg-black/55 px-2.5 py-0.5 text-xs font-black">
                <EmojiText text={reason} />
              </p>
            )}
            {channel && (
              <div className="flex items-center gap-2">
                <UserLink channel={channel} className="flex min-w-0 items-center gap-2 font-black">
                  {/* Own layout, not UserRow or UserByline: the name is drawn over the video, in white, beside the follow button. */}
                  <UserFace channel={channel} link={false} size="sm" outlined />
                  <UserName channel={channel} link={false} className="[&_svg]:text-white" />
                </UserLink>
                {!own && !short.viewer?.subscribed && (
                  <SubscribeButton channel={channel} subscribed={false} size="sm" />
                )}
              </div>
            )}
            {short.caption && (
              <div className="mt-2 text-sm leading-relaxed">
                <p
                  data-testid="short-caption"
                  className={cn(
                    "whitespace-pre-wrap break-words",
                    expanded ? "max-h-[38dvh] overflow-y-auto" : "line-clamp-2",
                  )}
                >
                  <Caption short={short} />
                </p>
                {(short.caption.length > 60 || short.caption.includes("\n")) && (
                  <button
                    type="button"
                    className="mt-0.5 font-black"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((open) => !open)}
                  >
                    {expanded ? t("caption.less") : t("caption.more")}
                  </button>
                )}
              </div>
            )}
            {short.remixOf?.shortId && (
              <Link
                to="/shorts/$shortId"
                params={{ shortId: short.remixOf.shortId }}
                className="mt-2 flex items-center gap-1.5 text-sm font-bold"
              >
                <Shuffle className="size-4 shrink-0" aria-hidden />
                <span className="truncate">
                  {t(
                    short.remixOf.kind === shorts.RemixKind.DUET ? "slide.duetOf" : "slide.remixOf",
                    { name: nameOf({ channel: short.remixOf.channel }) },
                  )}
                </span>
              </Link>
            )}
            {short.sound && (
              <SoundLink
                soundId={short.sound.id}
                data-testid="short-sound"
                className="mt-2 flex items-center gap-1.5 text-sm font-bold text-current"
                icon={<Music2 className="size-4 shrink-0" aria-hidden />}
              >
                <span className="truncate">
                  <EmojiText
                    text={soundTitle(short.sound, (name) => t("sound.original", { name }), nameOf)}
                  />
                </span>
              </SoundLink>
            )}
          </div>
        </div>
        <ActionRail
          short={short}
          slide={slide}
          active={active}
          // The columns fill from the end of the line, so they run against the writing.
          className="pointer-events-none box-content grid w-(--columns) shrink-0 auto-cols-(--column) grid-flow-col grid-rows-[repeat(auto-fit,var(--row))] content-end items-start gap-x-(--column-gap) gap-y-(--row-gap) self-stretch ps-3 pb-5 ltr:[direction:rtl] rtl:[direction:ltr] *:pointer-events-auto *:last:self-end low-stage:*:last:self-start"
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/25">
        <div ref={progress} className="h-full origin-left scale-x-0 bg-white" />
      </div>
    </article>
  );
}
