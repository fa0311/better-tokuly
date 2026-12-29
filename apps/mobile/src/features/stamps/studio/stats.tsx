import type { stamp } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { type DateShape, formatDate, formatNumber } from "@tokuly/core/format";
import { DEFAULT_SPAN, daysOf, SPANS_OF_DAYS, type SpanOfDays } from "@tokuly/core/span";
import { contextKey } from "@tokuly/core/stamps";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ChartCard, ColumnChart, RankedBars } from "#/components/charts";
import { ChoiceChips } from "#/components/choice-chips";
import { StatTile, StatTiles } from "#/components/facts";
import { NotRead, Skeleton } from "#/components/page";
import { SpanPicker } from "#/components/span-picker";
import { NS } from "../data";
import { StampImage } from "../stamp-image";
import { usePackStats } from "./data";
import { coins } from "./parts";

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
  const [span, setSpan] = useState<SpanOfDays>(DEFAULT_SPAN);
  const [chosen, setMetric] = useState<Metric>("sends");
  const query = usePackStats(packId, daysOf(span));
  const { data } = query;
  if (!data)
    return (
      <NotRead
        compact
        testID="pack-stats-error"
        query={query}
        namespace={NS}
        loading={<Skeleton className="h-72 w-full" />}
      />
    );
  const count = (value: bigint | number) => compactCount(Number(value), i18n.language);
  const metrics = paid || data.saleCount > 0n ? METRICS : METRICS.slice(0, 2);
  const metric = metrics.includes(chosen) ? chosen : "sends";
  const format = (value: number) =>
    metric === "earnings" ? coins(value) : formatNumber(i18n.language, value);
  const date = (day: stamp.DailyPackStats, shape: DateShape) =>
    formatDate(i18n.language, dayOf(day), shape, "Asia/Tokyo");
  const points = data.daily.map((day) => ({
    // New installs are net of the same day's removals and can dip below zero; columns start at zero.
    value: Math.max(0, Number(day[metric])),
    label: date(day, "dayNumeric"),
    longLabel: date(day, "dayLongWeekday"),
  }));
  const total = data.daily.reduce((sum, day) => sum + Number(day[metric]), 0);
  return (
    <View testID="pack-stats" className={`gap-4 ${query.isPlaceholderData ? "opacity-60" : ""}`}>
      <StatTiles>
        <StatTile label={t("stats.installs")} value={count(data.installCount)} />
        <StatTile testID="stats-sends" label={t("stats.sends")} value={count(data.sendCount)} />
        {metrics.includes("sales") && (
          <StatTile label={t("stats.sales")} value={count(data.saleCount)} />
        )}
        {metrics.includes("sales") && (
          <StatTile
            testID="stats-earnings"
            label={t("stats.earnings")}
            before="🪙 "
            value={data.earnings}
          />
        )}
        <StatTile label={t("stats.likes")} value={count(data.likeCount)} />
      </StatTiles>
      <SpanPicker testID="stats-range" spans={SPANS_OF_DAYS} value={span} onChange={setSpan} />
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
