import type { stamp } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { contextKey } from "@tokuly/core/stamps";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ChartCard, ColumnChart, RankedBars, StatTile, StatTiles } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { LoadFailed, Skeleton } from "#/components/page";
import { NS } from "../data";
import { StampImage } from "../stamp-image";
import { usePackStats } from "./data";
import { coins } from "./parts";

const RANGES = [7, 30, 90];
const METRICS = ["sends", "installs", "sales", "earnings"] as const;
type Metric = (typeof METRICS)[number];

/** Days of the numbers are Japan's; noon keeps one on its day wherever it is formatted. */
const dayOf = (day: stamp.DailyPackStats) => new Date(`${day.date}T12:00:00+09:00`);

/** A pack's numbers for its creator: totals, a chart by day, where it is sent, and its most sent stamps. */
export function PackStats({
  packId,
  paid,
}: {
  packId: string;
  /** Paid packs also show sales and earnings. */
  paid: boolean;
}) {
  const { t, i18n } = useTranslation(NS);
  const [days, setDays] = useState(30);
  const [chosen, setMetric] = useState<Metric>("sends");
  const query = usePackStats(packId, days);
  const { data } = query;
  if (query.isPending) return <Skeleton className="h-72 w-full" />;
  if (!data)
    return (
      <LoadFailed
        compact
        testID="pack-stats-error"
        error={query.error}
        namespace={NS}
        retry={() => void query.refetch()}
      />
    );
  const count = (value: bigint | number) => compactCount(Number(value), i18n.language);
  const metrics = paid || data.saleCount > 0n ? METRICS : METRICS.slice(0, 2);
  const metric = metrics.includes(chosen) ? chosen : "sends";
  const format = (value: number) =>
    metric === "earnings" ? coins(value) : value.toLocaleString(i18n.language);
  const date = (day: stamp.DailyPackStats, options: Intl.DateTimeFormatOptions) =>
    dayOf(day).toLocaleDateString(i18n.language, { ...options, timeZone: "Asia/Tokyo" });
  const points = data.daily.map((day) => ({
    // New installs are net of the same day's removals and can dip below zero; columns start at zero.
    value: Math.max(0, Number(day[metric])),
    label: date(day, { month: "numeric", day: "numeric" }),
    longLabel: date(day, { month: "long", day: "numeric", weekday: "short" }),
  }));
  const total = data.daily.reduce((sum, day) => sum + Number(day[metric]), 0);
  return (
    <View testID="pack-stats" className={`gap-4 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
      <StatTiles>
        <StatTile label={t("stats.installs")} value={count(data.installCount)} />
        <StatTile testID="stats-sends" label={t("stats.sends")} value={count(data.sendCount)} />
        {metrics.includes("sales") && (
          <>
            <StatTile label={t("stats.sales")} value={count(data.saleCount)} />
            <StatTile
              testID="stats-earnings"
              label={t("stats.earnings")}
              value={coins(data.earnings)}
            />
          </>
        )}
        <StatTile label={t("stats.likes")} value={count(data.likeCount)} />
      </StatTiles>
      <ChoiceChips
        testID="stats-range"
        label={t("stats.date")}
        value={days}
        onChange={setDays}
        options={RANGES.map((value) => ({ value, label: t("stats.days", { count: value }) }))}
      />
      <ChoiceChips
        testID="stats-metric"
        label={t("stats.title")}
        value={metric}
        onChange={setMetric}
        options={metrics.map((value) => ({ value, label: t(`stats.${value}`) }))}
      />
      <ChartCard
        title={t("stats.chartTitle", { metric: t(`stats.${metric}`) })}
        figure={`${format(total)} · ${t("stats.periodTotal", { count: data.daily.length })}`}
      >
        <ColumnChart
          testID="stats-chart"
          title={t("stats.chartTitle", { metric: t(`stats.${metric}`) })}
          points={points}
          format={format}
          emptyText={t("stats.chartEmpty")}
        />
      </ChartCard>
      <ChartCard title={t("stats.contexts")}>
        <RankedBars
          testID="stats-contexts"
          emptyText={t("stats.noSends")}
          bars={data.contexts
            .filter((item) => item.sends > 0n)
            .map((item) => ({
              key: String(item.context),
              label: t(contextKey(item.context)),
              value: Number(item.sends),
              valueText: count(item.sends),
            }))}
        />
      </ChartCard>
      <ChartCard title={t("stats.topStamps")}>
        <RankedBars
          testID="stats-top"
          emptyText={t("stats.noSends")}
          bars={data.topStamps.flatMap(({ stamp: item, sends }) =>
            item?.stampRef
              ? [
                  {
                    key: item.stampRef.id,
                    label: item.stampRef.name || t("stamp.unnamed"),
                    value: Number(sends),
                    valueText: count(sends),
                    leading: <StampImage stamp={item.stampRef} size={36} />,
                  },
                ]
              : [],
          )}
        />
      </ChartCard>
    </View>
  );
}
