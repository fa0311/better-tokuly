import { Link, type LinkProps } from "@tanstack/react-router";
import { monthOf, parseDay } from "@tokuly/core/format";
import {
  type LookbackKind,
  type PastDay,
  type PastMonth,
  pastFacts,
  pastPicture,
  pastTitle,
} from "@tokuly/core/lookback";
import type { FirstRead } from "@tokuly/core/query";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { NightsList } from "#/features/history/nights-list";
import { VisitsList } from "#/features/history/visits-list";
import { OwnMoments } from "#/features/moments/day";
import { GazetteerCredit } from "#/features/places";
import { useFormatDistance } from "#/features/settings/preferences";
import { useArchivedStories } from "#/features/stories/api";
import { ArchivedStories } from "#/features/stories/archived";
import { useAccountToday } from "#/lib/account-time";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { PlanRow } from "./plan-row";

/** The days of the month that hold something, or something of `kind`, newest first. */
export function PastDays({
  month,
  kind,
  days,
  read,
  reads,
}: {
  month: string;
  kind: LookbackKind | undefined;
  days: PastDay[];
  read: PastMonth;
  reads: readonly FirstRead[];
}) {
  const { t } = useTranslation("lookback");
  const today = useAccountToday();
  const failed = reads.filter((one) => notRead(one) && !one.isPending);
  return (
    <section aria-label={t("days")} data-testid="lookback-days">
      {reads.some((one) => one.isPending) ? (
        <Held>
          <div className="flex flex-col gap-3" aria-busy>
            <Skeleton className="h-11" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </Held>
      ) : (
        <>
          <Summary month={month} kind={kind} days={days} />
          {/* What could be read is shown; what could not says so over it. */}
          {failed.length > 0 && (
            <div className="mb-3">
              <NotRead query={failed} compact />
            </div>
          )}
          {days.length > 0 ? (
            <Days kind={kind} days={days} read={read} />
          ) : (
            failed.length === 0 && <NothingOf kind={kind} current={month === monthOf(today)} />
          )}
        </>
      )}
    </section>
  );
}

