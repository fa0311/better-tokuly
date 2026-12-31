import type { VoiceSession } from "@tokuly/core/voice";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import type { CSSProperties, ReactElement, ReactNode, Ref } from "react";
import { createPortal } from "react-dom";
import { useFullScreenPlace } from "#/components/ui/full-screen";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { type Taken, useStandsOnBottom, useTaken } from "#/lib/toast-room";
import { useStandsUnderBar, useStandsUnderHead } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import { unblockAudio, voice } from ".";

/**
 * The voice room the person is in, small, while they are elsewhere in the app: which one, how it is
 * there, the microphone and the way out. The same for every kind of room; `opener` is the way back to
 * its screen, around what it is given. Over a page it stands above the tab bar, or under the head of one that needs its
 * foot itself (a talk); in what fills the screen (a photo, a story), where the bottom is a player's or an answer's, it
 * stands under the bar.
 */
export function SmallPlayer(props: SmallPlayerProps) {
  const place = useFullScreenPlace();
  const { head } = useTaken();
  if (!place) return head ? <UnderHead {...props} head={head} /> : <OverPage {...props} />;
  return createPortal(<UnderBar {...props} />, place);
}

function OverPage(props: SmallPlayerProps) {
  const ref = useStandsOnBottom<HTMLDivElement>();
  return <Player {...props} ref={ref} className="bottom-24 md:right-3 md:bottom-20 md:left-auto" />;
}

function UnderHead({ head, ...props }: SmallPlayerProps & { head: NonNullable<Taken["head"]> }) {
  const place = useStandsUnderHead<HTMLDivElement>(head);
  return <Player {...props} {...place} />;
}

function UnderBar(props: SmallPlayerProps) {
  const place = useStandsUnderBar<HTMLDivElement>();
  return <Player {...props} {...place} />;
}

interface SmallPlayerProps {
  active: VoiceSession;
  title: string;
  line: string;
  /** Somebody is heard. */
  lively?: boolean;
  opener(inside: ReactNode, look: { className: string; "aria-label": string }): ReactElement;
}

function Player({
  active,
  title,
  line,
  lively,
  opener,
  ref,
  style,
  className,
}: SmallPlayerProps & {
  ref: Ref<HTMLDivElement>;
  style?: CSSProperties;
  className?: string;
}) {
  const { t } = useTranslation("voice");
  const round = "grid size-9 shrink-0 place-items-center rounded-full [&>svg]:size-4";
  return (
    <div
      ref={ref}
      style={style}
      className={cn(
        "sticker fixed left-3 z-40 flex typing:hidden max-w-[calc(100vw-1.5rem)] animate-pop-in items-center gap-1.5 rounded-[1.75rem] bg-[#17122b] py-1.5 pr-1.5 pl-3 text-white",
        className,
      )}
      // A finger on it drags no sheet it is in.
      data-base-ui-swipe-ignore=""
      data-testid="small-player"
      data-phase={active.phase}
      data-kind={active.kind}
    >
      {opener(
        <>
          {active.emoji ? (
            <span aria-hidden>{active.emoji}</span>
          ) : (
            <span
              aria-hidden
              className={cn(
                "size-2.5 shrink-0 rounded-full bg-live",
                (lively || active.phase !== "connected") && "animate-pulse",
              )}
            />
          )}
          <span className="flex min-w-0 flex-col text-left">
            <span
              title={title}
              className="line-clamp-2 max-w-36 text-sm leading-tight font-black break-words"
            >
              <EmojiText text={title} />
            </span>
            <span className="text-[11px] leading-tight font-bold tabular-nums opacity-70">
              {line}
            </span>
          </span>
        </>,
        {
          className: "flex min-w-0 items-center gap-2",
          "aria-label":
            active.kind === "call" ? t("small.open.call") : t("small.open.room", { title }),
        },
      )}
      {active.audioBlocked && (
        <button
          type="button"
          onClick={() => void unblockAudio()}
          aria-label={t("screen.soundBlocked")}
          className={cn(round, "bg-lime text-[#17122b]")}
        >
          <Volume2 />
        </button>
      )}
      {active.mayTalk && (
        <button
          type="button"
          aria-pressed={active.micOn}
          aria-label={t(active.micOn ? "screen.mute" : "screen.unmute")}
          disabled={active.phase !== "connected"}
          onClick={() => void voice.toggleMicrophone()}
          className={cn(
            round,
            "disabled:opacity-50",
            active.micOn ? "bg-white/15" : "bg-white text-[#17122b]",
          )}
        >
          {active.micOn ? <Mic /> : <MicOff />}
        </button>
      )}
      <button
        type="button"
        onClick={() => void voice.leave()}
        aria-label={t(`screen.leave.${active.kind}`)}
        className={cn(round, "bg-danger")}
      >
        <PhoneOff />
      </button>
    </div>
  );
}
