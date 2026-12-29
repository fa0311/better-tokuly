import { STREAK_COLOUR, STREAK_EMOJI, type StreakLook, type StreakTone } from "@tokuly/core/streak";
import { TEXT_CLASS } from "@tokuly/core/tokens/tints";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { ProgressBar } from "./progress-bar";

/**
 * The one card of days in a row, with a friend or by oneself: how many, what keeps it, and when it ends.
 * The app has the same component.
 */
export function StreakCard({
  as: Tag = "section",
  label,
  look,
  face,
  title,
  keep,
  tone,
  ends,
  days,
  best,
  next,
  className,
  children,
  ...rest
}: {
  as?: "section" | "li";
  /** The whole card, for screen readers ("あおいと3日連続"). */
  label: string;
  look: StreakLook;
  /** Whose it is with. */
  face?: ReactNode;
  title: ReactNode;
  /** What keeps it, or that today's part is done. */
  keep: string;
  tone: StreakTone;
  /** When it ends: words of `useStreakEnds`. */
  ends?: string;
  days: number;
  best: number;
  /** The way to the next milestone, 0–1, and in words. */
  next?: { fraction: number; label: string; text: string };
  className?: string;
  /** What can be done about it. */
  children?: ReactNode;
  "data-status"?: string;
}) {
  const { t } = useTranslation("common");
  const soon = look === "soon";
  return (
    <Tag
      {...rest}
      aria-label={label}
      className={cn(
        "sticker rounded-card p-4",
        soon ? "bg-sun text-[#17122b]" : "bg-surface",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        {face}
        <div className="min-w-0 flex-1">
          <p className="truncate font-black">{title}</p>
          <p className={cn("text-sm font-bold", !soon && TEXT_CLASS[STREAK_COLOUR[tone]])}>
            {keep}
          </p>
          {ends && <p className={cn("text-xs font-bold", !soon && "text-ink-soft")}>{ends}</p>}
        </div>
        {/* Drawn by hand: the days, what the card is about. */}
        <p className="shrink-0 text-right leading-none">
          <span className="text-3xl font-black tabular-nums">
            <span aria-hidden className={cn(look === "none" && "opacity-40 grayscale")}>
              {STREAK_EMOJI[look]}
            </span>
            {days}
          </span>
          <span className="block pt-1 text-[11px] font-bold">
            {t("streak.daysUnit", { count: days })}
          </span>
        </p>
      </div>

      {next && (
        <div className="mt-3 flex items-center gap-2">
          <ProgressBar
            className={cn("h-2 flex-1 border-0", soon ? "bg-surface" : "bg-surface-3")}
            value={next.fraction}
            label={next.label}
            valueText={next.text}
          />
          <span className="shrink-0 text-xs font-black tabular-nums">{next.text}</span>
        </div>
      )}

      {/* A button's height where a card may have one. */}
      <div
        className={cn(
          "mt-3 flex items-center justify-between gap-3",
          children !== undefined && "min-h-9",
        )}
      >
        <span className={cn("text-xs font-bold", !soon && "text-ink-faint")}>
          {t("streak.best", { count: best })}
        </span>
        {children}
      </div>
    </Tag>
  );
}