function Days({
  kind,
  days,
  read,
}: {
  kind: LookbackKind | undefined;
  days: PastDay[];
  read: PastMonth;
}) {
  if (kind === "moment")
    return (
      <OwnMoments days={(read.moments ?? []).toSorted((a, b) => (a.date < b.date ? 1 : -1))} />
    );
  if (kind === "plan")
    return (
      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <section key={day.date}>
            <DayName date={day.date} />
            <ul className="flex flex-col gap-2">
              {day.plans.map((entry) => (
                <li key={entry.refId}>
                  <PlanRow entry={entry} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  return (
    <>
      <ul className="flex flex-col gap-3">
        {days.map((day) => (
          <li key={day.date}>
            <DayRow day={day} kind={kind} />
          </li>
        ))}
      </ul>
      {days.some((day) => day.outing?.topLocality) && (
        <GazetteerCredit className="mt-4 text-center" />
      )}
    </>
  );
}

function DayName({ date }: { date: string }) {
  const { i18n } = useTranslation("lookback");
  return (
    <h2 className="mb-1.5 px-1 text-sm font-black text-ink-soft">
      {parseDay(date)?.toLocaleDateString(i18n.language, {
        month: "long",
        day: "numeric",
        weekday: "short",
      })}
    </h2>
  );
}

function DayRow({ day, kind }: { day: PastDay; kind: LookbackKind | undefined }) {
  const { i18n } = useTranslation("lookback");
  const formatDistance = useFormatDistance();
  const date = parseDay(day.date);
  const picture = pastPicture(day, kind);
  return (
    <Link
      to="/lookback/$date"
      params={{ date: day.date }}
      className="pressable sticker flex items-center gap-3 rounded-card bg-surface p-3"
      data-testid="lookback-day-row"
    >
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sun text-center leading-none text-[#17122b]">
        <span>
          <span className="block text-xl font-black">{date?.getDate()}</span>
          <span className="block text-[10px] font-black">
            {date?.toLocaleDateString(i18n.language, { weekday: "short" })}
          </span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">{pastTitle(i18n, day)}</span>
        <span className="line-clamp-2 block text-sm text-ink-soft">
          {pastFacts(i18n, day, formatDistance)}
        </span>
      </span>
      {picture?.url ? (
        <img
          src={pictureUrl(picture, 48)}
          alt=""
          className="size-12 shrink-0 rounded-xl object-cover"
          style={{ backgroundColor: picture.dominantColor || undefined }}
        />
      ) : (
        day.outing?.hasMemo && (
          <span className="shrink-0 text-xl" aria-hidden>
            📝
          </span>
        )
      )}
      <ChevronRight className="size-5 shrink-0 text-ink-faint" />
    </Link>
  );
}

/** The month of a kind in numbers, and where more of it is. */
function Summary({
  month,
  kind,
  days,
}: {
  month: string;
  kind: LookbackKind | undefined;
  days: PastDay[];
}) {
  const { t } = useTranslation("lookback");
  const formatDistance = useFormatDistance();
  if (kind === "moment")
    return (
      <Line
        more={{ to: "/recap", search: { p: Number(month.slice(0, 4)), chapter: "moments" } }}
        label={t("yearOfMoments")}
      >
        {t("moments:calendar.summary", {
          count: days.length,
          posted: days.length,
          onTime: days.filter((day) => Number(day.moment?.lateSeconds) <= 0).length,
        })}
      </Line>
    );
  if (kind === "vlog") return <Line more={{ to: "/vlog" }} label={t("vlogs")} />;
  if (kind === "plan") return null;
  const out = days.flatMap((day) => day.outing ?? []);
  const cells = out.reduce((sum, day) => sum + day.newCellCount, 0);
  return (
    <Line
      more={{ to: "/recap", search: { p: month, ...(kind && { chapter: "numbers" }) } }}
      label={t(kind ? "numbers" : "recapOfMonth")}
    >
      {out.length > 0 &&
        t("history:calendar.totals", {
          days: t("history:calendar.daysOut", { count: out.length }),
          distance: formatDistance(out.reduce((sum, day) => sum + day.distanceMeters, 0)),
          visits: t("history:day.visits", {
            count: out.reduce((sum, day) => sum + day.visitCount, 0),
          }),
        })}
      {cells > 0 && ` ${t("history:calendar.totalsCells", { count: cells })}`}
    </Line>
  );
}

function Line({ more, label, children }: { more: LinkProps; label: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 rounded-2xl bg-surface-2 px-4 py-1 text-sm font-bold text-ink-soft">
      {children && <p className="min-w-0 flex-1 basis-48 py-2">{children}</p>}
      <Link {...more} className="flex min-h-11 items-center gap-0.5 text-brand-strong">
        {label}
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

function NothingOf({ kind, current }: { kind: LookbackKind | undefined; current: boolean }) {
  const { t } = useTranslation("lookback");
  if (kind === "moment") return <Nothing of="momentsMonth" />;
  if (current && (!kind || kind === "route")) return <Nothing of="history" />;
  return <EmptyState emoji="🍃" title={t("empty")} />;
}

/** Every story kept, newest first, of whatever month. */
export function KeptStories() {
  const { t } = useTranslation("stories");
  const archive = useArchivedStories("");
  const stories = archive.data?.pages.flatMap((page) => page.stories) ?? [];
  return (
    <section aria-label={t("archive.all")}>
      <h2 className="mb-2.5 text-lg font-black">{t("archive.all")}</h2>
      {notRead(archive) ? (
        <NotRead
          query={archive}
          loading={
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Skeleton className="aspect-[3/4]" />
              <Skeleton className="aspect-[3/4]" />
              <Skeleton className="aspect-[3/4]" />
            </div>
          }
        />
      ) : stories.length === 0 ? (
        <Nothing of="stories" />
      ) : (
        <>
          <ArchivedStories stories={stories} />
          <LoadMore query={archive} />
        </>
      )}
    </section>
  );
}

/** Every visit, or every night, of whatever month: both narrow by a time of their own. */
export function OwnVisits({
  nights,
  onNightsChange,
}: {
  nights: boolean;
  onNightsChange(nights: boolean): void;
}) {
  const { t } = useTranslation("lookback");
  return (
    <>
      <Tabs<"all" | "nights">
        className="mb-4 self-start"
        items={[
          { value: "all", label: t("visits.all") },
          { value: "nights", label: t("visits.nights") },
        ]}
        value={nights ? "nights" : "all"}
        onChange={(next) => onNightsChange(next === "nights")}
      />
      {nights ? <NightsList /> : <VisitsList />}
    </>
  );
}
