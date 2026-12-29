import { plans, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { calendarKindOf, entryTitle } from "@tokuly/core/plans";
import { Row } from "#/components/ui/row";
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
    <Row
      card
      onClick={() => openPath(entry.path)}
      leads
      data-testid="lookback-plan"
      leading={
        <span
          className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl"
          aria-hidden
        >
          {entry.emoji || calendarKindOf(entry).emoji}
        </span>
      }
      title={entryTitle(entry, i18n.language)}
      note={start ? formatDate(i18n.language, start, "time", timeZone) : t("day.allDay")}
      trailing={
        entry.rsvp !== plans.Rsvp.UNSPECIFIED && <RsvpChip rsvp={entry.rsvp} className="shrink-0" />
      }
    />
  );
}
