import { useQueries } from "@tanstack/react-query";
import type { moments } from "@tokuly/api";
import { parseDay } from "@tokuly/core/format";
import { lookbackDay, lookbackHref, type RecapPeriod } from "@tokuly/core/lookback";
import { momentQueries, spreadDays } from "@tokuly/core/moments";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { NotRead, Skeleton } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/features/history/data";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { momentClient } from "./data";

/**
 * One's moments of a month or a year, as on the web: how many days they were shared, how many on
 * time, and the pictures themselves, by the day or by the month. Reads the months the calendar
 * reads, under the same keys, so a month looked at there is not fetched again.
 */
export function MomentsRecap({ period }: { period: RecapPeriod }) {
  const { t } = useTranslation("moments");
  const [yearNow, monthNow] = useAccountToday().split("-").map(Number) as [number, number];
  const { year, month } = period;
  const elapsed = year < yearNow ? 12 : year === yearNow ? monthNow : 0;
  const asked = month ? [month] : Array.from({ length: elapsed }, (_, index) => index + 1);
  const months = useQueries({
    queries: asked.map((one) => ({
      ...momentQueries.calendar(momentClient, year, one),
      staleTime: 60_000,
    })),
  });
  const loaded = months.flatMap(({ data }) => (data ? [data] : []));
  const ready = loaded.length === asked.length;
  const sum = (of: (month: moments.GetCalendarResponse) => number) =>
    ready ? loaded.reduce((total, one) => total + of(one), 0) : undefined;
  const posted = sum((one) => one.postedCount);

  return (
    <View testID="recap-moments" className="gap-3">
      <View className="flex-row gap-2">
        <Stat testID="recap-posted" label={t("recap.posted")} value={posted} />
        <Stat
          testID="recap-on-time"
          label={t("recap.onTime")}
          value={sum((one) => one.onTimeCount)}
        />
        {!month && (
          <Stat
            testID="recap-active-months"
            label={t("recap.activeMonths")}
            value={sum((one) => Number(one.postedCount > 0))}
          />
        )}
      </View>
      {months.some((one) => one.isLoadingError) ? (
        <NotRead query={months} namespace="moments" />
      ) : (
        <>
          {posted === 0 && <Nothing of={month ? "momentsMonth" : "momentsYear"} />}
          <View className="flex-row flex-wrap gap-[3.5%] gap-y-3">
            {month
              ? spreadDays(loaded[0]?.days ?? [], 31).map((day) => (
                  <DayTile key={day.date} day={day} />
                ))
              : Array.from({ length: 12 }, (_, index) => (
                  <MonthTile
                    key={index}
                    year={year}
                    month={index + 1}
                    available={index < elapsed}
                    data={months[index]?.data}
                  />
                ))}
          </View>
        </>
      )}
    </View>
  );
}

function Stat({ label, value, testID }: { label: string; value?: number; testID: string }) {
  return (
    <View className="min-w-0 flex-1 items-center gap-1 rounded-card bg-surface p-3">
      <Text testID={testID} className="text-xl font-black text-ink">
        {value ?? "—"}
      </Text>
      <Text numberOfLines={1} className="text-center text-xs font-bold text-ink-soft">
        {label}
      </Text>
    </View>
  );
}

/** A day of the month by its picture; it opens the day. */
function DayTile({ day }: { day: moments.CalendarDay }) {
  const { i18n } = useTranslation("moments");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`recap-moment-day-${day.date}`}
      accessibilityRole="link"
      accessibilityLabel={parseDay(day.date)?.toLocaleDateString(i18n.language, {
        month: "long",
        day: "numeric",
      })}
      onPress={() => router.push(lookbackDay(day.date))}
      className="aspect-square w-[31%] overflow-hidden rounded-card"
      style={sticker(colors, "sm")}
    >
      <Picture day={day} width={360} />
      <View className="absolute bottom-1.5 left-1.5 rounded-full bg-black/60 px-2">
        <Text className="text-xs font-black text-white">{Number(day.date.slice(-2))}</Text>
      </View>
    </Pressable>
  );
}

/** A month by a few of its pictures; it opens the month in ふりかえり. */
function MonthTile({
  year,
  month,
  available,
  data,
}: {
  year: number;
  month: number;
  available: boolean;
  data?: moments.GetCalendarResponse;
}) {
  const { t, i18n } = useTranslation("moments");
  const name = new Date(year, month - 1, 1).toLocaleDateString(i18n.language, { month: "long" });
  return (
    <Pressable
      testID={`recap-moment-month-${year}-${month}`}
      accessibilityRole="link"
      accessibilityLabel={
        !available
          ? t("recap.upcomingMonth", { month: name })
          : data
            ? t("recap.monthSummary", {
                month: name,
                posted: data.postedCount,
                onTime: data.onTimeCount,
              })
            : t("recap.loadingMonth", { month: name })
      }
      accessibilityState={{ disabled: !available }}
      disabled={!available}
      onPress={() =>
        router.push(
          lookbackHref({ kind: "moment", month: `${year}-${String(month).padStart(2, "0")}` }),
        )
      }
      className={`aspect-square w-[31%] gap-1.5 rounded-card bg-surface p-2 ${available ? "" : "opacity-40"}`}
    >
      <View className="flex-row items-center justify-between gap-1">
        <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-black text-ink">
          {name}
        </Text>
        <Text className="text-[10px] font-bold text-ink-soft">
          {available ? (data?.postedCount ?? "—") : t("recap.soon")}
        </Text>
      </View>
      {available && !data ? (
        <Skeleton className="flex-1 rounded-md" />
      ) : (
        <View className="flex-1 flex-row flex-wrap gap-1">
          {spreadDays(data?.days ?? [], 4).map((day) => (
            <View key={day.date} className="aspect-square w-[47%] overflow-hidden rounded-sm">
              <Picture day={day} width={180} />
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

function Picture({ day, width }: { day: moments.CalendarDay; width: number }) {
  const image = day.back;
  const url = pictureUrl(image, width);
  return (
    <View
      className="size-full bg-surface-2"
      style={{ backgroundColor: image?.dominantColor || undefined }}
    >
      {url ? (
        <Image
          source={{ uri: url }}
          placeholder={image?.thumbhash ? { thumbhash: image.thumbhash } : undefined}
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      ) : null}
    </View>
  );
}
