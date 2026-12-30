import { useQuery } from "@tanstack/react-query";
import { toMillis } from "@tokuly/api";
import { ownReplay, replaySpan } from "@tokuly/core/happenings";
import {
  activityMeta,
  buildTimeline,
  dayRange,
  decodePolyline,
  historyQueries,
  toTrack,
  visitEmoji,
  visitName,
} from "@tokuly/core/history";
import { serverNow } from "@tokuly/core/server/clock";
import { useMemo, useState } from "react";
import { UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { GazetteerCredit, toLatLng } from "#/features/places";
import { useFormatDistance } from "#/features/settings/preferences";
import { useAccountTimeZone } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { compactDuration, kmh } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { historyClient } from "./api";
import { DayMap, type DayStop } from "./day-map";
import { VisitCard } from "./visit-card";

/** Where the caller was on one day (`YYYY-MM-DD`) and how they got around: read once, shown in two parts. */
export function useOuting(date: string) {
  const timeZone = useAccountTimeZone();
  const day = useQuery({
    ...historyQueries.day(historyClient, date, timeZone),
    enabled: dayRange(date, timeZone) !== null,
  });
  // The points of the day with their times, for the replay. When the store
  // that keeps them cannot be reached, the day is shown without it.
  const route = useQuery(historyQueries.route(historyClient, date, timeZone));
  const [focus, setFocus] = useState<{ id: string; nonce: number } | null>(null);

  const track = useMemo(() => toTrack(route.data?.points ?? []), [route.data]);
  const visits = useMemo(() => day.data?.visits ?? [], [day.data]);
  const me = useMe()?.user;
  // How far today has come is asked again with every reading of it.
  const replay = useMemo(() => {
    const span = me && replaySpan(date, timeZone, serverNow());
    const arrivals = visits.map((visit) => toMillis(visit.arrivedAt));
    return span && ownReplay({ span, user: me, track, arrivals });
  }, [date, timeZone, me, track, visits]);

  const summary = day.data?.summary;
  const path = decodePolyline(day.data?.pathPolyline ?? "");
  const hasRoute = track.length > 1 || path.length > 1;
  return {
    date,
    day,
    route,
    visits,
    track,
    path,
    replay,
    focus,
    look: (id: string) => setFocus({ id, nonce: Date.now() }),
    /** Read, and the caller went nowhere. */
    empty: day.isSuccess && visits.length === 0 && !hasRoute && (summary?.distanceMeters ?? 0) < 1,
    routeMissing: !hasRoute && route.isLoadingError && visits.length > 0,
  };
}
export type Outing = ReturnType<typeof useOuting>;

/** Visits are numbered in the order of the day, the same on the map and in the list. */
const visitOrder = (timeline: ReturnType<typeof buildTimeline>) =>
  new Map(
    timeline
      .flatMap((item) => (item.kind === "visit" ? [item.visit.id] : []))
      .map((id, index) => [id, index + 1]),
  );

/** The day's way on the map, with its replay. */
export function OutingMap({ outing, className }: { outing: Outing; className?: string }) {
  const { t } = useTranslation("history");
  const { visits, track, replay } = outing;
  if (!replay) return null;
  const orderOf = visitOrder(buildTimeline(visits, track));
  const stops: DayStop[] = visits.flatMap((visit) =>
    visit.center
      ? [
          {
            id: visit.id,
            position: toLatLng(visit.center)!,
            order: orderOf.get(visit.id) ?? 0,
            emoji: visitEmoji(visit),
            name: visitName(visit),
          },
        ]
      : [],
  );
  return (
    <>
      <DayMap
        date={outing.date}
        replay={replay}
        path={outing.path}
        stops={stops}
        focus={outing.focus}
        onStop={(id) =>
          document
            .getElementById(`visit-${id}`)
            ?.scrollIntoView({ block: "center", behavior: "smooth" })
        }
        className={cn("sticker rounded-card", className)}
      />
      {outing.routeMissing && (
        <p className="mt-2 px-1 text-sm font-bold text-ink-soft">{t("day.routeMissing")}</p>
      )}
    </>
  );
}

/** The day in facts, whom the caller met, and the visits with the ways between them. */
export function OutingStory({ outing }: { outing: Outing }) {
  const formatDistance = useFormatDistance();
  const { t, i18n } = useTranslation("history");
  const { day, visits } = outing;
  const summary = day.data?.summary;
  const timeline = buildTimeline(visits, outing.track);
  const orderOf = visitOrder(timeline);
  return (
    <>
      <ul className="flex flex-wrap gap-2" aria-label={t("day.summary")}>
        <Fact emoji="👟" text={formatDistance(summary?.distanceMeters ?? 0)} />
        <Fact emoji="📍" text={t("day.visits", { count: summary?.visitCount ?? visits.length })} />
        {(summary?.newCellCount ?? 0) > 0 && (
          <Fact
            emoji="✨"
            text={t("day.newCells", { count: summary!.newCellCount })}
            tint="bg-lime text-[#17122b]"
          />
        )}
        {(day.data?.maxSpeedMps ?? 0) > 0.5 && (
          <Fact emoji="💨" text={t("day.maxSpeed", { speed: kmh(day.data!.maxSpeedMps) })} />
        )}
        {summary?.topLocality && <Fact emoji="🗾" text={summary.topLocality} />}
      </ul>

      {(day.data?.friendsMet.length ?? 0) > 0 && (
        <section
          className="sticker rounded-card bg-lime p-4 text-[#17122b]"
          aria-label={t("day.friendsMet")}
        >
          <Heading level={3}>
            {t("day.friendsMetCount", { count: day.data!.friendsMet.length })}
          </Heading>
          <ul className="mt-2 flex flex-wrap gap-3">
            {day.data!.friendsMet.map((friend) => (
              <li key={friend.id}>
                <UserLink user={friend} className="flex w-14 flex-col items-center gap-1">
                  <Avatar user={friend} size="md" outlined />
                  <span className="w-full truncate text-center text-[11px] font-black">
                    <UserName user={friend} link={false} />
                  </span>
                </UserLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label={t("day.timeline")}>
        <Heading>{t("day.timeline")}</Heading>
        {visits.length === 0 ? (
          <p className="mt-2 text-sm text-ink-soft">{t("day.noVisits")}</p>
        ) : (
          <ol className="mt-3 flex flex-col" data-testid="day-timeline">
            {timeline.map((item) => {
              if (item.kind === "move") {
                const meta = activityMeta(item.activity);
                return (
                  <li
                    key={`move-${item.from}`}
                    className="ml-[1.3rem] flex items-center gap-3 border-l-[3px] border-dashed border-line py-3 pl-6 text-sm font-bold text-ink-soft"
                    data-kind="move"
                  >
                    <span aria-hidden>{meta.emoji}</span>
                    <span>
                      {t(`activity.${meta.key}`)} · {formatDistance(item.distanceMeters)} ·{" "}
                      {compactDuration(i18n.language, item.to - item.from)}
                    </span>
                  </li>
                );
              }
              const visit = item.visit;
              return (
                <li
                  key={visit.id}
                  id={`visit-${visit.id}`}
                  className="sticker rounded-card bg-surface p-4"
                  data-kind="visit"
                >
                  <VisitCard
                    visit={visit}
                    onSelect={visit.center ? () => outing.look(visit.id) : undefined}
                    leading={
                      <span
                        className="sticker-sm relative grid size-11 shrink-0 place-items-center rounded-2xl bg-surface text-xl"
                        aria-hidden
                      >
                        {visitEmoji(visit)}
                        <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full border-2 border-ink bg-lime text-[10px] font-black text-[#17122b]">
                          {orderOf.get(visit.id)}
                        </span>
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <GazetteerCredit className="text-center" />
    </>
  );
}

function Fact({
  emoji,
  text,
  tint = "bg-surface",
}: {
  emoji: string;
  text: string;
  tint?: string;
}) {
  return (
    <li
      className={cn(
        "sticker-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-black",
        tint,
      )}
    >
      <span aria-hidden>{emoji}</span>
      {text}
    </li>
  );
}
