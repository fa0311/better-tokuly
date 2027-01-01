import type { UseQueryResult } from "@tanstack/react-query";
import { formatDate, monthOf, parseDay } from "@tokuly/core/format";
import {
  type LookbackKind,
  lookbackDay,
  type PastDay,
  type PastMonth,
  pastFacts,
  pastPicture,
  pastTitle,
  recapHref,
} from "@tokuly/core/lookback";
import type { FirstRead } from "@tokuly/core/query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { type ReactElement, type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { LoadMore, type PagedQuery } from "#/components/load-more";
import { EmptyState, ListSkeleton, NotRead, notRead, Row, Spinner } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/features/history/data";
import { GazetteerCredit } from "#/features/history/parts";
import { OwnMoments } from "#/features/moments/day";
import { useMyActivity } from "#/features/notes/activity/data";
import { LogKinds } from "#/features/notes/activity/my-log";
import { OwnActivityRow } from "#/features/notes/activity/own-row";
import { ActivityDayLabel, activityRows } from "#/features/notes/activity/row";
import { useFormatDistance } from "#/features/settings/preferences";
import { ArchivedStory } from "#/features/stories/archived";
import { useArchivedStories } from "#/features/stories/data";
import { pictureUrl } from "#/lib/picture";
import { PlanRow } from "./plan-row";

/** One row under the month: the screen is one list, whatever kind it shows. */
export interface PastRow {
  key: string;
  type: string;
  draw(): ReactNode;
}

interface PastRows {
  /** Over the rows: the month in numbers, and where more of the kind is. */
  head: ReactNode;
  rows: PastRow[];
  /** In the place of the rows while there are none. */
  nothing: ReactElement | null;
  foot: ReactElement | null;
  /** What is read on as the list scrolls, and what is read again by a pull beside the month. */
  query?: PagedQuery;
  reads: Pick<UseQueryResult, "refetch">[];
}

const STORY_COLUMNS = 2;

/** What is under the month: its days or what they hold of `kind`; of the stories and the log, all of them. */
export function usePastRows({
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
}): PastRows {
  const { t } = useTranslation("lookback");
  const today = useAccountToday();
  const stories = useArchivedStories("", kind === "story");
  const [logKind, setLogKind] = useState("");
  const log = useMyActivity(logKind, kind === "log");

  if (kind === "story") {
    const kept = stories.data?.pages.flatMap((page) => page.stories) ?? [];
    return {
      head: <Heading>{t("stories:archive.all")}</Heading>,
      rows: Array.from({ length: Math.ceil(kept.length / STORY_COLUMNS) }, (_, row) => {
        const pair = kept.slice(row * STORY_COLUMNS, (row + 1) * STORY_COLUMNS);
        return {
          key: pair[0]!.id,
          type: "stories",
          draw: () => (
            <View className="flex-row gap-3 pb-3">
              {pair.map((story) => (
                <ArchivedStory
                  key={story.id}
                  story={story}
                  onPress={() =>
                    router.push({
                      pathname: "/stories/archive/[storyId]",
                      params: { storyId: story.id, date: "" },
                    })
                  }
                />
              ))}
              {pair.length < STORY_COLUMNS && <View className="flex-1" />}
            </View>
          ),
        };
      }),
      nothing: notRead(stories) ? (
        <NotRead query={stories} loading={<Spinner />} namespace="stories" />
      ) : (
        <Nothing of="stories" />
      ),
      foot: <LoadMore query={stories} />,
      query: stories,
      reads: [stories],
    };
  }

  if (kind === "log")
    return {
      head: (
        <>
          <View className="flex-row flex-wrap gap-x-4">
            <SeeAll under testID="lookback-friends-log" href="/activity?tab=friends">
              {t("friendsLog")}
            </SeeAll>
            <SeeAll under testID="lookback-reports" href="/activity?tab=reports">
              {t("reports")}
            </SeeAll>
          </View>
          <LogKinds value={logKind} onChange={setLogKind} />
        </>
      ),
      rows: activityRows(log.data?.pages.flatMap((page) => page.activities) ?? []).map((row) => ({
        key: row.key,
        type: "activity" in row ? "activity" : "day",
        draw: () => (
          <View className="pb-1.5">
            {"activity" in row ? (
              <OwnActivityRow activity={row.activity} />
            ) : (
              <ActivityDayLabel day={row.day} />
            )}
          </View>
        ),
      })),
      nothing: notRead(log) ? (
        <NotRead query={log} loading={<ListSkeleton rows={6} />} namespace="notes" />
      ) : (
        <Nothing of="activity" />
      ),
      foot: <LoadMore query={log} showEnd={!!log.data?.pages[0]?.activities.length} />,
      query: log,
      reads: [log],
    };

  const pending = reads.some((one) => one.isPending);
  const failed = reads.filter((one) => notRead(one) && !one.isPending);
  return {
    head: !pending && (
      <>
        <Summary month={month} kind={kind} days={days} />
        {/* What could be read is shown; what could not says so over it. */}
        {failed.length > 0 && <NotRead query={failed} compact />}
      </>
    ),
    rows: pending ? [] : dayRows(kind, days, read),
    nothing: pending ? (
      <Spinner />
    ) : failed.length > 0 ? null : (
      <NothingOf kind={kind} current={month === monthOf(today)} />
    ),
    foot: !pending && days.some((day) => day.outing?.topLocality) ? <GazetteerCredit /> : null,
    reads: [],
  };
}

