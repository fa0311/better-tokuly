import { useQuery } from "@tanstack/react-query";
import { federationQueries } from "@tokuly/core/federation";
import { federationClient } from "#/features/federation/data";
import { useTranslation } from "#/lib/use-translation";

const FIELD =
  "h-9 min-w-0 rounded-xl border-2 border-line bg-surface px-3 text-sm font-bold outline-none focus:border-ink";

/** Other servers cannot show the results to those who voted alone: they get them when the poll ends. */
export function ResultsElsewhere() {
  const { t } = useTranslation("polls");
  const { data } = useQuery(federationQueries.settings(federationClient));
  if (!data?.settings?.enabled) return null;
  return <p className="text-xs font-bold text-ink-soft">{t("editor.elsewhere")}</p>;
}

/** The value of a `datetime-local` input for a time (local clock). */
export function localDateTime(ms: number): string {
  const date = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}

/** Choosing when a scheduled note is posted: 5 minutes to 90 days ahead. */
export function ScheduleField({
  value,
  onChange,
}: {
  value?: number;
  onChange(value?: number): void;
}) {
  const { t } = useTranslation("notes");
  const now = Date.now();
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3 py-2 text-sm font-bold">
      <label className="flex items-center gap-2">
        {t("compose.schedule.label")}
        <input
          type="datetime-local"
          aria-label={t("compose.schedule.label")}
          min={localDateTime(now + 5 * 60_000)}
          max={localDateTime(now + 90 * 86_400_000)}
          value={value ? localDateTime(value) : ""}
          onChange={(event) =>
            onChange(event.target.value ? new Date(event.target.value).getTime() : undefined)
          }
          className={FIELD}
        />
      </label>
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className="text-sm font-black text-danger hover:underline"
      >
        {t("compose.schedule.cancel")}
      </button>
    </div>
  );
}
