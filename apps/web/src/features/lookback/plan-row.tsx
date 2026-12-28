import { plans, toDate } from "@tokuly/api";
import { calendarKindOf, entryTitle } from "@tokuly/core/plans";
import { ChevronRight } from "lucide-react";
import { useOpenTargetPath } from "#/features/notifications";
import { RsvpChip } from "#/features/plans/parts";
import { useAccountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";

/** A plan of a day gone by, which opens the plan. */
export function PlanRow({ entry }: { entry: plans.CalendarEntry }) {
  const { t, i18n } = useTranslation("lookback");
  const openPath = useOpenTargetPath();
  const timeZone = useAccountTimeZone();
  const start = toDate(entry.startAt);
  return (
    <button
      type="button"
      onClick={() => openPath(entry.path)}
      className="pressable sticker flex w-full items-center gap-3 rounded-card bg-surface p-3 text-left"
      data-testid="lookback-plan"
    >
      <span
        className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl"
        aria-hidden
      >
        {entry.emoji || calendarKindOf(entry).emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{entryTitle(entry, i18n.language)}</span>
        <span className="block text-sm font-bold text-ink-soft">
          {start
            ? start.toLocaleTimeString(i18n.language, {
                timeZone,
                hour: "2-digit",
                minute: "2-digit",
              })
            : t("day.allDay")}
        </span>
      </span>
      {entry.rsvp !== plans.Rsvp.UNSPECIFIED && <RsvpChip rsvp={entry.rsvp} className="shrink-0" />}
      <ChevronRight className="size-4 shrink-0 text-ink-faint" />
    </button>
  );
}