function dayRows(kind: LookbackKind | undefined, days: PastDay[], read: PastMonth): PastRow[] {
  if (kind === "moment")
    return days.length === 0
      ? []
      : [
          {
            key: "moments",
            type: "moments",
            draw: () => (
              <OwnMoments
                days={[...(read.moments ?? [])].sort((a, b) => b.date.localeCompare(a.date))}
              />
            ),
          },
        ];
  return days.map((day) => ({
    key: day.date,
    type: kind === "plan" ? "plans" : "day",
    draw: () => (
      <View className="pb-3">
        {kind === "plan" ? <DayPlans day={day} /> : <DayRow day={day} kind={kind} />}
      </View>
    ),
  }));
}

function DayPlans({ day }: { day: PastDay }) {
  const { i18n } = useTranslation("lookback");
  return (
    <View className="gap-2">
      <Heading level={4}>{formatDate(i18n.language, parseDay(day.date), "dayLongWeekday")}</Heading>
      {day.plans.map((entry) => (
        <PlanRow key={entry.refId} entry={entry} />
      ))}
    </View>
  );
}

function DayRow({ day, kind }: { day: PastDay; kind: LookbackKind | undefined }) {
  const { i18n } = useTranslation("lookback");
  const formatDistance = useFormatDistance();
  const date = parseDay(day.date);
  const picture = pastPicture(day, kind);
  return (
    <Row
      card
      testID={`lookback-row-${day.date}`}
      onPress={() => router.push(lookbackDay(day.date))}
      leading={
        <View className="size-14 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
          <Text className="text-xl leading-6 font-black text-[#17122b]">{date?.getDate()}</Text>
          <Text className="text-[10px] font-black text-[#17122b]">
            {formatDate(i18n.language, date, "weekday")}
          </Text>
        </View>
      }
      title={pastTitle(i18n, day)}
      below={<Text className="text-sm text-ink-soft">{pastFacts(i18n, day, formatDistance)}</Text>}
      trailing={
        picture?.url ? (
          <Image
            source={{ uri: pictureUrl(picture, 48) }}
            contentFit="cover"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              backgroundColor: picture.dominantColor || undefined,
            }}
          />
        ) : (
          day.outing?.hasMemo && <Text className="text-xl">📝</Text>
        )
      }
    />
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
        said={t("moments:calendar.summary", {
          count: days.length,
          posted: days.length,
          onTime: days.filter((day) => Number(day.moment?.lateSeconds) <= 0).length,
        })}
      >
        <SeeAll
          under
          testID="lookback-moment-year"
          href={recapHref({ p: month.slice(0, 4), chapter: "moments" })}
        >
          {t("yearOfMoments")}
        </SeeAll>
      </Line>
    );
  if (kind === "vlog")
    return (
      <Line>
        <SeeAll under testID="lookback-vlogs" href="/vlog">
          {t("vlogs")}
        </SeeAll>
      </Line>
    );
  if (kind === "plan") return null;
  const out = days.flatMap((day) => day.outing ?? []);
  const cells = out.reduce((sum, day) => sum + day.newCellCount, 0);
  return (
    <Line
      said={
        out.length > 0
          ? [
              t("history:calendar.totals", {
                days: t("history:calendar.daysOut", { count: out.length }),
                distance: formatDistance(out.reduce((sum, day) => sum + day.distanceMeters, 0)),
                visits: t("history:day.visits", {
                  count: out.reduce((sum, day) => sum + day.visitCount, 0),
                }),
              }),
              cells > 0 && t("history:calendar.totalsCells", { count: cells }),
            ]
              .filter(Boolean)
              .join(" ")
          : undefined
      }
    >
      {kind ? (
        <SeeAll under testID="lookback-numbers" href={recapHref({ p: month, chapter: "numbers" })}>
          {t("numbers")}
        </SeeAll>
      ) : (
        <SeeAll under testID="lookback-recap" href={recapHref({ p: month })}>
          {t("recapOfMonth")}
        </SeeAll>
      )}
    </Line>
  );
}

function Line({ said, children }: { said?: string; children: ReactNode }) {
  return (
    <View className="gap-x-3 rounded-2xl bg-surface-2 px-4 py-1">
      {said && (
        <Text testID="lookback-totals" className="pt-2 text-sm font-bold text-ink-soft">
          {said}
        </Text>
      )}
      <View className="flex-row flex-wrap gap-x-4">{children}</View>
    </View>
  );
}

function NothingOf({ kind, current }: { kind: LookbackKind | undefined; current: boolean }) {
  const { t } = useTranslation("lookback");
  if (kind === "moment") return <Nothing of="momentsMonth" />;
  if (current && (!kind || kind === "route")) return <Nothing of="history" />;
  return <EmptyState emoji="🍃" title={t("empty")} />;
}
