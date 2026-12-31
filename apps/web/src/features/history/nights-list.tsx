import { useInfiniteQuery } from "@tanstack/react-query";
import { toDate } from "@tokuly/api";
import { dayWithTime, formatDate, rangeMark } from "@tokuly/core/format";
import { historyQueries, parseDay } from "@tokuly/core/history";
import { Avatar } from "#/components/ui/avatar";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { GazetteerCredit } from "#/features/places";
import { accountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { historyClient } from "./api";

/** Where I slept, night by night; the switch keeps only the nights away from home. */
export function NightsList() {
  const { t, i18n } = useTranslation("history");
  const [awayOnly, setAwayOnly] = useVisitState("nights away only", false);
  const query = useInfiniteQuery(historyQueries.nights(historyClient));
  const all = query.data?.pages.flatMap((page) => page.nights) ?? [];
  const nights = awayOnly ? all.filter((night) => !night.atHome) : all;
  const clock = (date: Date | undefined) =>
    formatDate(i18n.language, date, "time", accountTimeZone()) ?? "";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-card bg-surface p-2">
        <SwitchRow
          label={t("nights.awayOnly")}
          hint={t("nights.awayOnlyHint")}
          checked={awayOnly}
          onChange={setAwayOnly}
        />
      </div>
      <div className="mt-4">
        {notRead(query) ? (
          <NotRead compact query={query} loading={<Skeleton className="h-20" />} />
        ) : nights.length === 0 ? (
          all.length === 0 ? (
            <Nothing of="nights" />
          ) : (
            <EmptyState emoji="🏠" title={t("nights.emptyAway")} />
          )
        ) : (
          <>
            <ul className="flex flex-col gap-3">
              {nights.map((night) => {
                const date = parseDay(night.date);
                const name = night.atHome
                  ? t("nights.home")
                  : night.place?.name || night.name || t("nights.somewhere");
                return (
                  <li key={night.date}>
                    <Row
                      card
                      link={{ to: "/lookback/$date", params: { date: night.date } }}
                      leading={
                        <span
                          className={cn(
                            "grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink text-2xl",
                            night.atHome ? "bg-sun" : "bg-brand",
                          )}
                          aria-hidden
                        >
                          {night.atHome ? "🏠" : "🌙"}
                        </span>
                      }
                      title={name}
                      note={
                        <span className="tabular-nums">
                          {dayWithTime(
                            i18n.language,
                            formatDate(i18n.language, date, "dayWeekday") ?? "",
                            `${clock(toDate(night.from))}${rangeMark(i18n.language)}${clock(toDate(night.to))}`,
                          )}
                        </span>
                      }
                      trailing={
                        night.withFriends.length > 0 && (
                          <span
                            className="flex shrink-0 -space-x-2"
                            title={t("visit.with", { count: night.withFriends.length })}
                          >
                            {night.withFriends.slice(0, 3).map((friend) => (
                              <Avatar key={friend.id} user={friend} size="xs" />
                            ))}
                          </span>
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
            <LoadMore query={query} />
            <GazetteerCredit className="mt-4 text-center" />
          </>
        )}
      </div>
    </div>
  );
}
