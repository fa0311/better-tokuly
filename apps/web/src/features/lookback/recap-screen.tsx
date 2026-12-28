import { useNavigate } from "@tanstack/react-router";
import { formatMonth } from "@tokuly/core/format";
import {
  isCurrentRecap,
  RECAP_CHAPTERS,
  RECAP_SPANS,
  type RecapChapter,
  type RecapPeriod,
  type RecapSearch,
  type RecapSpan,
  recapOf,
  recapParam,
  recapPeriod,
  recapRange,
  recapSpan,
  shiftRecap,
} from "@tokuly/core/lookback";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { RecapDialog, RecapTeaser, useRecap } from "#/features/footprints/recap";
import { StatsPanel } from "#/features/history/stats-panel";
import { MomentsRecap } from "#/features/moments/recap";
import { RecapHighlights } from "#/features/notes/feed/recap-cards";
import { useAccountTimeZone, useAccountToday } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";

/**
 * `/recap`: a month or a year of one's own, in chapters: the log's highlights as cards to share,
 * the numbers of going about, one's moments. The period stays from chapter to chapter; the numbers
 * can also be of the last days or of all of time.
 */
export function RecapScreen({ p, chapter: asked }: RecapSearch) {
  const { t, i18n } = useTranslation("lookback");
  const navigate = useNavigate();
  const chapter: RecapChapter = asked ?? "highlights";
  const today = useAccountToday();
  const zone = useAccountTimeZone();
  const period = recapPeriod(p, today);
  const span = recapSpan(p);
  const go = (next: { p?: RecapSearch["p"]; chapter: RecapChapter }) =>
    void navigate({
      to: "/recap",
      search: {
        ...(next.p && { p: next.p }),
        ...(next.chapter !== "highlights" && { chapter: next.chapter }),
      },
      replace: true,
      resetScroll: false,
    });
  const show = (next: RecapPeriod) => go({ p: recapParam(next, today), chapter });

  return (
    <Page title={t("notes:recap.title")} section="lookback">
      <div className="mx-auto max-w-2xl">
        <Tabs<RecapChapter>
          items={RECAP_CHAPTERS.map((value) => ({ value, label: t(`chapter.${value}`) }))}
          value={chapter}
          // The last days are of the numbers alone: any other chapter is of a month or a year.
          onChange={(next) => go({ p: recapSpan(p) ? undefined : p, chapter: next })}
        />
        <ChoiceChips<"month" | "year" | RecapSpan>
          rail
          label={t("common:choose.period")}
          className="-mx-4 mt-3 px-4"
          value={span ?? (period.month ? "month" : "year")}
          onChange={(next) =>
            next === "month" || next === "year"
              ? show(recapOf(next, period, today))
              : go({ p: next, chapter })
          }
          options={[
            { value: "month", label: t("notes:recap.month") },
            { value: "year", label: t("notes:recap.year") },
            ...(chapter === "numbers"
              ? RECAP_SPANS.map((value) => ({ value, label: t(`span.${value}`) }))
              : []),
          ]}
        />
        <div className="my-2 flex items-center gap-1">
          <Step
            label={t("notes:recap.previous")}
            disabled={Boolean(span)}
            onClick={() => show(shiftRecap(period, -1))}
          >
            <ChevronLeft className="size-5" />
          </Step>
          <h2
            className="min-w-0 flex-1 text-center text-lg font-black"
            aria-live="polite"
            data-testid="recap-period"
          >
            {span
              ? t(`span.${span}`)
              : period.month
                ? formatMonth(
                    `${period.year}-${String(period.month).padStart(2, "0")}`,
                    i18n.language,
                  )
                : new Date(period.year, 0, 1).toLocaleDateString(i18n.language, {
                    year: "numeric",
                  })}
          </h2>
          <Step
            label={t("notes:recap.next")}
            disabled={Boolean(span) || isCurrentRecap(period, today)}
            onClick={() => show(shiftRecap(period, 1))}
          >
            <ChevronRight className="size-5" />
          </Step>
        </div>
        {chapter === "highlights" && <RecapHighlights period={period} />}
        {chapter === "numbers" && (
          <div className="flex flex-col gap-5">
            <StatsPanel {...recapRange(p, today, zone)}>
              <NewFootprints />
            </StatsPanel>
          </div>
        )}
        {chapter === "moments" && <MomentsRecap period={period} />}
      </div>
    </Page>
  );
}

function Step({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick(): void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full hover:bg-surface-2 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** What was uncovered since the person last looked, as あしあと has it: opened, shared, marked seen. */
function NewFootprints() {
  const recap = useRecap();
  const [open, setOpen] = useState(false);
  return (
    <>
      {notRead(recap) ? (
        <NotRead compact query={recap} namespace="footprints" loading={null} />
      ) : (
        <RecapTeaser recap={recap.data} onOpen={() => setOpen(true)} />
      )}
      <RecapDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
