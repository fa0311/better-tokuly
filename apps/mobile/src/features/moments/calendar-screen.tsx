import { formatDay, monthOf } from "@tokuly/core/format";
import { latenessText, momentDayLabel } from "@tokuly/core/moments";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { MonthGrid } from "#/components/month-grid";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { useMomentCalendar, useMomentToday } from "./data";

export function MomentCalendarScreen() {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const today = useMomentToday();
  const params = useLocalSearchParams<{ year?: string; month?: string }>();
  const routeYear = Number(params.year);
  const routeMonth = Number(params.month);
  // The month the year's page sent the person to; else the one of today on the server's clock,
  // which is not known when the screen opens.
  const asked =
    Number.isInteger(routeYear) &&
    Number.isInteger(routeMonth) &&
    routeYear >= 1970 &&
    routeYear <= 9999 &&
    routeMonth >= 1 &&
    routeMonth <= 12
      ? `${routeYear}-${String(routeMonth).padStart(2, "0")}`
      : undefined;
  const day = today.data?.day?.date ?? formatDay(new Date());
  const [picked, setPicked] = useState<string>();
  const month = picked ?? asked ?? monthOf(day);

  const query = useMomentCalendar(month, !today.isPending);
  const entries = query.data?.days ?? [];
  const days = new Map(entries.map((entry) => [entry.date, entry]));

  if (today.isPending) {
    return (
      <Page testID="moment-calendar-screen">
        <Spinner />
      </Page>
    );
  }

  return (
    <Page testID="moment-calendar-screen">
      {/* One sign, when both reads failed: the calendar's own, below. */}
      {today.isLoadingError && !query.isLoadingError && (
        <LoadFailed error={today.error} namespace="moments" retry={() => void today.refetch()} />
      )}
      <Card className="p-3">
        <MonthGrid
          testID="moment-calendar"
          month={month}
          onMonthChange={setPicked}
          today={day}
          lastMonth={monthOf(day)}
          day={(date) => {
            const entry = days.get(date);
            const name = momentDayLabel(date, i18n.language);
            if (!entry) return { label: t("calendar.emptyDay", { date: name }) };
            return {
              label: `${t("calendar.day", { date: name })} (${latenessText(i18n, entry.lateSeconds)})`,
              onPress: () =>
                router.push({
                  pathname: "/moments/friends/[momentId]",
                  params: { momentId: entry.momentId },
                }),
              active: true,
              picture: pictureUrl(entry.back, 64),
              placeholder: entry.back?.thumbhash ? { thumbhash: entry.back.thumbhash } : undefined,
              color: entry.back?.dominantColor,
              paper: entry.back?.dominantColor || colors["surface-3"],
              corner: Number(entry.lateSeconds) <= 0 && <Text className="text-[10px]">⚡</Text>,
            };
          }}
        />
      </Card>

      {query.isPending ? (
        <Spinner />
      ) : query.isLoadingError ? (
        <LoadFailed
          error={query.error}
          namespace="moments"
          retry={() => {
            void query.refetch();
            if (today.isLoadingError) void today.refetch();
          }}
        />
      ) : (
        <View className="gap-2">
          {entries.length === 0 && <Nothing of="momentsMonth" />}
          <Text
            testID="moment-calendar-totals"
            className="px-1 text-center text-sm font-bold text-ink-soft"
          >
            {t("calendar.summary", {
              posted: query.data?.postedCount ?? 0,
              onTime: query.data?.onTimeCount ?? 0,
            })}
          </Text>
          <Button variant="secondary" size="sm" onPress={() => router.push("/moments/recap")}>
            {t("calendar.recap")}
          </Button>
        </View>
      )}
    </Page>
  );
}
