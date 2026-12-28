import { type common, plans } from "@tokuly/api";
import { rsvpKey } from "@tokuly/core/plans";
import { type ReactNode, useEffect, useState } from "react";
import { Avatar } from "#/components/ui/avatar";
import { Chip } from "#/components/ui/card";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** A heading inside a page of this area, with an optional control on the right. */
export function SectionTitle({
  children,
  action,
  className,
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-2 flex min-h-9 items-center gap-2 px-1", className)}>
      <h2 className="min-w-0 flex-1 truncate text-base font-black">{children}</h2>
      {action}
    </div>
  );
}

/** A few faces overlapping, and how many more there are. */
export function AvatarStack({
  users,
  max = 4,
  total,
}: {
  users: common.UserSummary[];
  max?: number;
  total?: number;
}) {
  const shown = users.slice(0, max);
  const more = (total ?? users.length) - shown.length;
  return (
    <span className="flex items-center">
      <span className="flex -space-x-2">
        {shown.map((user) => (
          <Avatar
            key={user.id}
            user={user}
            size="xs"
            className="rounded-[0.5rem] ring-2 ring-surface"
          />
        ))}
      </span>
      {more > 0 && <span className="ml-1.5 text-xs font-black text-ink-soft">+{more}</span>}
    </span>
  );
}

/** The current time, refreshed every `intervalMs`, for texts like "あと2時間". */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/**
 * The face of a plan on its tile: its emoji, or else the month and day it is on (a calendar
 * emoji would show a date of its own), or a calendar emoji while the day is to be decided.
 */
export function PlanEmoji({
  emoji,
  day,
  size,
}: {
  emoji: string;
  /** `YYYY-MM-DD` on the account's calendar (`planDay`). */
  day?: string;
  size: "md" | "lg";
}) {
  const { i18n } = useTranslation("plans");
  const [year, month, date] = day?.split("-").map(Number) ?? [];
  const monthName =
    year && month
      ? new Intl.DateTimeFormat(i18n.language, { month: "short", timeZone: "UTC" }).format(
          Date.UTC(year, month - 1, 1),
        )
      : "";
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center border-ink bg-brand-soft",
        size === "lg"
          ? "size-20 rounded-[1.4rem] border-[2.5px] text-5xl"
          : "size-14 rounded-2xl border-2 text-3xl",
      )}
      aria-hidden
    >
      {emoji ||
        (month && date ? (
          <span className="flex flex-col items-center leading-none">
            <span
              className={cn(
                "font-black text-brand-strong",
                size === "lg" ? "text-sm" : "text-[0.7rem]",
              )}
            >
              {monthName}
            </span>
            <span className={cn("font-black", size === "lg" ? "text-3xl" : "text-2xl")}>
              {date}
            </span>
          </span>
        ) : (
          "📅"
        ))}
    </span>
  );
}

const RSVP_TONE: Record<number, string> = {
  [plans.Rsvp.GOING]: "bg-lime text-[#17122b]",
  [plans.Rsvp.MAYBE]: "bg-sun text-[#17122b]",
  [plans.Rsvp.DECLINED]: "bg-surface-3 text-ink-soft",
  [plans.Rsvp.INVITED]: "bg-pink text-white",
  [plans.Rsvp.WAITLISTED]: "bg-sky text-[#17122b]",
  [plans.Rsvp.INTERESTED]: "bg-mint text-[#17122b]",
};

export function RsvpChip({ rsvp, className }: { rsvp: plans.Rsvp; className?: string }) {
  const { t } = useTranslation("plans");
  return <Chip className={cn(RSVP_TONE[rsvp], className)}>{t(`rsvp.short.${rsvpKey(rsvp)}`)}</Chip>;
}

/** The caller's own answer to a plan; nothing where nobody asked them for one (a community's plan). */
export function MyAnswerChip({ plan }: { plan: plans.Plan }) {
  return rsvpKey(plan.myRsvp) === "none" ? null : <RsvpChip rsvp={plan.myRsvp} />;
}
