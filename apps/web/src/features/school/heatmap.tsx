import { useQuery } from "@tanstack/react-query";
import { notThere } from "@tokuly/api";
import { dayLabel, heatmapWeeks, schoolQueries, studyTime } from "@tokuly/core/school";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { studyClient } from "./api";

const LEVELS = ["bg-surface-3", "bg-brand/25", "bg-brand/50", "bg-brand/75", "bg-brand"];

/**
 * A year of study as a calendar of small squares, one column per week
 * (Monday on top), darker for longer days. Someone else's when `userId` is set.
 */
export function Heatmap({ userId = "" }: { userId?: string }) {
  const { t, i18n } = useTranslation("school");
  const read = useQuery(schoolQueries.heatmap(studyClient, userId));
  const { data } = read;
  // What its owner keeps to themselves is told apart from what could not be read.
  if (notRead(read) && !notThere(read.error))
    return (
      <NotRead
        query={read}
        namespace="school"
        loading={
          <Held>
            <Skeleton className="h-36" />
          </Held>
        }
        compact
      />
    );
  if (!data)
    return (
      <p className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft">
        {t("heatmap.notShared")}
      </p>
    );

  return (
    <div className="rounded-card bg-surface p-4">
      <p className="mb-3 text-sm font-bold text-ink-soft">
        {t("heatmap.total", {
          time: studyTime(data.totalSeconds, i18n.language),
          days: data.days.length,
        })}
      </p>
      {/* Newest weeks first in the scroll: the list is laid out right to left. */}
      <div className="scrollbar-none flex flex-row-reverse overflow-x-auto" dir="ltr">
        <ol className="flex gap-[3px]" aria-label={t("heatmap.title")}>
          {heatmapWeeks(data).map((week) => (
            <li key={week.monday} className="flex flex-col gap-[3px]">
              <span aria-hidden className="h-3 text-[9px] font-bold leading-3 text-ink-faint">
                {week.month}
              </span>
              {week.days.map((day) => {
                if (!day.inRange) return <span key={day.date} className="size-3.5" />;
                const label = `${dayLabel(day.date, i18n.language)} ${studyTime(day.seconds, i18n.language)}`;
                return (
                  <span
                    key={day.date}
                    role="img"
                    title={label}
                    aria-label={label}
                    data-level={day.level}
                    className={cn("size-3.5 rounded-[4px]", LEVELS[day.level])}
                  />
                );
              })}
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-3 flex items-center justify-end gap-1 text-[11px] font-bold text-ink-faint">
        {t("heatmap.less")}
        {LEVELS.map((className) => (
          <span key={className} className={cn("size-3 rounded-[3px]", className)} />
        ))}
        {t("heatmap.more")}
      </p>
    </div>
  );
}
